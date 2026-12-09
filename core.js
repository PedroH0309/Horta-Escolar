/* Horta Escolar 2.0 — pure business rules, also exercised by node:test. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.HortaCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  const TYPES = ['Venda', 'Despesa', 'Investimento', 'Pagamento funcionário', 'Devolução'];
  const CATEGORIES = ['Venda de alface', 'Mudas/sementes', 'Adubo/composto/substrato', 'Preparação do solo', 'Embalagem/etiquetas', 'Água/energia', 'Transporte/entrega', 'Ferramentas/manutenção', 'Pagamento funcionário', 'Administração/impressão', 'Outros'];
  const PAYMENTS = ['Pix', 'Dinheiro', 'Cartão', 'Transferência', 'Outro'];
  function moneyNum(v){const n=Number(v); return Number.isFinite(n)?n:0;}
  function cents(v){return Math.round((moneyNum(v)+Number.EPSILON)*100)/100;}
  function monthOf(iso){return String(iso||'').slice(0,7);}
  function newStore(){return {version:2, transactions:[], production:[], employee:{name:'Funcionário',role:'',salary:0,startDate:''}, demo:false, updatedAt:new Date().toISOString()};}
  function normalizeStore(raw){
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.transactions) || !Array.isArray(raw.production)) throw new Error('Arquivo incompatível com o formato de backup da Horta Escolar.');
    if (raw.transactions.length>50000 || raw.production.length>50000) throw new Error('Backup acima do limite permitido.');
    const copy=newStore();
    copy.transactions=raw.transactions.map((t,i)=>({id:String(t.id??i+1),date:String(t.date||t.transaction_date||'').slice(0,10),type:String(t.type||t.transaction_type||'Despesa'),category:String(t.category||'Outros'),description:String(t.description||''),quantity:moneyNum(t.quantity),unitPrice:moneyNum(t.unitPrice??t.unit_price),payment:String(t.payment||t.payment_method||'Outro'),notes:String(t.notes||t.proof_note||'')}));
    copy.production=raw.production.map((p,i)=>({id:String(p.id??i+1),date:String(p.date||p.production_date||'').slice(0,10),planted:moneyNum(p.planted),harvested:moneyNum(p.harvested),losses:moneyNum(p.losses),notes:String(p.notes||'')}));
    if(raw.employee && typeof raw.employee==='object') copy.employee={name:String(raw.employee.name||'Funcionário'),role:String(raw.employee.role||''),salary:moneyNum(raw.employee.salary),startDate:String(raw.employee.startDate||'')};
    copy.demo=Boolean(raw.demo);
    return copy;
  }
  function transactionsInMonth(transactions, month){return !month||month==='all'?transactions:transactions.filter(x=>monthOf(x.date)===month);}
  function ledger(t){
    const amount=cents(moneyNum(t.quantity)*moneyNum(t.unitPrice));
    switch(t.type){
      case 'Venda':return {revenue:amount,operating:0,investment:0,refund:0,cash:amount};
      case 'Devolução':return {revenue:0,operating:0,investment:0,refund:amount,cash:-amount};
      case 'Investimento':return {revenue:0,operating:0,investment:amount,refund:0,cash:-amount};
      default:return {revenue:0,operating:amount,investment:0,refund:0,cash:-amount};
    }
  }
  function financialSummary(transactions, month='all'){
    const rows=transactionsInMonth(transactions,month);
    const result={grossRevenue:0,refunds:0,netRevenue:0,operatingExpenses:0,investmentOutflows:0,operatingResult:0,cashBalance:0,margin:null,count:rows.length};
    rows.forEach(t=>{const line=ledger(t);result.grossRevenue+=line.revenue;result.refunds+=line.refund;result.operatingExpenses+=line.operating;result.investmentOutflows+=line.investment;result.cashBalance+=line.cash;});
    for(const k of ['grossRevenue','refunds','operatingExpenses','investmentOutflows','cashBalance']) result[k]=cents(result[k]);
    result.netRevenue=cents(result.grossRevenue-result.refunds);
    result.operatingResult=cents(result.netRevenue-result.operatingExpenses);
    result.margin=result.netRevenue>0?result.operatingResult/result.netRevenue:null;
    return result;
  }
  function stockSummary(transactions,production){
    const harvested=production.reduce((sum,p)=>sum+moneyNum(p.harvested),0);
    const losses=production.reduce((sum,p)=>sum+moneyNum(p.losses),0);
    const planted=production.reduce((sum,p)=>sum+moneyNum(p.planted),0);
    const sales=transactions.filter(t=>t.type==='Venda' && String(t.category).toLocaleLowerCase('pt-BR')==='venda de alface').reduce((sum,t)=>sum+moneyNum(t.quantity),0);
    return {planted,harvested,losses,sold:sales,available:harvested-losses-sales};
  }
  function monthlySeries(transactions,months=6,anchor=new Date()){
    const arr=[]; const year=anchor.getFullYear(); const month=anchor.getMonth();
    for(let i=months-1;i>=0;i--){const d=new Date(year,month-i,1);const key=d.toISOString().slice(0,7);arr.push({key,month:d.toLocaleDateString('pt-BR',{month:'short'}).replace('.',''),...financialSummary(transactions,key)});}
    return arr;
  }
  function makeDemo(){
    const s=newStore(); s.demo=true;
    const iso=(offset,day)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+offset);d.setDate(day);return d.toISOString().slice(0,10);};
    let id=1;
    [-5,-4,-3,-2,-1,0].forEach((m,i)=>{
      s.production.push({id:'p'+i,date:iso(m,3),planted:220+i*15,harvested:180+i*14,losses:9+i,notes:'Canteiro '+(i+1)+' (simulação)'});
      s.transactions.push({id:'d'+id++,date:iso(m,10),type:'Venda',category:'Venda de alface',description:'Vendas de alface — turma',quantity:140+i*12,unitPrice:3.5,payment:'Pix',notes:'Exemplo fictício'});
      s.transactions.push({id:'d'+id++,date:iso(m,5),type:'Despesa',category:'Mudas/sementes',description:'Reposição de mudas',quantity:1,unitPrice:80+i*5,payment:'Pix',notes:'Exemplo fictício'});
      s.transactions.push({id:'d'+id++,date:iso(m,18),type:'Despesa',category:'Água/energia',description:'Rateio de água',quantity:1,unitPrice:24+i*2,payment:'Dinheiro',notes:'Exemplo fictício'});
      if(i===2)s.transactions.push({id:'d'+id++,date:iso(m,8),type:'Investimento',category:'Ferramentas/manutenção',description:'Aquisição de ferramentas',quantity:1,unitPrice:160,payment:'Pix',notes:'Exemplo fictício'});
    });
    s.employee={name:'Colaborador exemplo',role:'Apoio operacional',salary:750,startDate:iso(-4,1)};
    return s;
  }
  return {TYPES,CATEGORIES,PAYMENTS,moneyNum,cents,monthOf,newStore,normalizeStore,ledger,transactionsInMonth,financialSummary,stockSummary,monthlySeries,makeDemo};
});
