import React,{useState} from 'react';
import {speechPlan,speechEstimate} from './speech-plan.mjs';
const number=new Intl.NumberFormat('nl-NL',{maximumFractionDigits:2});
const price=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0});
export default function SpeechPricing(){
 const [g,G]=useState('40'),[m,M]=useState('90'),[n,N]=useState('1');
 const out=[g,m,n].some(x=>x==='')?null:speechEstimate(+g,+m,+n);
 return <section aria-label="SpeechOS-prijsberekening">
  <h3>SpeechOS · pakket en tegoed</h3>
  <p>Start kost {price.format(speechPlan.euro)} per maand en omvat {speechPlan.generations} audiogeneraties en {speechPlan.minutes} transcriptieminuten per kalendermaand. Een losse voice-over of dialoog telt als één generatie; een batch telt per item. Maximale opnameduur per transcriptie: {speechPlan.maxClipMinutes} minuten.</p>
  <div className="inputs"><fieldset><legend>Jouw verwachte gebruik</legend>
   <label>Audiogeneraties per maand<input type="number" min="0" step="1" value={g} onChange={e=>G(e.target.value)}/></label>
   <label>Transcriptieminuten per maand<input type="number" min="0" step=".1" value={m} onChange={e=>M(e.target.value)}/></label>
   <label>Aantal maanden in de begroting<input type="number" min="1" max="36" step="1" value={n} onChange={e=>N(e.target.value)}/></label>
  </fieldset></div>
  {out?<div className="casegrid" aria-live="polite">
   <div><small>Gepland vaste pakketbedrag</small><strong>{price.format(out.total)}</strong></div>
   <div><small>{out.generationOver?'Generaties boven het pakket':'Resterende generaties per maand'}</small><strong>{number.format(out.generationOver||out.remainingGenerations)}</strong></div>
   <div><small>{out.minutesOver?'Transcriptieminuten boven het pakket':'Resterende transcriptieminuten per maand'}</small><strong>{number.format(out.minutesOver||out.remainingMinutes)}</strong></div>
  </div>:<p className="flag" role="alert">Gebruik hele generaties, geldige minuten en 1 tot 36 maanden.</p>}
  {out&&(out.generationOver>0||out.minutesOver>0)&&<p className="flag" role="status">Past niet binnen Start. Het vaste pakketbedrag hierboven dekt dit extra gebruik niet; de calculator rekent geen automatische overage of bijbetaling.</p>}
  <p>De twee tegoeden zijn apart. Als het tegoed voor een handeling op is, pauzeert die functie. Je kunt nog inloggen. Er wordt niet automatisch afgeschreven.</p>
  <a className="case-link" href="https://speech.jamaldrenthe.com/prijzen/" target="_blank" rel="noopener noreferrer">Bekijk de SpeechOS-prijspagina ↗</a>
 </section>;
}
