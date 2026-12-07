function personalScapiaBreakdown(m){
 const entries=data.scapia.filter(e=>e.shares[m.name]>0);
 return `<details class="component-detail scapia-detail" open><summary><span class="component-heading">Your Scapia purchases<small>${entries.length} transactions used by you. Amounts below are your individual shares.</small></span><span class="component-amount">${money(m.scapia)}<span class="component-chevron" aria-hidden="true">⌄</span></span></summary><div class="component-body">${entries.map(e=>`<button type="button" class="component-entry" data-expense="${esc(e.id)}" aria-label="Open ${esc(e.description)}"><span>${esc(e.description)}<small>${esc(e.date)} · Full bill ${money(e.amount)} · ${e.beneficiaries.length===1?'Personal purchase':e.beneficiaries.length+' people'}${e.settlement==='Pranav separate'?' · Separate repayment to Rushang':''}</small></span><strong>${money(e.shares[m.name])}</strong></button>`).join('')}${line('Your Scapia total',m.scapia,'These shares add up to the amount above.','total')}${m.name==='Pranav'?'<p class="component-explanation">The ₹4,191 personal purchases are part of your expense but are repaid separately to Rushang. They are excluded from your group settlement.</p>':''}</div></details>`;
}
function personalPoolBreakdown(m){
 const entries=data.pooled.filter(e=>e.shares[m.name]>0);
 const adjustment=-m.poolNet;
 const effect=adjustment>0?'Added to your expense':adjustment<0?'Credit against your expense':'No net change to your expense';
 return `<details class="component-detail pool-detail" open><summary><span class="component-heading">Net pooled-cash adjustment<small>${money(m.poolUse)} personal use − ${money(m.poolEqual)} equal credit = ${money(adjustment)}</small></span><span class="component-amount">${money(adjustment)}<span class="component-chevron" aria-hidden="true">⌄</span></span></summary><div class="component-body"><p class="component-explanation">The pool belongs equally to all seven contributors. We remove your equal share of everyone’s personal drawings from the shared cost, then charge only your actual personal usage.</p>${entries.length?entries.map(e=>`<button type="button" class="component-entry" data-expense="${esc(e.id)}" aria-label="Open ${esc(e.description)}"><span>${esc(e.description)}<small>${e.beneficiaries.length===1?'Used by you only':'Your share among '+e.beneficiaries.length+' people'} · From pooled cash</small></span><strong>${money(e.shares[m.name])}</strong></button>`).join(''):'<p class="component-explanation">No personal pooled purchases are recorded for you.</p>'}${line('Your total personal cash use',m.poolUse)}${line('Less: your equal contributor credit',-m.poolEqual,money(data.pooledTotalINR)+' total personal drawings ÷ 7, rounded to paise')}${line(effect,adjustment,'Already included in Other; no new trip expense.','total')}</div></details>`;
}
function otherBreakdown(m){
 const general=m.generalShare-m.suratiShare;
 const bills=data.general.filter(e=>/^S\d+$/.test(e.id)&&e.id!=='S01');
 const roundedBills=bills.map(e=>({label:e.description,amount:Math.round(e.amount/7*100)/100}));
 const generalRounding=Math.round((general-roundedBills.reduce((s,e)=>s+e.amount,0))*100)/100;
 return `<div class="other-breakdown"><div class="other-title"><h3>Inside “Other”</h3><strong>${money(m.otherExpense)}</strong></div><p class="explain-sub">Every component of your Other expense, with the actual bills below.</p>
 ${line('Other general shared bills',general,'The equal shared pool, excluding your ₹4,484 Surati food share')}
 ${line('Kandy personal room allocation',m.kandy,'Your stated room / upgrade allocation')}
 ${personalScapiaBreakdown(m)}
 ${line('Your return-home cab shares',m.homeShare,m.name==='Pankaj'?'Excluded from both home cabs':'₹584 + ₹590 split among six adults; Pankaj excluded')}
 ${additionalPaymentBreakdown(m)}
 ${veryPersonalBreakdown(m)}
 ${personalPoolBreakdown(m)}
 ${line('Other expense total',m.otherExpense,'Matches the Other amount in your expense breakdown.','total')}
 <details class="bill-disclosure"><summary>See the general bills <span>${money(general)}</span></summary><div>${roundedBills.map(e=>line(esc(e.label),e.amount,'Your equal share')).join('')}${generalRounding?line('General split rounding',generalRounding,'Reconciles individual bill displays to the combined shared pool'):''}</div></details>
 <details class="bill-disclosure"><summary>See the home cab split <span>${money(m.homeShare)}</span></summary><div>${m.name==='Pankaj'?'<p class="pool-note">You are excluded from both return-home cab bills.</p>':data.homeCabs.map(e=>line(esc(e.description),e.shares[m.name],`${money(e.amount)} total · six people`)).join('')}</div></details></div>`;
}
function additionalPaymentBreakdown(m){
 const entries=data.additionalPayments||[];
 return `<details class="component-detail" open><summary><span class="component-heading">Extra cash & PickMe<small>Personal funds used for all seven adults</small></span><span class="component-amount">${money(m.additionalShare||0)}<span class="component-chevron" aria-hidden="true">⌄</span></span></summary><div class="component-body">${entries.map(e=>`<button type="button" class="component-entry" data-expense="${esc(e.id)}"><span>${esc(e.description)}<small>${esc(e.paidBy)} paid ${money(e.amount)} · ${esc(e.date)} · ${esc(e.paymentMethod)}</small></span><strong>${money(e.shares[m.name])}</strong></button>`).join('')}${line('Your extra cash share',m.extraCashShare||0)}${line('Your PickMe share',m.pickmeShare||0)}${m.cashExpenseShare?line('Your shared cash payment',m.cashExpenseShare):''}${line('Your additional costs',m.additionalShare||0,'Included once in Other.','total')}${line('Additional payments credited to you',m.additionalPaid||0,'Included in your payment credits.')}</div></details>`;
}
function missingSection(){return `<article class="note-card"><span class="pill">INR amounts now recorded</span><h3>Rushabh’s extra cash conversion</h3><p>₹14,280.23 + ₹4,082.99 = ₹18,363.22 of extra personal money, shared by all seven. These amounts are included in the trip cost and credited to Rushabh.</p><p>The exact USD converted and LKR received were not supplied. They are receipt details to verify; no additional estimated cost is included.</p></article>`;}
function extraCashSection(){const entries=(data.additionalPayments||[]).filter(e=>e.category==='Extra cash');return `<section class="section"><div class="section-head"><div><h2>Extra cash from personal funds</h2><p>Added after the original pool ran out. Shared equally among all seven; credited to the person who paid.</p></div></div><div class="panel">${entries.map(e=>`<button type="button" class="component-entry" data-expense="${esc(e.id)}"><span>${esc(e.description)}<small>${esc(e.paidBy)} · INR paid · date not supplied</small></span><strong>${money(e.amount)}</strong></button>`).join('')}${line('Extra cash total',data.extraCashTotal,'Included once as shared cash cost. Common cash purchases are not itemised again.','total')}</div></section>`;}
function undatedPaymentsCard(){const entries=(data.additionalPayments||[]).filter(e=>e.day===0);return `<div class="day-card"><span class="day-number">DATE NOT SUPPLIED</span><div class="day-date">Extra cash & PickMe</div><p>Rushabh and Pranav’s personal payments</p><strong>${money(entries.reduce((s,e)=>s+e.amount,0))}</strong><div class="subtext">Open each bill in the expense book. No transaction date has been assumed.</div>${entries.map(e=>`<button class="text-button" data-expense="${esc(e.id)}">${esc(e.description)} ${ico('arrow')}</button>`).join('')}</div>`;}
function pooledView(){return `${intro('CASH FROM EVERYONE, USED BY SOME','The pooled-cash book.','A dedicated view of the cash contributions, personal cash entries, and how each person’s allocation changes. Common pooled purchases are not itemised.')}<div class="pool-stats"><div class="category-card">${ico('cash')}<h3>Original cash contributed</h3><strong>${money(105000,false)}</strong><small>₹15,000 × 7 adults · already in trip total</small></div><div class="category-card">${ico('list')}<h3>Recorded personal use</h3><strong>LKR ${data.pooledTotalLKR.toLocaleString('en-IN')}</strong><small>${data.pooled.length} entries · common spending not recorded here</small></div><div class="category-card">${ico('card')}<h3>Converted personal use</h3><strong>${money(data.pooledTotalINR)}</strong><small>${poolConversionNote()}</small></div></div><div class="pool-note">Each personal draw is charged to its users. The same amount is credited equally to all seven contributors. This reallocates existing cash costs; it adds no new expense and does not require the whole cash balance to match.</div>${extraCashSection()}<section class="section"><div class="section-head"><div><h2>Every personal pooled entry</h2><p>Open an entry to see the named users and INR shares.</p></div></div><div class="expense-list">${data.pooled.map(e=>`<button class="expense-card" data-expense="${e.id}" aria-label="Open ${esc(e.description)}"><span class="expense-icon">${ico('cash')}</span><span class="expense-body"><h3>${esc(e.description)}</h3><p>${esc(e.beneficiaries.join(', '))}</p><span class="pill">${e.id} · pooled cash</span></span><span class="amount">${money(e.amount)}<small>LKR ${e.lkr.toLocaleString('en-IN')}</small></span></button>`).join('')}</div></section><section class="section"><div class="section-head"><div><h2>Each contributor’s adjustment</h2><p>Personal use minus equal credit is the adjustment inside Other.</p></div></div><div class="pool-people">${data.members.map(m=>`<div class="panel"><div class="name-info">${avatar(m.name)}<h3>${m.name}</h3></div>${line('Personal pooled use',m.poolUse)}${line('Equal contributor credit',-m.poolEqual)}${line('Adjustment in Other',-m.poolNet,m.poolNet>=0?'Reduces your expense':'Increases your expense','total')}<button class="text-button" data-person="${m.name}">See full personal split ${ico('arrow')}</button></div>`).join('')}</div></section><section class="section">${missingSection()}</section>`;}
function homeDayCard(){return `<div class="day-card"><span class="day-number">LAST DAY · RETURN HOME</span><div class="day-date">Home cabs</div><p>Date not supplied · INR payments</p><strong>${money(data.homeCabs.reduce((s,e)=>s+e.amount,0),false)}</strong><div class="subtext">Pranav ₹584 + Rushabh ₹590. Shared by all except Pankaj.</div><button class="text-button" data-day="9">View both cab entries ${ico('arrow')}</button></div>`;}

