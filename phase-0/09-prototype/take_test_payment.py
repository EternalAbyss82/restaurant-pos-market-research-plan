#!/usr/bin/env python3
"""Take a test card payment on a Stripe reader.

Half of the weekend prototype: prove that you can charge a card on a reader
from your own code. It runs in Stripe's test mode only. No real card is
charged and no money moves.

    export STRIPE_SECRET_KEY=sk_test_...
        A test secret key from your Stripe account. Never a live key, and
        never saved in a file in this repository.

    python3 take_test_payment.py --line1 "123 Your Street" --postal-code 80202
        First run. Makes a test location and a simulated reader, then takes a
        $45.00 test payment on the simulated reader. No hardware needed.

    python3 take_test_payment.py
        Later runs reuse the location and the simulated reader.

    python3 take_test_payment.py --card 4000000000000002
        Simulated reader only: present this test card number, to see a refusal.

    python3 take_test_payment.py --register word-word-word
        Register your real reader, using the code it shows, then take the
        payment on it. Present Stripe's test card when the reader asks.

    python3 take_test_payment.py --reader tmr_123
        Use a reader that is already registered.

Other options: --amount 4500 (in cents), --location tml_123, --wait 120.

How it works: your code never sees the card. It asks Stripe to make a payment,
tells the reader to collect it, and asks Stripe how it went. Stripe calls this
the server-driven integration. Python 3.8 or later, no other packages.
"""
import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = 'https://api.stripe.com'
LOCATION_NAME = 'Prototype'
SIMULATED_CODES = ('simulated-s700', 'simulated-wpe')    # Stripe's codes for a pretend reader, in test mode


class StripeError(Exception):
    def __init__(self, status, error):
        self.status = status
        self.error = error or {}
        super().__init__(self.error.get('message') or f'Stripe answered with status {status}')


class Stripe:
    """The few Stripe calls the prototype needs, over plain HTTPS."""

    def __init__(self, key, base=API, version=None, timeout=30, opener=None):
        self.key, self.base, self.version, self.timeout = key, base, version, timeout
        self.open = opener or urllib.request.urlopen

    def call(self, method, path, params=None):
        url = self.base + path
        data = None
        if params:
            encoded = urllib.parse.urlencode(params)
            if method == 'GET':
                url += '?' + encoded
            else:
                data = encoded.encode()
        request = urllib.request.Request(url, data=data, method=method)
        request.add_header('Authorization', 'Bearer ' + self.key)
        if data is not None:
            request.add_header('Content-Type', 'application/x-www-form-urlencoded')
        if self.version:
            request.add_header('Stripe-Version', self.version)
        try:
            with self.open(request, timeout=self.timeout) as response:
                return json.load(response)
        except urllib.error.HTTPError as e:
            body = e.read()
            try:
                error = json.loads(body).get('error') or {}
            except (ValueError, AttributeError):
                error = {'message': f'Stripe answered with status {e.code}: ' + body[:200].decode('utf-8', 'replace')}
            raise StripeError(e.code, error) from None
        except urllib.error.URLError as e:
            raise StripeError(0, {'message': f'Could not reach Stripe: {e.reason}'}) from None


def test_key(env=None):
    """The test key from the environment. Refuses anything that is not a test key."""
    key = (os.environ if env is None else env).get('STRIPE_SECRET_KEY', '').strip()
    if not key:
        raise SystemExit('Set STRIPE_SECRET_KEY to a test secret key first. It starts with sk_test_.')
    if not key.startswith(('sk_test_', 'rk_test_')):
        raise SystemExit('This script runs only with a test key, which starts with sk_test_. It will not run with a live key.')
    return key


def is_simulated(reader):
    return str(reader.get('device_type') or '').startswith('simulated')


def find_or_make_location(api, a, say):
    if a.location:
        return a.location
    found = api.call('GET', '/v1/terminal/locations', [('limit', 100)]).get('data', [])
    named = [loc for loc in found if loc.get('display_name') == LOCATION_NAME]
    if named or found:
        location = (named or found)[0]
        say(f'Using the location {location["id"]} ({location.get("display_name")}).')
        return location['id']
    if not (a.line1 and a.postal_code):
        raise SystemExit('There is no test location yet. Run again with --line1 "your street address" --postal-code 80202 to make one.')
    location = api.call('POST', '/v1/terminal/locations', [
        ('display_name', LOCATION_NAME), ('address[line1]', a.line1), ('address[city]', a.city),
        ('address[state]', a.state), ('address[postal_code]', a.postal_code), ('address[country]', 'US')])
    say(f'Made the test location {location["id"]}.')
    return location['id']


def find_or_make_reader(api, a, say):
    if a.reader:
        return api.call('GET', f'/v1/terminal/readers/{a.reader}')
    if a.register:
        location = find_or_make_location(api, a, say)
        reader = api.call('POST', '/v1/terminal/readers', [
            ('registration_code', a.register), ('location', location), ('label', 'Prototype reader')])
        say(f'Registered the reader {reader["id"]} ({reader.get("device_type")}).')
        return reader
    for reader in api.call('GET', '/v1/terminal/readers', [('limit', 100)]).get('data', []):
        if is_simulated(reader):
            say(f'Using the simulated reader {reader["id"]}.')
            return reader
    location = find_or_make_location(api, a, say)
    problem = None
    for code in SIMULATED_CODES:
        try:
            reader = api.call('POST', '/v1/terminal/readers', [
                ('registration_code', code), ('location', location), ('label', 'Simulated reader')])
            say(f'Made the simulated reader {reader["id"]} ({reader.get("device_type")}).')
            return reader
        except StripeError as e:
            problem = e
    raise problem


