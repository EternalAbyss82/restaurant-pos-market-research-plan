"""Tests for take_test_payment.py. A pretend Stripe, written here, stands in for the real one.

    python3 -m unittest discover -s phase-0/09-prototype -p "test_*.py"

These tests check that the script sends the calls it means to send and reads
the answers it expects. They cannot show that the real Stripe agrees: only a
run with your own test key does that.
"""
import argparse
import contextlib
import http.server
import io
import json
import os
import socket
import sys
import threading
import unittest
import urllib.parse
import urllib.request
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import take_test_payment as tp  # noqa: E402

TEST_KEY = 'sk_test_' + 'example'
LIVE_KEY = 'sk_' + 'live_' + 'example'
REFUSED_CARD = '4000000000000002'


def args(**changes):
    values = dict(amount=4500, reader=None, register=None, card=None, location=None, line1=None,
                  city='Denver', state='CO', postal_code=None, wait=120, api_version=None)
    values.update(changes)
    return argparse.Namespace(**values)


class Clock:
    """Time that moves only when the script sleeps."""

    def __init__(self):
        self.now = 0.0

    def __call__(self):
        return self.now

    def sleep(self, seconds):
        self.now += seconds


class PretendStripe:
    """Just enough of Stripe to follow one payment from start to finish."""

    def __init__(self, locations=(), readers=(), old_names=False, refused_codes=(), tap_after=None):
        self.calls = []
        self.locations = [dict(loc) for loc in locations]
        self.readers = {r['id']: dict(r, action=r.get('action')) for r in readers}
        self.payments = {}
        self.old_names = old_names              # an account that knows only the earlier field name
        self.refused_codes = refused_codes      # registration codes this account will not take
        self.tap_after = tap_after              # a person presents the test card after this many looks at the waiting reader
        self.looks = 0

    def sent(self, method, path):
        return [params for m, p, params in self.calls if (m, p) == (method, path)]

    def call(self, method, path, params=None):
        params = list(params or [])
        self.calls.append((method, path, params))
        p = dict(params)
        parts = path.strip('/').split('/')
        if path == '/v1/terminal/locations':
            if method == 'GET':
                return {'object': 'list', 'data': self.locations}
            location = {'id': 'tml_new', 'display_name': p['display_name']}
            self.locations.append(location)
            return location
        if path == '/v1/terminal/readers':
            if method == 'GET':
                return {'object': 'list', 'data': list(self.readers.values())}
            code = p['registration_code']
            if code in self.refused_codes:
                raise tp.StripeError(400, {'code': 'resource_missing', 'message': f'No such registration code: {code}'})
            kinds = {'simulated-s700': 'simulated_stripe_s700', 'simulated-wpe': 'simulated_wisepos_e'}
            reader = {'id': 'tmr_new', 'device_type': kinds.get(code, 'stripe_s700'), 'location': p['location'], 'action': None}
            self.readers[reader['id']] = reader
            return reader
        if path == '/v1/payment_intents':
            if 'amount' in p and int(p['amount']) < 50:
                raise tp.StripeError(400, {'code': 'amount_too_small', 'message': 'Amount must be at least $0.50 usd'})
            if self.old_names and 'allowed_payment_method_types[]' in p:
                raise tp.StripeError(400, {'code': 'parameter_unknown', 'param': 'allowed_payment_method_types',
                                           'message': 'Received unknown parameter: allowed_payment_method_types'})
            payment = {'id': f'pi_{len(self.payments) + 1}', 'amount': int(p['amount']), 'status': 'requires_payment_method'}
            self.payments[payment['id']] = payment
            return payment
        if parts[:2] == ['v1', 'payment_intents'] and method == 'GET':
            payment = dict(self.payments[parts[2]])
            if payment.get('latest_charge') and p.get('expand[]') == 'latest_charge':
                payment['latest_charge'] = {'id': payment['latest_charge'], 'payment_method_details': {
                    'type': 'card_present', 'card_present': {'brand': 'visa', 'last4': '4242'}}}
            return payment
        if parts[:3] == ['v1', 'terminal', 'readers'] and len(parts) == 4 and method == 'GET':
            reader = self.readers[parts[3]]
            if (reader.get('action') or {}).get('status') == 'in_progress':
                self.looks += 1
                if self.tap_after is not None and self.looks > self.tap_after:
                    self.present(reader, None)
            return reader
        if parts[:3] == ['v1', 'terminal', 'readers'] and parts[4:] == ['process_payment_intent']:
            reader = self.readers[parts[3]]
            reader['action'] = {'type': 'process_payment_intent', 'status': 'in_progress',
                                'process_payment_intent': {'payment_intent': p['payment_intent']}}
            return reader
        if parts[:3] == ['v1', 'terminal', 'readers'] and parts[4:] == ['cancel_action']:
            reader = self.readers[parts[3]]
            reader['action'] = None
            return reader
        if parts[:4] == ['v1', 'test_helpers', 'terminal', 'readers'] and parts[5:] == ['present_payment_method']:
            return self.present(self.readers[parts[4]], p.get('card_present[number]'))
        raise AssertionError(f'The script made a call the pretend Stripe does not know: {method} {path}')

    def present(self, reader, number):
        action = reader['action']
        if not action or action['status'] != 'in_progress':
            return reader
        payment = self.payments[action['process_payment_intent']['payment_intent']]
        if number == REFUSED_CARD:
            action.update(status='failed', failure_code='card_declined', failure_message='Your card was declined.')
            payment['last_payment_error'] = {'code': 'card_declined', 'message': 'Your card was declined.'}
        else:
            action['status'] = 'succeeded'
            payment.update(status='succeeded', amount_received=payment['amount'], latest_charge='ch_1')
        return reader