function veryPersonalBreakdown(m){
 const entries=(data.personalPayments||[]).filter(e=>e.shares[m.name]>0);
 return `<details class="component-detail pool-detail" open><summary><span class="component-heading">Very personal expenses<small>Shared only by the people named on each bill</small></span><span class="component-amount">${money(m.personalShare||0)}<span class="component-chevron" aria-hidden="true">⌄</span></span></summary><div class="component-body">${entries.length?entries.map(e=>`<button type="button" class="component-entry" data-expense="${esc(e.id)}"><span>${esc(e.description)}<small>${esc(e.paidBy)} paid ${money(e.amount)} · ${esc(e.paymentMethod)}<br>Shared by ${esc(e.beneficiaries.join(', '))}</small></span><strong>${money(e.shares[m.name])}</strong></button>`).join(''):'<p class="component-explanation">You are excluded from these personal bills.</p>'}${line('Your very personal expense total',m.personalShare||0,'Included once in Other.','total')}${line('Very personal payments credited to you',m.personalPaid||0,'Included in your payment credits.')}<p class="component-explanation">The ₹3,400 Souf water bill is shared by Jinal, Rushang, Rushabh and Pankaj (₹850 each). Rushang’s ₹440 and ₹428 payments and Rushabh’s ₹440 payment are shared only by Rushabh, Rushang and Pankaj. Rushang’s ₹480 personal UPI payment is for Pankaj alone. Each payment remains a separate record. All amounts are INR.</p></div></details>`;
}

