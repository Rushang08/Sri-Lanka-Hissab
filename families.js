function familyExpenseRecords(){
 const round=n=>Math.round(n*100)/100;
 const groups=[['Pranav + Divya',['Pranav','Divya']],['Rushang + Jinal + Rushabh + Bhoomi',['Rushang','Jinal','Rushabh','Bhoomi']],['Pankaj',['Pankaj']]];
 return groups.map(([label,names])=>{
  const members=names.map(name=>data.members.find(m=>m.name===name));
  const categories=new Map();
  members.forEach(m=>splitCostGroups(m).forEach(group=>{
   if(!categories.has(group.key))categories.set(group.key,{key:group.key,label:group.key==='pool'?'Pooled cash adjustment':group.label,amount:0,entries:new Map(),rounding:0});
   const category=categories.get(group.key);
   category.amount=round(category.amount+group.amount);
   category.rounding=round(category.rounding+(group.rounding||0));
   group.entries.forEach(entry=>{
    if(!category.entries.has(entry.id))category.entries.set(entry.id,{...entry,share:0});
    const bill=category.entries.get(entry.id);
    bill.share=round(bill.share+entry.share);
   });
  }));
  const seen=new Set();
  const payments=[...data.general,...data.scapia].filter(e=>{
   if(!names.includes(e.paidBy)||seen.has(e.id))return false;
   seen.add(e.id);return true;
  });
  return {label,names,members,total:round(members.reduce((sum,m)=>sum+m.expense,0)),categories:[...categories.values()],payments,paidTotal:round(payments.reduce((sum,e)=>sum+e.amount,0))};
 });
}
function familyExpensesView(){
 return `${intro('TRIP COSTS BY FAMILY','Family expenses.','Combined trip costs, a category breakdown and the bills paid by each family.')}<div class="family-records">${familyExpenseRecords().map(family=>`<section class="panel family-record"><div class="family-heading"><div><span class="pill">${family.names.length} ${family.names.length===1?'traveller':'travellers'}</span><h2>${esc(family.label)}</h2></div><div class="family-total"><small>Total trip expense</small><strong>${money(family.total)}</strong></div></div><p class="split-hint">Each amount below is this family’s combined share of the trip.</p><div class="family-columns"><div><h3>Expense breakdown</h3>${family.categories.map(category=>`<details class="bill-disclosure"><summary>${esc(category.label)} <span>${money(category.amount)}</span></summary><div>${[...category.entries.values()].map(e=>line(esc(e.description),e.share,`Full bill ${money(e.amount)} · Paid by ${esc(e.paidBy)}`)).join('')}${category.rounding?line('Split rounding',category.rounding):''}${category.key==='pool'?line('Less: equal cash contributor credits',-family.members.reduce((sum,m)=>sum+m.poolEqual,0),'Personal cash use above, less this family’s contributor credits'):''}</div></details>`).join('')}${line('Total trip expense',family.total,'','total')}</div><div><h3>Recorded bills paid by this family</h3><p class="split-hint">Full bills paid for all named users, including people outside this family. These payments are not extra trip costs.</p><details class="bill-disclosure"><summary>View ${family.payments.length} payments <span>${money(family.paidTotal)}</span></summary><div>${family.payments.map(e=>line(esc(e.description),e.amount,`Paid by ${esc(e.paidBy)} · ${esc(e.date)}`)).join('')}${line('Total recorded bills paid',family.paidTotal,'','total')}</div></details><details class="bill-disclosure"><summary>Expense per person</summary><div>${family.members.map(m=>line(esc(m.name),m.expense)).join('')}</div></details><p class="pool-note">Transfers to Rushang are not separately recorded in this ledger. Flight funding and initial cash contributions are included in the expense breakdown.</p></div></div></section>`).join('')}</div>`;
}