LOCATION = {'id': 'tml_1', 'display_name': 'Prototype'}
SIMULATED = {'id': 'tmr_sim', 'device_type': 'simulated_stripe_s700'}
REAL = {'id': 'tmr_real', 'device_type': 'stripe_s700'}


def take(stripe, a):
    """Run the script against the pretend Stripe. Returns (paid, what it said, the clock)."""
    said, clock = [], Clock()
    paid = tp.run(stripe, a, say=said.append, sleep=clock.sleep, clock=clock)
    return paid, said, clock


class SimulatedReader(unittest.TestCase):
    def test_the_first_run_makes_a_location_and_a_reader_and_is_paid(self):
        stripe = PretendStripe()
        paid, said, _ = take(stripe, args(line1='123 Your Street', postal_code='80202'))
        self.assertTrue(paid)
        self.assertEqual(stripe.sent('POST', '/v1/terminal/locations'), [[
            ('display_name', 'Prototype'), ('address[line1]', '123 Your Street'), ('address[city]', 'Denver'),
            ('address[state]', 'CO'), ('address[postal_code]', '80202'), ('address[country]', 'US')]])
        self.assertEqual(stripe.sent('POST', '/v1/terminal/readers'), [[
            ('registration_code', 'simulated-s700'), ('location', 'tml_new'), ('label', 'Simulated reader')]])
        self.assertEqual(stripe.sent('POST', '/v1/payment_intents'), [[
            ('amount', 4500), ('currency', 'usd'), ('capture_method', 'automatic'),
            ('description', 'Prototype test payment'), ('allowed_payment_method_types[]', 'card_present')]])
        self.assertEqual(stripe.sent('POST', '/v1/terminal/readers/tmr_new/process_payment_intent'), [[('payment_intent', 'pi_1')]])
        self.assertEqual(stripe.sent('POST', '/v1/test_helpers/terminal/readers/tmr_new/present_payment_method'), [[]])
        self.assertTrue(said[-1].startswith('PAID: $45.00, visa ending 4242, in '), said[-1])
        self.assertTrue(said[-1].endswith('Payment pi_1.'))

    def test_later_runs_reuse_the_location_and_the_reader(self):
        stripe = PretendStripe(locations=[LOCATION], readers=[SIMULATED])
        paid, said, _ = take(stripe, args())
        self.assertTrue(paid)
        self.assertEqual(stripe.sent('POST', '/v1/terminal/locations'), [])
        self.assertEqual(stripe.sent('POST', '/v1/terminal/readers'), [])
        self.assertIn('Using the simulated reader tmr_sim.', said)

    def test_with_no_location_and_no_address_it_says_what_to_do(self):
        with self.assertRaises(SystemExit) as stop:
            take(PretendStripe(), args())
        self.assertIn('--line1', str(stop.exception))

    def test_a_location_given_by_hand_is_used(self):
        stripe = PretendStripe()
        take(stripe, args(location='tml_mine'))
        self.assertEqual(stripe.sent('GET', '/v1/terminal/locations'), [])
        self.assertEqual(dict(stripe.sent('POST', '/v1/terminal/readers')[0])['location'], 'tml_mine')

    def test_the_second_simulated_code_is_tried_if_the_first_is_refused(self):
        stripe = PretendStripe(locations=[LOCATION], refused_codes=('simulated-s700',))
        paid, _, _ = take(stripe, args())
        self.assertTrue(paid)
        codes = [dict(params)['registration_code'] for params in stripe.sent('POST', '/v1/terminal/readers')]
        self.assertEqual(codes, ['simulated-s700', 'simulated-wpe'])

    def test_if_no_simulated_code_works_the_error_is_shown(self):
        stripe = PretendStripe(locations=[LOCATION], refused_codes=tp.SIMULATED_CODES)
        with self.assertRaises(tp.StripeError) as stop:
            take(stripe, args())
        self.assertIn('No such registration code', str(stop.exception))

    def test_an_account_on_an_older_version_gets_the_earlier_field_name(self):
        stripe = PretendStripe(locations=[LOCATION], readers=[SIMULATED], old_names=True)
        paid, _, _ = take(stripe, args())
        self.assertTrue(paid)
        first, second = stripe.sent('POST', '/v1/payment_intents')
        self.assertIn(('allowed_payment_method_types[]', 'card_present'), first)
        self.assertIn(('payment_method_types[]', 'card_present'), second)
        self.assertNotIn('allowed_payment_method_types[]', dict(second))

    def test_other_refusals_are_not_tried_again(self):
        stripe = PretendStripe(locations=[LOCATION], readers=[SIMULATED])
        with self.assertRaises(tp.StripeError) as stop:
            take(stripe, args(amount=10))
        self.assertIn('at least $0.50', str(stop.exception))
        self.assertEqual(len(stripe.sent('POST', '/v1/payment_intents')), 1)

    def test_a_refused_card_is_reported_as_not_paid(self):
        stripe = PretendStripe(locations=[LOCATION], readers=[SIMULATED])
        paid, said, _ = take(stripe, args(card=REFUSED_CARD))
        self.assertFalse(paid)
        self.assertEqual(stripe.sent('POST', '/v1/test_helpers/terminal/readers/tmr_sim/present_payment_method'),
                         [[('type', 'card_present'), ('card_present[number]', REFUSED_CARD)]])
        self.assertEqual(said[-1], 'NOT PAID: Your card was declined.')

    def test_an_error_from_presenting_the_card_does_not_hide_the_result(self):
        stripe = PretendStripe(locations=[LOCATION], readers=[SIMULATED])
        real_call = stripe.call

        def call(method, path, params=None):
            answer = real_call(method, path, params)
            if path.endswith('/present_payment_method'):
                raise tp.StripeError(402, {'code': 'card_declined', 'message': 'Your card was declined.'})
            return answer

        stripe.call = call
        said, clock = [], Clock()
        paid = tp.run(stripe, args(card=REFUSED_CARD), say=said.append, sleep=clock.sleep, clock=clock)
        self.assertFalse(paid)
        self.assertIn('Stripe said: Your card was declined.', said)
        self.assertEqual(said[-1], 'NOT PAID: Your card was declined.')