function splitCostGroups(m){
 const round=n=>Math.round(n*100)/100, total=entries=>round(entries.reduce((s,e)=>s+e.share,0));
 const item=e=>({...e,share:e.shares?e.shares[m.name]:e.id==='KANDY'?m.kandy:e.id==='FLIGHTS'?m.flight:e.id==='CASH'?m.cash:e.id==='S01'?m.suratiShare:round(e.amount/7)});
 const byId=id=>item(data.general.find(e=>e.id===id));
 const cafeIds=['SC03','SC06','SC10','SC13','SC15','SC18','SC21'];
 const villas=['S02','S03','S04','S05','KANDY'].map(byId);
 const cafes=data.scapia.filter(e=>cafeIds.includes(e.id)).map(item).filter(e=>e.share>0);
 const transport=[...['S06','S07'].map(byId),...data.homeCabs.map(item),...data.additionalPayments.filter(e=>e.category==='PickMe').map(item)].filter(e=>e.share>0);
 const cash=[byId('CASH'),...data.additionalPayments.filter(e=>e.category==='Extra cash').map(item)];
 const personal=(data.personalPayments||[]).map(item).filter(e=>e.share>0);
 const other=[byId('S08'),...data.additionalPayments.filter(e=>e.category==='Cash expense').map(item),...data.scapia.filter(e=>!cafeIds.includes(e.id)).map(item).filter(e=>e.share>0)];
 const generalDisplay=data.general.filter(e=>/^S\d+$/.test(e.id)).map(item);
 const rounding=round(m.generalShare-total(generalDisplay));
 const pool=data.pooled.map(item).filter(e=>e.share>0);
 return [
 {key:'flight',label:'Flight',icon:'plane',amount:m.flight,note:'₹35,500 for your own ticket',entries:[byId('FLIGHTS')]},
 {key:'cash',label:'Cash & extra exchange',icon:'cash',amount:total(cash),note:'₹15,000 each + '+money(data.extraCashTotal)+' extra cash divided among all 7 adults',entries:cash},
 {key:'surati',label:'Surati food',icon:'food',amount:m.suratiShare,note:'₹31,388 divided among all 7 adults',entries:[byId('S01')]},
 {key:'villas',label:'Villa stays',icon:'house',amount:total(villas),note:'₹76,081 divided among all 7 + your Kandy room allocation',entries:villas},
 {key:'cafes',label:'Cafés & restaurants',icon:'food',amount:total(cafes),note:'Your share of '+cafes.length+' café / restaurant bills · open for each bill’s split',entries:cafes},
 {key:'transport',label:'Cabs & transport',icon:'car',amount:total(transport),note:'Airport, home and PickMe cabs · shared by each bill’s named users',entries:transport},
 {key:'personal',label:'Very personal expenses',icon:'person',amount:total(personal),note:personal.length?'Only your named bills; others are excluded':'You are excluded from these personal bills',entries:personal},
 {key:'other',label:'Other purchases',icon:'list',amount:round(total(other)+rounding),note:'Dmart, shared cash payment, SIM, Sigiriya Rock and other purchases used by you',entries:other,rounding},
 {key:'pool',label:m.poolNet>0?'Pooled cash credit':'Pooled cash adjustment',icon:'cash',amount:round(-m.poolNet),note:money(m.poolUse)+' personal use − '+money(m.poolEqual)+' equal contributor credit',entries:pool,pool:true}
 ];
}
function splitBillRow(e){
 const rule=e.id==='KANDY'?'₹17,465 total · your personal room / upgrade allocation':e.id==='FLIGHTS'?'₹2,48,500 for 7 tickets · your ticket ₹35,500':e.id==='CASH'?'₹1,05,000 total ÷ 7 adults':e.beneficiaries.length===1?money(e.amount)+' · '+e.beneficiaries[0]+' only':money(e.amount)+' ÷ '+e.beneficiaries.length+' adults';
 return `<button type="button" class="split-bill" data-expense="${esc(e.id)}"><span><strong>${esc(e.description)}</strong><small>${esc(rule)}${e.lkr?' · LKR '+e.lkr.toLocaleString('en-IN'):''}</small><small>${e.beneficiaries.length===7?'All 7 adults':esc(e.beneficiaries.join(', '))} · Paid by ${esc(e.paidBy)}</small></span><span class="split-bill-share">${money(e.share)}<small>Your share ↗</small></span></button>`;
}
function splitCostGroup(group,m){return `<details class="cost-group" data-cost-group="${group.key}"><summary><span class="cost-group-icon">${ico(group.icon)}</span><span class="cost-group-title">${esc(group.label)}<small>${esc(group.note)}</small></span><span class="cost-group-amount ${group.amount<0?'receive':''}">${money(group.amount)}<small>Details ⌄</small></span></summary><div class="cost-group-body">${group.entries.length?group.entries.map(splitBillRow).join(''):'<p class="component-explanation">No expenses in this category are allocated to you.</p>'}${group.rounding?line('General split rounding',group.rounding,'Keeps the displayed bill shares aligned with the original general allocation.'):''}${group.pool?`${line('Personal pooled use',m.poolUse)}${line('Less: equal contributor credit',-m.poolEqual,money(data.pooledTotalINR)+' of personal drawings ÷ 7, rounded to paise')}<p class="component-explanation">This adjusts cash already counted above. It adds no new trip expense.</p>`:''}${line('Your '+group.label.toLowerCase()+' total',group.amount,'Already included in your trip expense.','total')}</div></details>`;}

