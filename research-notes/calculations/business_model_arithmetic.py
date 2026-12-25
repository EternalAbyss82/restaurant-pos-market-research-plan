# Working arithmetic behind research-notes/business_model_payments_economics.md.
# Kept as it was written during the research, so every derived figure in the note can be traced.
# It only prints numbers: run it with `python3 research-notes/calculations/business_model_arithmetic.py`. The inputs are sourced in the note.
# For the tidy, tested version of the payment-margin sums, see scripts/payment_margin.py.

def pct(x): return f"{100*x:.2f}%"
print("== Toast Q3 2026 ==")
sub,fin,hw,tot=317,1619,45,1981
print("rev mix", [round(100*v/tot,1) for v in (sub,fin,hw)])
gp_sub,gp_fin,gp_hw=250,380,-85
pay_gp,nonpay_gp=311,69
rec=gp_sub+gp_fin
print("recurring GP", rec, "mix sub/pay/nonpay", [round(100*v/rec,1) for v in (gp_sub,pay_gp,nonpay_gp)])
gpv=61800
print("payments take bps", round(1e4*pay_gp/gpv,1), "fintech GP bps", round(1e4*gp_fin/gpv,1), "total recurring GAAP bps", round(1e4*rec/gpv,1), "nonGAAP 642:", round(1e4*642/gpv,1))
print("fintech rev/GPV", pct(fin/gpv), "fintech cost/GPV", pct(1239/gpv))
loc=189000
print("ARR/loc", round(2503e6/loc), "subARR/loc", round(1279e6/loc), "payARR/loc", round(1224e6/loc))
print("annualized GPV/loc", round(61.8e9*4/loc))
print("recurring GP/loc/yr", round(rec*4e6/loc))
print("HW loss per net add", round(85e6/8500), "S&M per net add", round(171e6/8500))
print("hw GP as % recurring GP (GAAP)", round(100*85/630,1), "nonGAAP -81/642", round(100*81/642,1))
print("FY2025 GPV/loc", round(195.1e9/164000))
print("Square GP/GPV", pct(1160/76400))
print("Shift4 payments GRLNF/volume bps", round(1e4*402/61000,1))
print("Chowbus ARR/volume", pct(120/4000))

print("\n== wholesale cost model ==")
def debit(ticket, small=False):
    reg=0.0005+0.22/ticket
    ex=(0.0155+0.04/ticket) if small else (0.0119+0.10/ticket)
    return 0.61*reg+0.39*ex, reg, ex
def credit(ticket):
    visa_std, visa_prem = 0.021, 0.026
    mc_std, mc_prem = 0.0185+0.10/ticket, 0.02+0.10/ticket
    return visa_std, visa_prem, mc_std, mc_prem
for ticket,cs,small in ((45,0.60,False),(15,0.50,True),(15,0.50,False),(50,0.65,False)):
    d,reg,ex=debit(ticket,small)
    v1,v2,m1,m2=credit(ticket)
    lo=min(v1,m1); hi=max(v2,m2)
    mid=(v1+v2+m1+m2)/4
    net=0.0014+0.022/ticket
    tot=cs*mid+(1-cs)*d+net
    print(f"ticket ${ticket} credit share {cs} small={small}: debit reg {pct(reg)} exempt {pct(ex)} blended {pct(d)}; credit V {pct(v1)}/{pct(v2)} MC {pct(m1)}/{pct(m2)} mid {pct(mid)}; network {pct(net)}; TOTAL {pct(tot)}")

print("\n== HMS check ($50 ticket Visa only) ==")
t=50
ic=0.35*(0.0005*t+0.22)+0.30*0.021*t+0.20*0.026*t+0.15*0.026*t
netf=(0.65*0.0014+0.35*0.0013)*t+0.022
print("interchange per $50", round(ic,4), pct(ic/t), "network", pct(netf/t), "total", pct((ic+netf)/t))
print("HMS 50k: total 1155.99 -> minus 0.20% and 9c*1000 and 14.99+3+2 =", round(1155.99-100-90-14.99-3-2,2), pct((1155.99-100-90-14.99-3-2)/50000))

print("\n== merchant effective rates ==")
plans={"Toast POS 2.49%+15c":(0.0249,0.15),"Toast Starter 3.09%+15c":(0.0309,0.15),"Square Free 2.6%+15c":(0.026,0.15),"Square Plus 2.5%+15c":(0.025,0.15),"Square Premium 2.4%+15c":(0.024,0.15),"Clover 2.3%+10c":(0.023,0.10),"Stripe Terminal 2.7%+5c":(0.027,0.05)}
for k,(p,f) in plans.items():
    print(k, {t: pct(p+f/t) for t in (15,45,60)})

