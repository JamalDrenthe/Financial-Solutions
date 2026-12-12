export const version = 'Demo-regels v1.0';
export const fixtures = [
 {id:'F-101', order:'PO-101', vendor:'Voorbeeldverpakking', expected:'1200,00', invoice:'1200,00'},
 {id:'F-102', order:'PO-102', vendor:'Voorbeeldlogistiek', expected:'845,00', invoice:'875,00'},
 {id:'F-103', order:'', vendor:'Voorbeeldservice', expected:'450,00', invoice:'450,00'},
 {id:'F-101', order:'PO-101', vendor:'Voorbeeldverpakking', expected:'1200,00', invoice:'1200,00'}
];
export const cents = str => {
 const raw=String(str).trim().replace(',','.');
 if(!/^\d{1,8}(\.\d{1,2})?$/.test(raw)) return null;
 const [n,d='']=raw.split('.');
 return Number(n)*100+Number(d.padEnd(2,'0'));
};
export function match(rows,tolerance){
 const count=new Map(); const key=r=>r.vendor.trim().toLowerCase()+'\0'+r.id.trim().toUpperCase();
 for(const r of rows) if(r.id.trim() && r.vendor.trim()) count.set(key(r),(count.get(key(r))||0)+1);
 return rows.map(r=>{
  const e=cents(r.expected), a=cents(r.invoice), delta=e===null||a===null?null:a-e;
  const reasons=[];
  if(!r.id.trim()||!r.vendor.trim()) reasons.push('Factuurnummer of leverancier ontbreekt');
  if((count.get(key(r))||0)>1) reasons.push('Dubbele factuur bij leverancier');
  if(!r.order.trim()) reasons.push('Inkooporder ontbreekt');
  if(delta===null) reasons.push('Ongeldig bedrag');
  else if(Math.abs(delta)>tolerance) reasons.push('Bedrag buiten tolerantie');
  return {...r,delta,reasons,state:reasons.length?'Te beoordelen':'Match'};
 });
}
