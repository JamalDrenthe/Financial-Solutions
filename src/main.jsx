import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Vastgoed from './Vastgoed.jsx';
import Zzp from './Zzp.jsx';
import {match,cents,fixtures,version} from './matching.mjs';
import {rules,freelancer} from './finance.mjs';
import Automations from './Automations.jsx';
import Vanguard from './Vanguard.jsx';
import SpeechPricing from './SpeechPricing.jsx';
const euro=(n)=>n===null?'Niet geldig':new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(n/100);
const tabs=['Overzicht','Factuurcontrole','Time Gap Cashflow','ZZP Netto','Vastgoed Vliegwiel','Rekenmodules','Automatiseringen'];
const moduleDefs={
 speech:{name:'SpeechOS-prijsberekening',desc:'Bereken het vaste pakketbedrag en vergelijk je gebruik met de tegoeden.',fields:[]},
 vanguard:{name:'Vanguard-prijscalculator',desc:'Bereken een indicatieve auditprijs met controleerbare commerciële aannames.',fields:[]},
 let:{name:'Vakantieverhuur',project:'WoningVry & Spontiva',desc:'WoningVry & Spontiva: vergelijk omzet, platformkosten, schoonmaak en vaste kosten bij minder verhuurnachten.',fields:[['nights','Verhuurde nachten per maand',18],['fewer','Nachten minder in scenario',4],['price','Prijs per nacht excl. btw (€)',105],['fee','Platformkosten (%)',15],['clean','Schoonmaakkosten per geboekte nacht (€)',8],['fixed','Vaste maandkosten (€)',700]]},
 pay:{name:'Uren & salescommissie',project:'VVC & Vanguard',desc:'VVC & Vanguard: maak inzichtelijk wat extra uren of deals bruto opleveren.',fields:[['hours','Betaalde uren per maand',160],['rate','Bruto uurloon (€)',20],['deals','Deals per maand',6],['bonus','Bruto bonus per deal (€)',50],['threshold','Voorbeelddrempel voor melding (€)',3400]]}
};
const money=x=>x===null?'Geen break-even':euro(Math.round(x*100));
function Toolkit(){const [type,K]=useState('speech');const [vals,V]=useState({});const m=moduleDefs[type];const num=Object.fromEntries(m.fields.map(([k,l,d])=>[k, Number(vals[k]??d)]));const invalid=m.fields.some(([k])=>vals[k]===''||!Number.isFinite(num[k])||num[k]<0)||(type==='let'&&(num.nights>31||num.fewer>num.nights||num.fee>100));
let out=[]; if(!invalid){
 if(type==='let'){const net=n=>n*(num.price*(1-num.fee/100)-num.clean)-num.fixed;out=[['Basis · operationeel resultaat',money(net(num.nights))],['Met minder nachten',money(net(num.nights-num.fewer))],['Effect van minder nachten',money(net(num.nights-num.fewer)-net(num.nights))]];}
 if(type==='pay'){const gross=num.hours*num.rate+num.deals*num.bonus;out=[['Bruto uurloon totaal',money(num.hours*num.rate)],['Commissie',money(num.deals*num.bonus)],['Totaal bruto',money(gross)],['Drempelmelding',gross>=num.threshold?'Zou een conceptmelding klaarzetten':'Nog geen melding']];}
}
return <div className="surface explain"><p className="eyebrow">MODULEBIBLIOTHEEK / SCENARIO’S</p><h2>Dezelfde bouwstenen, steeds een ander proces.</h2><nav className="nav" aria-label="Kies rekenmodule">{Object.entries(moduleDefs).map(([k,a])=><button key={k} aria-pressed={k===type} onClick={()=>{K(k);V({});}}><span>{a.name}</span>{a.project&&<small className="calculator-project">{a.project}</small>}</button>)}</nav>{type==='speech'?<SpeechPricing/>:type==='vanguard'?<Vanguard/>:<><p>{m.desc}</p><div className="inputs"><fieldset><legend>{m.name}</legend>{m.fields.map(([k,l,d])=><label key={k}>{l}<input type="number" step="any" min="0" value={vals[k]??d} onChange={e=>V({...vals,[k]:e.target.value})}/></label>)}</fieldset></div>{invalid?<p role="alert">Controleer de invoer. Vul geldige, niet-negatieve waarden en toegestane percentages in.</p>:<div className="casegrid" aria-live="polite">{out.map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>}
 <p>{type==='let'?'Exclusief btw, toeristenbelasting, inkomstenbelasting en financiering; geen uitspraak over verhuurregels of toegestane nachten. Schoonmaak is hier vereenvoudigd tot een kost per nacht.':'Rekenvoorbeeld, geen loonstrook. Er wordt geen e-mail verzonden of ingepland.'}</p></>}<details className="source-list"><summary>Bestaande rekenmodules in mijn portfolio</summary><ul>
<li><a className="case-link" href="https://tgc.jamaldrenthe.com/">Time Gap Cashflow</a> · kasstroomscenario’s, tijdlijn en werkkapitaal.</li>
<li><a className="case-link" href="https://github.com/JamalDrenthe/djobba-works/blob/main/src/pages/professionals/factoring.tsx">DJOBBA</a> · factoringkosten en netto-uitbetaling.</li>
<li><a className="case-link" href="https://github.com/JamalDrenthe/spontiva/blob/master/components/Simulation.tsx">Spontiva</a> · indicatief voorbeeld van overbruggingskosten.</li>
<li><a className="case-link" href="https://github.com/JamalDrenthe/CRMos/blob/main/src/pages/sales/QuotesPage.tsx">CRMos</a> · aantallen, regelprijzen en offertetotalen.</li>
<li><a className="case-link" href="https://github.com/JamalDrenthe/verdienende-vrienden-club-pitchtool/blob/master/App.tsx">VVC</a> · uren, sales en referral-scenario’s.</li>
</ul><p>Dit zijn bronverwijzingen, geen gekoppelde productiesystemen. De ZZP- en vastgoedmodule komen uit Gemini Canvas; Airbnb is hier als nieuw scenario gebouwd.</p></details></div>;}

function Flow(){
const [day,D]=useState(7);
const base=[{day:5,delta:-8000},{day:18,delta:-10000},{day:26,delta:24000}];
const sim=(day)=>{let b=12000;return Array.from({length:31},(_,i)=>{if(i===day)b+=9000;for(const x of base)if(i===x.day)b+=x.delta;return b;});};
const a=sim(24), b=sim(day), min=x=>Math.min(...x), f=x=>euro(x*100);
return <div className="surface explain"><p className="eyebrow">02 / LIQUIDITEIT & SCENARIO’S</p><h2>Time Gap Cashflow</h2><p>Een bedrijf kan op papier genoeg geld ontvangen en toch tussendoor krap zitten. Breng ontvangsten, betalingen en hun timing in kaart. Test vervolgens welke verandering de kasdruk vermindert zonder te doen alsof er extra omzet ontstaat.</p><p><strong>Voorbeeld:</strong> €12.000 beginstand. Uitgaven van €8.000 op dag 5 en €10.000 op dag 18. Ontvangsten van €9.000 op dag 24 en €24.000 op dag 26. Verplaats alleen de eerste ontvangst.</p><label className="day">Ontvang €9.000 op dag <strong>{day}</strong><input type="range" min="1" max="30" value={day} onChange={e=>D(Number(e.target.value))}/></label>
<div className="casegrid"><div><small>Laagste stand · oorspronkelijk</small><strong>{f(min(a))}</strong></div><div><small>Laagste stand · scenario</small><strong>{f(min(b))}</strong></div><div><small>Eindstand · beide scenario’s</small><strong>{f(b[30])}</strong></div></div>
<p className="flag" role="status">{min(b)<0?'Het scenario heeft nog een tijdelijk tekort.':'In dit scenario is er geen tijdelijk tekort.'} De eindstand blijft gelijk: alleen de timing verandert.</p><p>In een bedrijf koppel je hier echte vervaldatums, betaalafspraken en prognoses aan. Dit voorbeeld gebruikt fictieve data, zonder voorstellen automatisch uit te voeren.</p><a className="case-link" href="https://tgc.jamaldrenthe.com/" target="_blank" rel="noopener noreferrer">Open de oorspronkelijke Time Gap Cashflow-site ↗</a></div>;
}
function Contractor(){
 const [rate,A]=useState('20'),[hours,H]=useState('1000'),[cost,C]=useState('1500'),[reserve,R]=useState('25'),[vat,B]=useState('21'),[mode,M]=useState('inclusive'),[year,Y]=useState('2026');
 const values=[rate,hours,cost,reserve], calc=values.some(x=>x==='')?null:freelancer({rate:+rate,hours:+hours,annualCosts:+cost,reserve:+reserve,vat:+vat,mode,year:+year});
 const labels=[['Gefactureerd uurtarief (€)',rate,A],['Factureerbare uren per jaar',hours,H],['Zakelijke kosten per jaar (€)',cost,C],['Zelfgekozen belastingreserve (%)',reserve,R]];
 return <div className="surface"><div className="explain"><p className="eyebrow">01 / VAN UURTARIEF NAAR BESTEEDBAAR BEDRAG</p><h2>Wat betekent €20 per uur echt?</h2><p>Een aangeboden tarief is niet hetzelfde als wat je kunt uitgeven. Splits de btw, zakelijke kosten en je eigen reservering. Dit scenario berekent geen definitieve inkomstenbelasting of aanslag.</p>
 <div className="inputs"><fieldset><legend>Jouw werk en kosten</legend>{labels.map(([l,v,set])=><label key={l}>{l}<input type="number" min="0" step="any" value={v} onChange={e=>set(e.target.value)}/></label>)}</fieldset>
 <fieldset><legend>Toegepaste regels</legend><label>Regeljaar<select value={year} onChange={e=>Y(e.target.value)}><option>2026</option><option>2027</option></select></label><label>Hoe factureer je?<select value={mode} onChange={e=>M(e.target.value)}><option value="inclusive">Inclusief btw</option><option value="exclusive">Exclusief btw</option><option value="kor">Ik neem al deel aan de KOR</option><option value="exempt">Deze prestatie is vrijgesteld</option></select></label><label>Gekozen btw-tarief<select disabled={['kor','exempt'].includes(mode)} value={vat} onChange={e=>B(e.target.value)}>{rules.choices.map(x=><option key={x} value={x}>{x}%</option>)}</select></label></fieldset></div>
 {!calc?<p className="flag" role="alert">{year!=='2026'?'Voor dit jaar is geen gecontroleerde regelset gepubliceerd. Er wordt geen bedrag berekend.':'Controleer of uren, bedragen en percentage geldig zijn.'}</p>:calc.korEdge?<p className="flag" role="alert">Dit scenario overschrijdt de Nederlandse KOR-omzetgrens al met deze berekende omzet. Er wordt geen besteedbaar bedrag getoond; controleer de totale relevante omzet en je situatie.</p>:<div className="casegrid" aria-live="polite">{[['Omzet excl. btw',calc.turnover],['Uitgaande btw vóór voorbelasting',calc.vatAmount],['Kosten afgetrokken · vóór reservering',calc.operating],['Jouw gekozen reserve',calc.reserved],['Over per jaar na kosten en reserve',calc.usable],['Over per factureerbaar uur',calc.hourly]].map(([l,x])=><div key={l}><small>{l}</small><strong>{euro(x)}</strong></div>)}</div>}
 <p>KOR gaat over relevante omzet, niet winst. Dit scherm bepaalt niet of je mag deelnemen. Kosten vul je in zoals ze daadwerkelijk op jou drukken; voorbelasting, aftrekposten, heffingskortingen en ander inkomen zijn niet doorgerekend. Bij een hoger inkomen kan je gemiddelde belastingdruk stijgen; extra werk maakt je totale inkomen niet automatisch lager.</p>
 <p className="flag"><strong>Regelset {rules.version}</strong> · bronnen geraadpleegd op {rules.checked}. Een bronmonitor kan veranderingen signaleren; pas na beoordeling en tests krijgt de calculator een nieuwe versie. Geen automatische live wijziging in deze preview.</p>
 <p><a className="case-link" href={rules.vat}>Btw-tarieven</a> · <a className="case-link" href={rules.kor}>KOR-voorwaarden</a> · <a className="case-link" href={rules.box}>Inkomstenbelasting box 1</a></p>
 </div><details className="legacy-disclosure"><summary>Open het originele Gemini-rekenmodel</summary><p className="flag">Historisch rekenmodel. Niet gebruiken voor een actuele aangifte.</p><Zzp/></details></div>;
}
function App(){
 const [tab,S]=useState(()=>location.hash==='#automatiseringen'?6:0),[rules,T]=useState('0,05'),[rows,R]=useState(fixtures),[run,Q]=useState(null);
 const tol=cents(rules), changed=run&&(run.tol!==rules||run.input!==rows);
 const sample=() => {R(fixtures);T('0,05');Q(null);};
 const edit=(i,k,v)=>R(rows.map((a,j)=>j===i?{...a,[k]:v}:a));
 const execute=()=>Q({at:new Date().toISOString(),tol:rules,input:rows,output:match(rows,tol),version});
 const download=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({demo:true,at:run.at,rule:version,toleranceCents:cents(run.tol),decisions:run.output},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='factuurcontrole-controlelog.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const [menuOpen,setMenuOpen]=useState(false), menuWrap=useRef(null), menuTrigger=useRef(null), body=useRef(null);
 useEffect(()=>{
  if(!menuOpen)return;
  const close=(e)=>{if(!menuWrap.current?.contains(e.target))setMenuOpen(false);};
  const escape=(e)=>{if(e.key==='Escape'){setMenuOpen(false);menuTrigger.current?.focus();}};
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape);
  return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape);};
 },[menuOpen]);
 useEffect(()=>{const onHash=()=>S(location.hash==='#automatiseringen'?6:0);window.addEventListener('hashchange',onHash);return ()=>window.removeEventListener('hashchange',onHash);},[]);
 const navigate=(i)=>{if(i===6&&location.hash!=='#automatiseringen')history.pushState(null,'','#automatiseringen');else if(i!==6&&location.hash==='#automatiseringen')history.pushState(null,'',location.pathname+location.search);S(i);setMenuOpen(false);requestAnimationFrame(()=>body.current?.focus());};
 return <><header className="top"><img className="jd-brand-logo" src="jdlogo-dark-transparent.png" alt="Jamal Drenthe" width="256" height="162"/><div><strong>Financial Solutions</strong><small>PORTFOLIO / JAMAL DRENTHE</small></div><span className="badge">DEMO · GEEN PRODUCTIEDATA</span>
 <div className="menu-wrap" ref={menuWrap}><button ref={menuTrigger} className="menu-trigger" type="button" aria-expanded={menuOpen} aria-controls="hoofdnavigatie" onClick={()=>setMenuOpen(!menuOpen)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" width="22" height="22">{menuOpen?<path d="M6 6l12 12M18 6L6 18"/>:<path d="M4 6h16M4 12h16M4 18h16"/>}</svg><span>Menu</span></button>
 <nav id="hoofdnavigatie" aria-label="Modules" className="module-menu" hidden={!menuOpen}>{tabs.map((x,i)=><button type="button" key={x} aria-current={tab===i?'page':undefined} onClick={()=>navigate(i)}>{x}</button>)}</nav></div></header>
 <a href="#module-inhoud" className="skip-link">Ga naar de inhoud</a><main><section className="hero"><p className="eyebrow">Portfoliocase</p><h1>{tab===6?'Automatiseringen':'Financial Solutions'}</h1><p>{tab===6?'Van contracten ophalen tot offertes doorrekenen. Bekijk wat ik al heb gebouwd en probeer hoe een financiële workflow reageert op een afwijking.':'Ik vertaal financiële vragen naar berekeningen die je kunt controleren en processen die je kunt automatiseren. Van bepalen wat je overhoudt aan een uurtarief tot kasstromen plannen en factuurafwijkingen automatisch signaleren.'}</p></section>

 <div id="module-inhoud" className="module-content" tabIndex={-1} ref={body}>
 {tab===0&&<div className="surface explain"><p className="eyebrow">VAN FINANCIEEL PROBLEEM NAAR WERKENDE OPLOSSING</p><h2>Van financiële vraag naar werkende oplossing.</h2><div className="casegrid"><button onClick={()=>S(3)}><small>01 / ZZP NETTO</small><strong>Wat kun je besteden?</strong><span>Van zichtbaar uurtarief naar btw, kosten en reservering.</span></button><button onClick={()=>S(2)}><small>02 / WERKKAPITAAL</small><strong>Time Gap Cashflow</strong><span>Ontdek wat timing doet met liquiditeit, bij gelijke omzet.</span></button><button onClick={()=>S(1)}><small>03 / FINANCE OPERATIONS</small><strong>Factuurcontrole</strong><span>Vind afwijkingen vóór betaling en zet ze klaar voor beoordeling.</span></button></div><h3>Hoe ik dit zou aanpakken in een Financial Service Center</h3><p>Eerst breng ik processtappen, brondata en uitzonderingen in kaart. Dan kies ik samen met finance welke controles de meeste handmatige tijd kosten of de grootste risico’s wegnemen. Ik bouw de regels uitlegbaar, laat medewerkers uitzonderingen beoordelen en vergelijk de behandeltijd en foutpercentages vóór en na een pilot.</p><p><strong>Waar AI past:</strong> bijvoorbeeld om gegevens uit een factuur voor te stellen. Bedragen en drempels laat ik door vaste regels controleren; financiële beslissingen blijven bij de verantwoordelijke. Er is geen live AI- of ERP-koppeling in deze demo.</p><div className="actions"><button className="primary" onClick={()=>navigate(6)}>Probeer de automatiseringen</button></div></div>}
 {tab===1&&<div className="surface"><div className="module"><div><p className="eyebrow">01 / CONTROLE VOOR BETALING</p><h2>Factuur vs. inkooporder</h2><p>Bedragen exclusief btw. De controle markeert afwijkingen, maar boekt of betaalt niets.</p></div><button onClick={sample}>Herstel voorbeelddata</button></div>
 <label className="tolerance">Toegestaan verschil per regel (€)<input inputMode="decimal" value={rules} onChange={e=>T(e.target.value)}/></label>
 <div className="inputs">{rows.map((row,i)=><fieldset key={i}><legend>Regel {i+1}</legend>{Object.entries({id:'Factuurnummer',order:'Inkooporder',vendor:'Leverancier',expected:'Orderbedrag (€)',invoice:'Factuurbedrag (€)'}).map(([k,l])=><label key={k}>{l}<input value={row[k]} onChange={e=>edit(i,k,e.target.value)} inputMode={['expected','invoice'].includes(k)?'decimal':'text'}/></label>)}</fieldset>)}</div>
 <div className="actions"><button onClick={()=>R([...rows,{id:'',order:'',vendor:'',expected:'',invoice:''}])}>Regel toevoegen</button><button className="primary" disabled={tol===null} onClick={execute}>Draai controle</button></div>{tol===null&&<p role="alert">Vul een positief bedrag in euro’s in, met hoogstens twee decimalen.</p>}
 {changed&&<p role="status">Invoer gewijzigd. Draai de controle opnieuw voor actuele resultaten.</p>}
 {run&&!changed&&<section aria-live="polite" className="results"><div className="module"><div><p className="eyebrow">{version}</p><h3>{run.output.filter(x=>x.state==='Match').length} matches · {run.output.filter(x=>x.state!=='Match').length} te beoordelen</h3></div><button onClick={download}>Download controlelog</button></div><ol>{run.output.map((x,i)=><li key={i}><strong>{x.id||'Zonder nummer'} · {x.state}</strong><span>Verschil {euro(x.delta)}{x.reasons.length?' · '+x.reasons.join(' · '):''}</span></li>)}</ol></section>}</div>}
 {tab===2&&<Flow/>}
 {tab===3&&<Contractor/>}
 {tab===6&&<Automations/>}
 {tab===5&&<Toolkit/>}
 {tab===4&&<div className="surface"><div className="module"><div><p className="eyebrow">05 / KAPITAALSCENARIO</p><h2>Vastgoed Vliegwiel</h2><p>Bestaande Gemini-module. Vergelijk bij een andere startpositie hoeveel stappen het scenario doorrekent. Geen rendementsbelofte.</p></div></div><Vastgoed/></div>}
 </div></main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