def make_payment(api, amount):
    """Ask Stripe for a payment that will be collected in person."""
    wanted = [('amount', amount), ('currency', 'usd'), ('capture_method', 'automatic'),
              ('description', 'Prototype test payment')]
    try:
        return api.call('POST', '/v1/payment_intents', wanted + [('allowed_payment_method_types[]', 'card_present')])
    except StripeError as e:
        # Accounts on an older version of Stripe's API use the earlier name for the same setting.
        unknown = e.error.get('code') == 'parameter_unknown' or 'unknown parameter' in str(e).lower()
        if unknown and 'allowed_payment_method_types' in (str(e.error.get('param') or '') + str(e)):
            return api.call('POST', '/v1/payment_intents', wanted + [('payment_method_types[]', 'card_present')])
        raise


def wait_for_reader(api, reader_id, payment_id, seconds, sleep=time.sleep, clock=time.monotonic):
    """Ask the reader how the payment is going until it finishes. Raises TimeoutError if it does not."""
    deadline = clock() + seconds
    while True:
        action = api.call('GET', f'/v1/terminal/readers/{reader_id}').get('action') or {}
        ours = (action.get('process_payment_intent') or {}).get('payment_intent') == payment_id
        if not action or (ours and action.get('status') in ('succeeded', 'failed')):
            return action
        if clock() >= deadline:
            raise TimeoutError
        sleep(1)


def dollars(cents):
    return f'${cents / 100:,.2f}'


def run(api, a, say=print, sleep=time.sleep, clock=time.monotonic):
    """Take one test payment. Returns True if it was paid."""
    reader = find_or_make_reader(api, a, say)
    if a.card and not is_simulated(reader):
        raise SystemExit('--card works only with a simulated reader. On a real reader, present the test card.')
    payment = make_payment(api, a.amount)
    say(f'Made the payment {payment["id"]} for {dollars(a.amount)}.')
    started = clock()
    api.call('POST', f'/v1/terminal/readers/{reader["id"]}/process_payment_intent', [('payment_intent', payment['id'])])
    if is_simulated(reader):
        say('The simulated reader is taking a test card.')
        card = [('type', 'card_present'), ('card_present[number]', a.card)] if a.card else None
        try:
            api.call('POST', f'/v1/test_helpers/terminal/readers/{reader["id"]}/present_payment_method', card)
        except StripeError as e:
            # A test card that is refused on purpose can come back as an error here.
            # What the payment itself says, below, decides whether it was paid.
            say(f'Stripe said: {e}')
    else:
        say(f'The reader is waiting. Present the test card within {a.wait} seconds.')
    try:
        action = wait_for_reader(api, reader['id'], payment['id'], a.wait, sleep, clock)
    except TimeoutError:
        try:
            api.call('POST', f'/v1/terminal/readers/{reader["id"]}/cancel_action')
        except StripeError:
            pass
        say('NOT PAID: no card was read in time. The reader was told to stop waiting.')
        return False
    took = clock() - started
    payment = api.call('GET', f'/v1/payment_intents/{payment["id"]}', [('expand[]', 'latest_charge')])
    if payment.get('status') == 'succeeded':
        charge = payment.get('latest_charge') if isinstance(payment.get('latest_charge'), dict) else {}
        card = (charge.get('payment_method_details') or {}).get('card_present') or {}
        detail = f', {card["brand"]} ending {card["last4"]}' if card.get('brand') and card.get('last4') else ''
        say(f'PAID: {dollars(payment.get("amount_received") or a.amount)}{detail}, in {took:.1f} seconds. Payment {payment["id"]}.')
        return True
    reason = (action.get('failure_message') or (payment.get('last_payment_error') or {}).get('message')
              or f'the payment is in the state "{payment.get("status")}"')
    say(f'NOT PAID: {reason}')
    return False


def main(argv=None):
    p = argparse.ArgumentParser(description='Take a test card payment on a Stripe reader. Test mode only.')
    p.add_argument('--amount', type=int, default=4500, help='amount in cents (default 4500, which is $45.00)')
    p.add_argument('--reader', help='use this registered reader, such as tmr_123')
    p.add_argument('--register', metavar='CODE', help='register a real reader with the code it shows')
    p.add_argument('--card', metavar='NUMBER', help='simulated reader only: the test card number to present')
    p.add_argument('--location', help='use this location, such as tml_123')
    p.add_argument('--line1', help='street address, to make the test location on the first run')
    p.add_argument('--city', default='Denver')
    p.add_argument('--state', default='CO')
    p.add_argument('--postal-code', help='zip code, to make the test location on the first run')
    p.add_argument('--wait', type=int, default=120, help='seconds to wait for a card (default 120)')
    p.add_argument('--api-version', help="pin a version of Stripe's API, such as 2026-09-30.endive (default: your account's own)")
    a = p.parse_args(argv)
    if a.amount < 50:
        p.error('--amount is in cents and must be at least 50')
    api = Stripe(test_key(), version=a.api_version)
    try:
        paid = run(api, a)
    except StripeError as e:
        sys.exit(f'Stripe refused a step: {e}')
    sys.exit(0 if paid else 1)


if __name__ == '__main__':
    main()