class RealReader(unittest.TestCase):
    def test_it_waits_for_someone_to_present_the_card(self):
        stripe = PretendStripe(locations=[LOCATION], readers=[REAL], tap_after=3)
        paid, said, clock = take(stripe, args(reader='tmr_real'))
        self.assertTrue(paid)
        self.assertEqual(clock.now, 3.0)
        self.assertEqual([path for _, path, _ in stripe.calls if 'test_helpers' in path], [])
        self.assertIn('The reader is waiting. Present the test card within 120 seconds.', said)
        self.assertIn('in 3.0 seconds', said[-1])

    def test_if_nobody_presents_a_card_it_gives_up_and_frees_the_reader(self):
        stripe = PretendStripe(locations=[LOCATION], readers=[REAL])
        paid, said, clock = take(stripe, args(reader='tmr_real', wait=5))
        self.assertFalse(paid)
        self.assertEqual(clock.now, 5.0)
        self.assertEqual(len(stripe.sent('POST', '/v1/terminal/readers/tmr_real/cancel_action')), 1)
        self.assertEqual(said[-1], 'NOT PAID: no card was read in time. The reader was told to stop waiting.')

    def test_registering_a_reader_with_the_code_it_shows(self):
        stripe = PretendStripe(locations=[LOCATION], tap_after=1)
        paid, said, _ = take(stripe, args(register='apple-pear-plum'))
        self.assertTrue(paid)
        self.assertEqual(stripe.sent('POST', '/v1/terminal/readers'), [[
            ('registration_code', 'apple-pear-plum'), ('location', 'tml_1'), ('label', 'Prototype reader')]])
        self.assertIn('Registered the reader tmr_new (stripe_s700).', said)

    def test_a_card_number_cannot_be_typed_for_a_real_reader(self):
        stripe = PretendStripe(locations=[LOCATION], readers=[REAL])
        with self.assertRaises(SystemExit) as stop:
            take(stripe, args(reader='tmr_real', card=REFUSED_CARD))
        self.assertIn('only with a simulated reader', str(stop.exception))
        self.assertEqual(stripe.sent('POST', '/v1/payment_intents'), [])