print("\n== platform margin per restaurant (FSR: $800k card vol, $45 ticket) ==")
vol=800000; t=45; n=vol/t
whole=0.0192*vol
print("txns", round(n), "wholesale", round(whole))
merch=0.026*vol+0.10*n
print("merchant fees at 2.6%+10c", round(merch), pct(merch/vol))
merch_toast=0.0249*vol+0.15*n
print("merchant fees at Toast list", round(merch_toast), pct(merch_toast/vol))
# Stripe list platform-priced
stripe=0.027*vol+0.05*n
connect=0.0025*(vol-stripe)+0.25*365+24
print("Stripe Terminal cost", round(stripe), "Connect", round(connect), "total", round(stripe+connect), pct((stripe+connect)/vol))
# Finix list
finix=0.003*vol+0.15*n+2.5*12+0.5*365
print("Finix fees", round(finix), pct(finix/vol), "total cost", pct((whole+finix)/vol), "net at 2.6%+10c", round(merch-whole-finix), round(1e4*(merch-whole-finix)/vol,1),"bps")
# Tilled 70%
net=merch-whole
print("gross spread", round(net), round(1e4*net/vol,1),"bps; Tilled 70%", round(0.7*net), round(1e4*0.7*net/vol,1),"bps; 30 restaurants minus $6k:", round(30*0.7*net-6000), round(1e4*(30*0.7*net-6000)/(30*vol),1),"bps")
# referral
for bps in (5,10,15,25,45): print("referral", bps,"bps ->", round(vol*bps/1e4))
# IC+ pricing
icp=0.003*vol+0.10*n
print("IC+0.30%+10c markup revenue", round(icp), round(1e4*icp/vol,1),"bps")
iso=0.002*vol+0.05*n
print("ISO example margin (20bps+5c)", round(iso), round(1e4*iso/vol,1),"bps; agent 80%", round(0.8*iso))

print("\n== QSR: $400k vol, $15 ticket ==")
vol=400000; t=15; n=vol/t
whole=0.0232*vol
merch_toast=0.0249*vol+0.15*n
finix=0.003*vol+0.15*n+2.5*12+0.5*365
print("txns", round(n), "wholesale", round(whole), pct(whole/vol), "Toast list fees", round(merch_toast), pct(merch_toast/vol), "Finix fees", round(finix), pct(finix/vol), "net", round(merch_toast-whole-finix))
stripe=0.027*vol+0.05*n
print("Stripe Terminal", round(stripe), pct(stripe/vol))

print("\n== tax & tips ==")
for tax in (0.08,0.0915):
    charge=100*(1+tax+0.192)
    print("tax",tax,"card charge on $100 menu sale", round(charge,2), "fee at 2.82%", round(0.0282*charge,2))

print("\n== support staffing ==")
for r in (28,45): print("24/7 one seat at $",r,"/h:", round(168*52*r))
print("FTE for 168h/wk:", round(168/40,1))

print("\n== hardware ==")
print("station low", 1022+299+289+248, "high", 1200+544+416+323)
print("Toast FSR setup", 2*719+3*494+674+305+296+134)
print("Clover Duo financed", 95*36, "premium", 95*36-1899)
print("lease example monthly", round(2352/48,2))

print("\n== rep productivity ==")
print("OTE per deal at quota 5/mo", round(175000/60), "at 51% attainment", round(175000/(60*0.51)))

print("\n== unit economics for startup ==")
for vol_,sub_,bps in ((800000,100,25),(800000,150,45),(800000,200,65)):
    pay=vol_*bps/1e4; s=sub_*12
    print(f"sub ${sub_}/mo + {bps}bps on ${vol_}: sub {s} + pay {round(pay)} = {round(s+pay)} per location/yr; x30 = {round(30*(s+pay))}; x100 = {round(100*(s+pay))}; x300 = {round(300*(s+pay))}")
print("residual multiple example: 30 locs x $800k x 45bps /12 =", round(30*800000*0.0045/12), "per month; x18-28 =", round(18*30*800000*0.0045/12), round(28*30*800000*0.0045/12))
print("Toast Capital 10% fee over 270 days simple annualized approx:", round(0.10/(270/365)*2*100,1), "% (approx APR for declining balance ~2x)")
