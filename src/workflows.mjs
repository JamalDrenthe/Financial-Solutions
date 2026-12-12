import {cents} from './matching.mjs';
export const triggers={
 invoice:{name:'Factuurafwijking',label:'Verschil factuur en inkooporder (€)',value:'30,00',limitLabel:'Toegestaan verschil (€)',limit:'5,00',operator:'Groter dan',action:'Beoordelingstaak klaarzetten',recipient:'Crediteurenbeheer',guard:'Een medewerker beslist of de factuur wordt vrijgegeven. De workflow boekt of betaalt niets.'},
 cash:{name:'Liquiditeitswaarschuwing',label:'Laagste verwachte kassaldo (€)',value:'-6000,00',limitLabel:'Minimum kasbuffer (€)',limit:'2000,00',operator:'Lager dan',action:'Kaswaarschuwing klaarzetten',recipient:'Finance',guard:'Een medewerker beoordeelt het scenario. Er worden geen betalingen verschoven.'},
 target:{name:'Omzetdoel bereikt',label:'Behaalde omzet excl. btw (€)',value:'12000,00',limitLabel:'Omzetdoel (€)',limit:'10000,00',operator:'Gelijk aan of hoger dan',action:'Conceptmail klaarzetten',recipient:'Sales & Finance',guard:'Een medewerker controleert de tekst. Deze demo verstuurt geen e-mail.'}
};
export function evaluateWorkflow(kind, rawValue, rawLimit) {
 const spec=triggers[kind]; if(!spec)return null;
 const raw=String(rawValue).trim(), absolute=cents(raw.startsWith('-')?raw.slice(1):raw), limit=cents(rawLimit);
 if(absolute===null||limit===null||kind==='target'&&raw.startsWith('-'))return null;
 const input=raw.startsWith('-')?-absolute:absolute;
 const compared=kind==='invoice'?Math.abs(input):input;
 const fired=kind==='invoice'?compared>limit:kind==='cash'?compared<limit:compared>=limit;
 return {kind,input,compared,limit,fired,action:fired?spec.action:null,recipient:fired?spec.recipient:null,mode:'simulation'};
}