class Waiting(unittest.TestCase):
    def reader_showing(self, *actions):
        answers = iter(actions)
        api = mock.Mock()
        api.call.side_effect = lambda method, path, params=None: {'id': 'tmr_1', 'action': next(answers)}
        return api

    def test_a_finished_action_from_an_earlier_payment_is_not_mistaken_for_this_one(self):
        earlier = {'type': 'process_payment_intent', 'status': 'succeeded', 'process_payment_intent': {'payment_intent': 'pi_old'}}
        going = {'type': 'process_payment_intent', 'status': 'in_progress', 'process_payment_intent': {'payment_intent': 'pi_new'}}
        done = dict(going, status='succeeded')
        clock = Clock()
        action = tp.wait_for_reader(self.reader_showing(earlier, going, done), 'tmr_1', 'pi_new', 60, clock.sleep, clock)
        self.assertEqual(action, done)
        self.assertEqual(clock.now, 2.0)

    def test_a_reader_with_nothing_to_do_stops_the_wait(self):
        clock = Clock()
        self.assertEqual(tp.wait_for_reader(self.reader_showing(None), 'tmr_1', 'pi_new', 60, clock.sleep, clock), {})

    def test_it_gives_up_at_the_deadline(self):
        going = {'type': 'process_payment_intent', 'status': 'in_progress', 'process_payment_intent': {'payment_intent': 'pi_new'}}
        clock = Clock()
        with self.assertRaises(TimeoutError):
            tp.wait_for_reader(self.reader_showing(*[going] * 10), 'tmr_1', 'pi_new', 3, clock.sleep, clock)
        self.assertEqual(clock.now, 3.0)


class Key(unittest.TestCase):
    def test_a_test_key_is_accepted(self):
        self.assertEqual(tp.test_key({'STRIPE_SECRET_KEY': f'  {TEST_KEY}\n'}), TEST_KEY)
        self.assertEqual(tp.test_key({'STRIPE_SECRET_KEY': 'rk_test_' + 'example'}), 'rk_test_' + 'example')

    def test_a_live_key_is_refused(self):
        for key in (LIVE_KEY, 'rk_' + 'live_' + 'example', 'pk_test_example', 'anything'):
            with self.assertRaises(SystemExit) as stop:
                tp.test_key({'STRIPE_SECRET_KEY': key})
            self.assertIn('will not run with a live key', str(stop.exception))

    def test_a_missing_key_is_explained(self):
        with self.assertRaises(SystemExit) as stop:
            tp.test_key({})
        self.assertIn('Set STRIPE_SECRET_KEY', str(stop.exception))


