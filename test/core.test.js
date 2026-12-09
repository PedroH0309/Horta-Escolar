const test=require('node:test'); const assert=require('node:assert/strict');
const c=require('../core');
test('separates capital investment from operating result and cash',()=>{
 const t=[{type:'Venda',quantity:10,unitPrice:3},{type:'Despesa',quantity:1,unitPrice:8},{type:'Investimento',quantity:1,unitPrice:15},{type:'Devolução',quantity:1,unitPrice:3},{type:'Pagamento funcionário',quantity:1,unitPrice:2}];
 assert.deepEqual(c.financialSummary(t),{grossRevenue:30,refunds:3,netRevenue:27,operatingExpenses:10,investmentOutflows:15,operatingResult:17,cashBalance:2,margin:17/27,count:5});
});
test('stock is harvested minus loss minus sold (negative values not hidden)',()=>{
 assert.equal(c.stockSummary([{type:'Venda',category:'Venda de alface',quantity:50}],[{planted:60,harvested:48,losses:3}]).available,-5);
});
test('does not mutate imported records and accepts legacy field names',()=>{
 const raw={transactions:[{id:4,transaction_date:'2026-10-10',transaction_type:'Venda',category:'Venda de alface',description:'Venda',quantity:2,unit_price:4}],production:[]};
 const s=c.normalizeStore(raw);assert.equal(s.transactions[0].unitPrice,4);assert.equal(s.transactions[0].id,'4');assert.equal(raw.transactions[0].unitPrice,undefined);
});
test('refuses invalid backup',()=>assert.throws(()=>c.normalizeStore({foo:1})));
test('revenue is zero in empty period with null margin',()=>{const x=c.financialSummary([]);assert.equal(x.cashBalance,0);assert.equal(x.margin,null);});
