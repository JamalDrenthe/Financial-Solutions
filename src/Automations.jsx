import React,{useState} from 'react';
import {evaluateWorkflow,triggers} from './workflows.mjs';
const euro=n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(n/100);
const cases=[
 {name:'SpeechOS · Van factuurbetaling naar gebruikstegoed',type:'BETAALSTATUS + TEGOEDBEWAKING',data:'Goedgekeurde aanvraag, handmatig vastgelegde betaling en geldigheidsdatum in Firebase; generatie- en transcriptieverbruik in Cloudflare D1.',auto:'De server opent betaald gebruik pas na de betalingsregistratie, houdt de twee tegoeden apart bij en meldt bij een geblokkeerde aanvraag dat er niet genoeg tegoed meer is. Die handeling blijft geblokkeerd zolang er geen geldig tegoed beschikbaar is.',result:'Geen nieuwe genereer- of transcribeerkosten buiten het beschikbare tegoed. Inloggen blijft mogelijk. De betaalafhandeling is extern; automatische e-mail en tussentijds tegoed bijkopen zijn niet als live functies bevestigd.',url:'https://speech.jamaldrenthe.com/prijzen/'},
 {name:'DJOBBA · Van contractdata naar factoringaanvraag',type:'DATA OPHALEN + AANVRAAG',data:'Actieve kortlopende contracten en eerdere aanvragen uit Supabase, gefilterd op de ingelogde professional.',auto:'De app rekent kosten en verwachte netto-uitbetaling uit. Na een bewuste aanvraag slaat de app bedragen en status op.',result:'De professional ziet het nettobedrag vooraf. De aanvraag komt op in afwachting; het scherm betaalt niet automatisch uit.',url:'https://github.com/JamalDrenthe/djobba-works/blob/main/src/pages/professionals/factoring.tsx'},
 {name:'CRMos · Van verkoopregels naar offerte',type:'BEREKENEN + VASTLEGGEN',data:'Gekozen bedrijf en deal, aantallen en regelprijzen uit het offerteformulier en bestaande CRM-gegevens.',auto:'De app berekent regelbedragen, subtotaal, btw volgens de instelling van deze module en het offertotaal; na opslaan wordt de offerte een concept.',result:'Sales ziet het actuele totaal terwijl de offerte wordt opgebouwd, zonder aparte berekening of automatische verzending.',url:'https://github.com/JamalDrenthe/CRMos/blob/main/src/pages/sales/QuotesPage.tsx'},
 {name:'CRMos · Kosten blokkeren vóór het bellen',type:'KOSTENRAMING + BUDGETBEWAKING',data:'Bestemming, tariefversie, maximale gespreksduur en het nog beschikbare organisatiebudget.',auto:'De kostenmodule raamt het maximale bedrag en reserveert het vóór een gesprek. Als het tarief niet kan worden bepaald of het budget niet toereikend is, wordt het gesprek niet vrijgegeven.',result:'Zo voorkom je dat gelijktijdige gesprekken samen meer budget toezeggen dan beschikbaar is. De reservering is een raming; de uiteindelijke providerkosten worden apart afgestemd. Code aanwezig, geen live facturatie geclaimd.',url:'https://github.com/JamalDrenthe/CRMos/blob/main/docs/telephony/TELEPHONY_COST_PROTECTION.md'},
 {name:'Time Gap Cashflow · Van aannames naar scenario',type:'SCENARIOANALYSE',data:'Bedragen, opbrengst- en looptijdaannames die je zelf invoert in het model.',auto:'Als de invoer wijzigt, rekent het dashboard de tijdlijn, kosten en break-even opnieuw uit.',result:'Je ziet welke aannames het verschil maken en kunt scenario’s bespreken vóór je beslist. In dit voorbeeld is geen automatische bankimport aangetoond.',url:'https://tgc.jamaldrenthe.com/'},
 {name:'Spontiva · Kosten van overbrugging doorrekenen',type:'INDICATIEVE BEREKENING',data:'Bedrag en aantal dagen die de bezoeker instelt.',auto:'Een vaste formule berekent de indicatieve kosten opnieuw bij iedere wijziging.',result:'Je kunt looptijden vergelijken voordat je een gesprek begint. De berekening is geen offerte of automatische beslissing.',url:'https://github.com/JamalDrenthe/spontiva/blob/master/components/Simulation.tsx'},
 {name:'VVC · Van uren en resultaten naar verdienmodel',type:'GEDEELDE INVOER + SCENARIO’S',data:'Gebruikersinvoer voor uren, plaatsingen en referrals.',auto:'Gedeelde invoer voedt de basis-, bonus- en passieve scenario’s zonder dat dezelfde gegevens per onderdeel opnieuw hoeven te worden ingevoerd.',result:'Verschillende verdienopties worden beter vergelijkbaar. Het gaat om scenario’s, niet om gegarandeerde inkomsten.',url:'https://github.com/JamalDrenthe/verdienende-vrienden-club-pitchtool/blob/master/App.tsx'}
];
function BuiltCases(){
 return <section className="surface explain automation-cases" aria-label="Gebouwde use cases">
  <p className="eyebrow">GEBOUWDE USE CASES</p><h2>Wat ik al heb gebouwd</h2>
  <p>Zeven voorbeelden van financiële processen. Per case: waar de data vandaan komt, welke stap de software overneemt en wat dat voor de gebruiker verandert.</p>
  <div className="automation-case-grid">{cases.map(x=><article key={x.name} className="automation-case">
   <p className="eyebrow">{x.type}</p><h3>{x.name}</h3>
   <dl><dt>Data</dt><dd>{x.data}</dd><dt>Automatisch</dt><dd>{x.auto}</dd><dt>Resultaat</dt><dd>{x.result}</dd></dl>
   <a className="case-link" href={x.url} target="_blank" rel="noopener noreferrer">Bekijk de bron ↗</a>
  </article>)}</div>
 </section>;
}
function PromptDjDesign(){
 return <section className="surface explain promptdj-design" aria-label="PromptDJ-ontwerp">
  <p className="eyebrow">ONTWERP · BETAALFLOW NIET LIVE GEVERIFIEERD</p>
  <h2>PromptDJ · van KvK-aanvraag naar muziekcredits</h2>
  <p>Alleen voor zakelijk geregistreerde DJ’s. De studio biedt geen online checkout. De aanvraag wordt gecontroleerd en de factuur wordt buiten PromptDJ verstuurd en betaald.</p>
  <div className="automation-case-grid">
   <article className="automation-case"><h3>1. Aanvragen en KvK controleren</h3><p>De DJ geeft het KvK-nummer en de benodigde bedrijfsgegevens op. Een beheerder controleert de inschrijving en dat de aanvrager zakelijk als DJ werkt.</p></article>
   <article className="automation-case"><h3>2. Factuur en credits</h3><p>Na goedkeuring ontvangt de DJ de factuur buiten de site. Zodra de beheerder de ontvangen betaling registreert, worden de bijbehorende credits één keer aan het account toegevoegd.</p></article>
   <article className="automation-case"><h3>3. Verbruik en stop</h3><p>Alleen actieve generatietijd telt mee. Pauze en stilstand kosten geen tegoed. Is het tegoed op, dan stopt verdere generatie met een melding. Het account en de setlists blijven toegankelijk.</p></article>
   <article className="automation-case"><h3>4. Extra credits aanvragen</h3><p>De DJ vraagt extra credits aan. Ook hiervoor loopt de facturatie buiten de site. Na bevestiging van die betaling wordt het tegoed aangevuld.</p></article>
  </div>
  <div className="automation-proof"><h3>De financiële controles die al zijn gebouwd</h3><dl><dt>Onbevestigde betaling</dt><dd>De factuur blijft open. Er worden geen credits toegevoegd.</dd><dt>Betaling opnieuw geregistreerd</dt><dd>Dezelfde betalingsreferentie levert niet twee keer tegoed op.</dd><dt>Meer verbruik dan saldo</dt><dd>De creditadministratie weigert de afschrijving. Het saldo blijft op nul of hoger.</dd></dl><p>Deze controles zijn lokaal getest. Dat is iets anders dan een werkende betaal- en muziekketen op productie.</p></div>
  <div className="actions"><a className="case-link" href="https://github.com/JamalDrenthe/musicdjtool/pull/20" target="_blank" rel="noopener noreferrer">Bekijk de technische onderbouwing ↗</a></div>
  <p className="flag">Status: geteste bouwblokken, nog niet live als complete flow. Geen online checkout of betaalde toegang in deze demo.</p>
  <a className="case-link" href="https://promptdj.club/studio" target="_blank" rel="noopener noreferrer">Bekijk de bestaande PromptDJ-studio ↗</a>
 </section>;
}
export default function Automations(){
 const [kind,K]=useState('invoice'), [values,V]=useState(null), [result,R]=useState(undefined);
 const spec=triggers[kind], valuesNow=values??{raw:spec.value,limit:spec.limit};
 function choose(k){K(k);V(null);R(undefined);}
 function change(key,val){V({...valuesNow,[key]:val});R(undefined);}
 return <><BuiltCases/><PromptDjDesign/><section className="surface explain automation" aria-label="Workflowdemo">
  <p className="eyebrow">INTERACTIEVE DEMO</p><h2>Van signaal naar actie</h2>
  <p>Kies een scenario, pas de grenswaarde aan en bekijk welke actie klaargezet zou worden. De berekening bepaalt óf er iets moet gebeuren; de medewerker beslist wat er daarna gebeurt.</p>
  <nav className="nav automation-picks" aria-label="Automatiseringsscenario’s">{Object.entries(triggers).map(([k,x])=><button type="button" className="workflow-choice" key={k} aria-pressed={kind===k} onClick={()=>choose(k)}>{x.name}</button>)}</nav>
  <ol className="workflow-sequence" aria-label="Stappen in de workflow">
   <li><small>01 · INVOER</small><strong>{spec.label}</strong></li>
   <li><small>02 · REGEL</small><strong>{spec.operator} de grenswaarde</strong></li>
   <li><small>03 · VERVOLG</small><strong>{spec.action}</strong></li>
  </ol>
  <form onSubmit={e=>{e.preventDefault();R(evaluateWorkflow(kind,valuesNow.raw,valuesNow.limit));}} noValidate>
   <div className="inputs"><fieldset><legend>Voorbeeldgegevens</legend><label>{spec.label}<input inputMode="decimal" value={valuesNow.raw} onChange={e=>change('raw',e.target.value)}/></label><label>{spec.limitLabel}<input inputMode="decimal" value={valuesNow.limit} onChange={e=>change('limit',e.target.value)}/></label></fieldset></div>
   <div className="actions"><button type="button" onClick={()=>choose(kind)}>Herstel voorbeeld</button><button type="submit" className="primary">Simuleer workflow</button></div>
  </form>
  <div aria-live="polite">
   {result===null&&<p role="alert" className="flag">Ongeldige invoer. Gebruik een bedrag met maximaal twee decimalen en een grens van nul of hoger.</p>}
   {result&&<div className="results"><p className="eyebrow">UITKOMST · GEEN LIVE ACTIE</p><h3>{result.fired?'Regel geactiveerd':'Geen vervolgactie nodig'}</h3><p>Getoetst bedrag {euro(result.compared)} · grens {euro(result.limit)}.</p>{result.fired&&<p><strong>{result.action}</strong> voor {result.recipient}.</p>}<p>{spec.guard}</p></div>}
  </div>
  <p className="flag">Draait met voorbeelddata in je browser. Geen externe koppeling, boeking of verzonden bericht.</p>
 </section></>;
}