class Command(unittest.TestCase):
    def run_main(self, stripe, argv, key=TEST_KEY):
        self.printed = io.StringIO()
        with mock.patch.dict(os.environ, {'STRIPE_SECRET_KEY': key}), \
                mock.patch.object(tp, 'Stripe', lambda key, version=None: stripe), \
                contextlib.redirect_stdout(self.printed), contextlib.redirect_stderr(io.StringIO()):
            with self.assertRaises(SystemExit) as stop:
                tp.main(argv)
        return stop.exception.code

    def test_exit_codes(self):
        account = dict(locations=[LOCATION], readers=[SIMULATED])
        self.assertEqual(self.run_main(PretendStripe(**account), []), 0)
        self.assertIn('PAID: $45.00, visa ending 4242', self.printed.getvalue())
        self.assertEqual(self.run_main(PretendStripe(**account), ['--card', REFUSED_CARD]), 1)
        self.assertIn('NOT PAID: Your card was declined.', self.printed.getvalue())

    def test_a_refused_step_is_explained(self):
        code = self.run_main(PretendStripe(locations=[LOCATION], refused_codes=tp.SIMULATED_CODES), [])
        self.assertIn('Stripe refused a step: No such registration code', code)

    def test_a_live_key_stops_before_any_call(self):
        stripe = PretendStripe()
        self.assertIn('will not run with a live key', self.run_main(stripe, [], key=LIVE_KEY))
        self.assertEqual(stripe.calls, [])

    def test_amounts_are_in_cents(self):
        self.assertEqual(self.run_main(PretendStripe(), ['--amount', '45']), 2)


class Recorder(http.server.BaseHTTPRequestHandler):
    """A web server on this computer that records what it is sent and answers as told."""
    seen = []
    answer = (200, b'{}')

    def handle_any(self):
        body = self.rfile.read(int(self.headers.get('Content-Length') or 0))
        type(self).seen.append({'method': self.command, 'path': self.path, 'headers': dict(self.headers), 'body': body.decode()})
        status, payload = type(self).answer
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    do_GET = do_POST = handle_any

    def log_message(self, *a):
        pass


class OverTheWire(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Recorder)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.base = f'http://127.0.0.1:{cls.server.server_address[1]}'
        cls.direct = urllib.request.build_opener(urllib.request.ProxyHandler({})).open    # never through a proxy

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        Recorder.seen = []
        Recorder.answer = (200, b'{"id": "pi_1", "status": "requires_payment_method"}')

    def stripe(self, **more):
        return tp.Stripe(TEST_KEY, base=self.base, opener=self.direct, timeout=5, **more)

    def test_a_post_is_sent_as_a_form_with_the_key_in_the_header(self):
        answer = self.stripe().call('POST', '/v1/payment_intents', [
            ('amount', 4500), ('currency', 'usd'), ('allowed_payment_method_types[]', 'card_present'),
            ('address[line1]', '123 Your Street & Co')])
        self.assertEqual(answer['id'], 'pi_1')
        (request,) = Recorder.seen
        self.assertEqual((request['method'], request['path']), ('POST', '/v1/payment_intents'))
        self.assertEqual(request['headers']['Authorization'], 'Bearer ' + TEST_KEY)
        self.assertEqual(request['headers']['Content-Type'], 'application/x-www-form-urlencoded')
        self.assertNotIn('Stripe-Version', request['headers'])
        self.assertEqual(urllib.parse.parse_qsl(request['body']), [
            ('amount', '4500'), ('currency', 'usd'), ('allowed_payment_method_types[]', 'card_present'),
            ('address[line1]', '123 Your Street & Co')])

    def test_a_get_puts_its_values_in_the_address(self):
        self.stripe(version='2026-09-30.endive').call('GET', '/v1/payment_intents/pi_1', [('expand[]', 'latest_charge')])
        (request,) = Recorder.seen
        self.assertEqual(request['method'], 'GET')
        path, _, query = request['path'].partition('?')
        self.assertEqual(path, '/v1/payment_intents/pi_1')
        self.assertEqual(urllib.parse.parse_qsl(query), [('expand[]', 'latest_charge')])
        self.assertEqual(request['headers']['Stripe-Version'], '2026-09-30.endive')
        self.assertEqual(request['body'], '')

    def test_a_post_with_nothing_to_send_has_no_body(self):
        self.stripe().call('POST', '/v1/terminal/readers/tmr_1/cancel_action')
        (request,) = Recorder.seen
        self.assertEqual((request['method'], request['body']), ('POST', ''))

    def test_a_refusal_from_stripe_is_read(self):
        Recorder.answer = (402, json.dumps({'error': {'code': 'card_declined', 'message': 'Your card was declined.'}}).encode())
        with self.assertRaises(tp.StripeError) as stop:
            self.stripe().call('POST', '/v1/payment_intents', [('amount', 4500)])
        self.assertEqual(stop.exception.status, 402)
        self.assertEqual(stop.exception.error['code'], 'card_declined')
        self.assertEqual(str(stop.exception), 'Your card was declined.')

    def test_an_answer_that_is_not_json_is_still_reported(self):
        Recorder.answer = (502, b'Bad gateway')
        with self.assertRaises(tp.StripeError) as stop:
            self.stripe().call('GET', '/v1/terminal/readers')
        self.assertEqual(str(stop.exception), 'Stripe answered with status 502: Bad gateway')

    def test_no_connection_is_reported(self):
        closed = socket.socket()
        closed.bind(('127.0.0.1', 0))
        port = closed.getsockname()[1]
        closed.close()
        stripe = tp.Stripe(TEST_KEY, base=f'http://127.0.0.1:{port}', opener=self.direct, timeout=5)
        with self.assertRaises(tp.StripeError) as stop:
            stripe.call('GET', '/v1/terminal/readers')
        self.assertIn('Could not reach Stripe', str(stop.exception))