function dayPooledNote(day){const entries=data.pooled.filter(e=>e.day===day.day);return entries.length?`<div class="pool-note">Personal pooled use: <strong>${money(entries.reduce((s,e)=>s+e.amount,0))}</strong><br>${entries.reduce((s,e)=>s+e.lkr,0).toLocaleString('en-IN')} LKR · ${esc([...new Set(entries.flatMap(e=>e.beneficiaries))].join(', '))}<br>Already included in cash costs.</div><button class="text-button" data-day="${day.day}">View recorded entries ${ico('arrow')}</button>`:'';}

function poolConversionNote(){const b=data.poolConversionBasis;return b?`LKR ${b.lkr.toLocaleString('en-IN')} = ${money(b.inr)} · user-provided conversion`:`₹${data.rate} per LKR`;}

function villaCreditProof(m){
 const villa=data.general.find(e=>e.id==='S03');
 if(!villa||![villa.paidBy,'Divya'].includes(m.name))return '';
 const payer=data.members.find(p=>p.name===villa.paidBy);
 const ownShare=villa.amount/villa.beneficiaries.length;
 const recovery=villa.amount-ownShare;
 if(m.name!==payer.name)return `<section class="panel secondary"><h3 class="explain-title">Pranav paid for this. Why is it in my expenses?</h3><p class="explain-sub">Your ${money(ownShare)} Mirissa villa share is part of your trip cost. The full ${money(villa.amount)} payment is credited to Pranav in his account.</p><p class="pool-note">“Paid by Pranav” identifies who paid the original bill. This entry is included in your final group balance; it is not an additional payment request to Pranav.</p><button class="text-button" data-person="${esc(payer.name)}">See where Pranav’s villa credit went ${ico('arrow')}</button></section>`;
 const otherPayments=data.general.filter(e=>e.paidBy===payer.name&&e.id!==villa.id);
 const otherPaid=otherPayments.reduce((sum,e)=>sum+e.amount,0);
 const sharedCard=data.scapia.filter(e=>e.settlement==='Group').reduce((sum,e)=>sum+(e.shares[payer.name]||0),0);
 const otherCosts=[
  ['Other general bills',payer.generalShare-ownShare,'Your general share, excluding this villa'],
  ['Kandy room',payer.kandy,'Your room allocation'],
  ['Shared Scapia purchases',sharedCard,'Personal purchases repaid separately are excluded'],
  ['Return-home cabs',payer.homeShare,'Your share of both cabs'],
  ['Extra cash exchange',payer.extraCashShare,'Your share of additional personal funds used for the group'],
  ['PickMe cabs',payer.pickmeShare,'Your share of PickMe bills'],
  ['Shared cash payment',payer.cashExpenseShare,'Your share of the cash payment'],
  ['Very personal expenses',payer.personalShare,'Only your named personal bills'],
  ['Pooled-cash adjustment',-payer.poolNet,'Personal usage minus equal contributor credit']
 ];
 const otherCost=otherCosts.reduce((sum,[,amount])=>sum+amount,0);
 const netOther=otherPaid-otherCost;
 const finalBalance=recovery+netOther;
 return `<section class="panel secondary"><h3 class="explain-title">Where did my villa payment go?</h3><p class="explain-sub">Pranav’s Mirissa villa payment is already credited here. Follow it from the original bill to the final group balance.</p>
 <div class="line-items">${line('1. You paid the whole villa bill',villa.amount,'Full payment credited to Pranav')}${line('Less: your own villa share',-ownShare,`${villa.beneficiaries.length} people share ${money(villa.amount)} equally`)}${line(`Your credit for the other ${villa.beneficiaries.length-1} people`,recovery,'Includes Divya’s villa share. This is already in your account.','total')}</div>
 <details class="bill-disclosure"><summary>Whose shares make up this credit?</summary><div>${villa.beneficiaries.filter(name=>name!==payer.name).map(name=>line(`${esc(name)}’s villa share`,ownShare)).join('')}</div></details>
 <div class="line-items">${line('2. Your other group payments',otherPaid,otherPayments.map(e=>`${e.description}: ${money(e.amount)}`).join(' · '))}${line('Less: your other shared costs',-otherCost,'Itemised below; excludes your villa share')}${line('Net cost of the rest of your trip',netOther,'Your other costs after allowing for your other payments','total')}</div>
 <details class="bill-disclosure"><summary>See the other shared costs <span>${money(otherCost)}</span></summary><div>${otherCosts.filter(([,amount])=>amount!==0).map(([label,amount,note])=>line(label,amount,note)).join('')}${line('Total other shared costs',otherCost,'','total')}</div></details>
 <div class="line-items">${line(`3. Villa credit for the other ${villa.beneficiaries.length-1} people`,recovery)}${line('Adjusted against the rest of your trip',netOther)}${line(finalBalance>=0?'Still to receive from the group':'Still to pay the group',Math.abs(finalBalance),'Matches your final group balance. Separate personal debts are excluded.','total')}</div>
 <p class="pool-note">Your other net trip costs are ${money(Math.abs(netOther))}. After applying your ${money(recovery)} villa credit, your final group balance is ${money(Math.abs(finalBalance))} ${finalBalance>=0?'to receive':'to pay'}. This is an adjustment in the ledger, not a record of cash repaid to you. Flight and starting cash credits cancel their matching costs; separate personal repayments stay outside this calculation.</p>
 <p class="pool-note">Settling with Divya together? Combine your final group balances. Her villa share is already included in your credit above, so use the final balances rather than subtracting that bill separately.</p></section>`;
}
