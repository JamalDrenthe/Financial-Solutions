export const rules=Object.freeze({
 version:'NL-btw-2026.12.12', checked:'12 december 2026', forYear:2026, choices:[21,9,0], korLimit:20000,
 vat:'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/btw/btw_berekenen_aan_uw_klanten/btw_berekenen/btw_tarief/btw_tarief',
 kor:'https://www.belastingdienst.nl/wps/wcm/connect/nl/btw/content/kor-voorwaarden',
 box:'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/boxen_en_tarieven/box_1/'
});
export function freelancer({rate,hours,annualCosts,reserve,vat,mode,year}){
 if(year!==2026 || ![rate,hours,annualCosts,reserve,vat].every(Number.isFinite)||rate<0||hours<=0||hours>8760||annualCosts<0||reserve<0||reserve>100||!rules.choices.includes(vat)||!['exclusive','inclusive','kor','exempt'].includes(mode))return null;
 const cent=x=>Math.round(x*100);
 const gross=cent(rate*hours), turnover=mode==='inclusive'?Math.round(gross/(1+vat/100)):gross;
 const vatAmount=['kor','exempt'].includes(mode)?0:mode==='inclusive'?gross-turnover:Math.round(turnover*vat/100);
 const costs=cent(annualCosts), operating=turnover-costs, reserved=Math.max(0,Math.round(operating*reserve/100));
 return {turnover,vatAmount,operating,reserved,usable:operating-reserved,hourly:Math.round((operating-reserved)/hours),korEdge:mode==='kor'&&turnover>rules.korLimit*100};
}