class PretendStripeServer(http.server.BaseHTTPRequestHandler):
    """The pretend Stripe, reached over HTTP the way the real one is."""
    stripe = None

    def handle_any(self):
        body = self.rfile.read(int(self.headers.get('Content-Length') or 0)).decode()
        path, _, query = self.path.partition('?')
        if self.headers.get('Authorization') != 'Bearer ' + TEST_KEY:
            status, answer = 401, {'error': {'message': 'Invalid API Key provided'}}
        else:
            try:
                status, answer = 200, type(self).stripe.call(self.command, path, urllib.parse.parse_qsl(body or query))
            except tp.StripeError as e:
                status, answer = e.status, {'error': e.error}
        payload = json.dumps(answer).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    do_GET = do_POST = handle_any

    def log_message(self, *a):
        pass


class WholePaymentOverTheWire(unittest.TestCase):
    """The same script, start to finish, with every call really sent over HTTP."""

    def setUp(self):
        self.server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), PretendStripeServer)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        direct = urllib.request.build_opener(urllib.request.ProxyHandler({})).open
        self.api = lambda key=TEST_KEY: tp.Stripe(key, base=f'http://127.0.0.1:{self.server.server_address[1]}', opener=direct, timeout=5)

    def test_first_run_then_a_second_run_then_a_refused_card(self):
        PretendStripeServer.stripe = stripe = PretendStripe()
        paid, said, _ = take(self.api(), args(line1='123 Your Street', postal_code='80202'))
        self.assertTrue(paid)
        self.assertTrue(said[-1].startswith('PAID: $45.00, visa ending 4242'), said[-1])
        paid, said, _ = take(self.api(), args(amount=12345))
        self.assertTrue(paid)
        self.assertIn('Using the simulated reader tmr_new.', said)
        self.assertTrue(said[-1].startswith('PAID: $123.45'), said[-1])
        self.assertEqual(len(stripe.sent('POST', '/v1/terminal/locations')), 1)
        self.assertEqual(len(stripe.sent('POST', '/v1/terminal/readers')), 1)
        paid, said, _ = take(self.api(), args(card=REFUSED_CARD))
        self.assertFalse(paid)
        self.assertEqual(said[-1], 'NOT PAID: Your card was declined.')

    def test_an_older_account_over_the_wire(self):
        PretendStripeServer.stripe = stripe = PretendStripe(locations=[LOCATION], readers=[SIMULATED], old_names=True)
        paid, _, _ = take(self.api(), args())
        self.assertTrue(paid)
        self.assertEqual(len(stripe.sent('POST', '/v1/payment_intents')), 2)

    def test_a_wrong_key_is_explained(self):
        PretendStripeServer.stripe = PretendStripe()
        with self.assertRaises(tp.StripeError) as stop:
            take(self.api('sk_test_' + 'other'), args())
        self.assertEqual((stop.exception.status, str(stop.exception)), (401, 'Invalid API Key provided'))


if __name__ == '__main__':
    unittest.main()
