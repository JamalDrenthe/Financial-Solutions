import React,{useState} from 'react';
import {estimateAudit} from './vanguard.mjs';
const euro=n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(n/100);
const defaults={days:'5',rate:'175',discount:'20',fullBundle:false,feeMode:'fixed',retainer:false,spread:'15'};
export default function Vanguard(){
 const [s,S]=useState(defaults);const upd=(k,v)=>S({...s,[k]:v});
 const num=['days','rate','discount','spread'];
 const out=num.some(k=>s[k]==='')?null:estimateAudit({...s,...Object.fromEntries(num.map(k=>[k,Number(s[k])]))});
 return <section className="vanguard" aria-label="Vanguard prijsberekening">
  <h3>Vanguard · begroting voor een audit</h3>
  <p>Herbouwd uit je Gemini-calculator. Vul de ingeschatte inzet in en zie hoe dagtarief, bundelkorting en opslagen de begroting bepalen. Eén werkdag staat voor acht uur; bedragen zijn exclusief btw.</p>
  <div className="inputs"><fieldset><legend>Inzet en tarief</legend>
   <label>Ingeschatte werkdagen<input type="number" step=".25" min=".25" max="365" value={s.days} onChange={e=>upd('days',e.target.value)}/></label>
   <label>Uurtarief excl. btw (€)<input type="number" min="0" max="10000" value={s.rate} onChange={e=>upd('rate',e.target.value)}/></label>
   <label>Bandbreedte rond richtprijs (%)<input type="number" min="5" max="30" value={s.spread} onChange={e=>upd('spread',e.target.value)}/></label>
  </fieldset><fieldset><legend>Commerciële afspraken</legend>
   <label>Vaste of variabele toeslag<select value={s.feeMode} onChange={e=>upd('feeMode',e.target.value)}><option value="fixed">Vast € 2.500</option><option value="percentage">12% over inzet na bundelkorting</option><option value="included">Inbegrepen</option></select></label>
   <label className="vanguard-check"><input type="checkbox" checked={s.fullBundle} onChange={e=>upd('fullBundle',e.target.checked)}/> Volledige bundel</label>
   <label>Bundelkorting (%)<input type="number" min="0" max="35" disabled={!s.fullBundle} value={s.discount} onChange={e=>upd('discount',e.target.value)}/></label>
   <label className="vanguard-check"><input type="checkbox" checked={s.retainer} onChange={e=>upd('retainer',e.target.checked)}/> Doorlopende afspraak: 10% korting</label>
  </fieldset></div>
  {out?<div className="casegrid" aria-live="polite">{[['Dagtarief',euro(out.dayRate)],['Richtprijs excl. btw',euro(out.estimate)],['Indicatieve bandbreedte',euro(out.low)+' tot '+euro(out.high)]].map(([l,v])=><div key={l}><small>{l}</small><strong>{v}</strong></div>)}</div>:<p className="flag" role="alert">Vul geldige bedragen, werkdagen en percentages in.</p>}
  {out&&<details><summary>Bekijk de prijsopbouw</summary><p>Inzet {euro(out.gross)}, min bundelkorting {euro(out.bundle)}, plus toeslag {euro(out.fee)}, min korting doorlopende afspraak {euro(out.retainerDiscount)}.</p></details>}
  <p className="flag">Indicatieve begroting, geen offerte. Dit formulier slaat geen klantinformatie op.</p>
  <div className="actions"><button type="button" onClick={()=>S(defaults)}>Herstel voorbeeld</button></div>
 </section>;
}
