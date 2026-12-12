export function estimateAudit({days,rate,discount,fullBundle,feeMode,retainer,spread}) {
 if(![days,rate,discount,spread].every(Number.isFinite)||days<=0||days>365||rate<0||rate>10000||discount<0||discount>35||spread<5||spread>30||!['fixed','percentage','included'].includes(feeMode))return null;
 const cent=x=>Math.round(x*100);
 const dayRate=cent(rate*8), gross=cent(rate*8*days), bundle=fullBundle?Math.round(gross*discount/100):0;
 const sub=gross-bundle, fee=feeMode==='fixed'?250000:feeMode==='percentage'?Math.round(sub*.12):0;
 const retainerDiscount=retainer?Math.round((sub+fee)*.10):0;
 const estimate=sub+fee-retainerDiscount;
 return {dayRate,gross,bundle,fee,retainerDiscount,estimate,
  low:Math.round((estimate*(1-spread/100))/10000)*10000,
  high:Math.round((estimate*(1+spread/100))/10000)*10000};
}
