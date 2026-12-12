import React, { useState } from 'react';
import { ArrowRight, ExternalLink, RotateCcw } from 'lucide-react';
import { evaluateWorkflow, triggers } from './workflows.mjs';

const euro = (n) =>
  new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n / 100);

const cases = [
  {
    name: 'SpeechOS · Van factuurbetaling naar gebruikstegoed',
    type: 'Betaalstatus & tegoedbewaking',
    status: 'Live prijspagina · externe betaalafhandeling; automatische e-mail en bijkopen niet live bevestigd',
    data: 'Goedgekeurde aanvraag, handmatig vastgelegde betaling en geldigheidsdatum in Firebase; generatie- en transcriptieverbruik in Cloudflare D1.',
    auto: 'De server opent betaald gebruik pas na de betalingsregistratie, houdt de twee tegoeden apart bij en meldt bij een geblokkeerde aanvraag dat er niet genoeg tegoed meer is. Die handeling blijft geblokkeerd zolang er geen geldig tegoed beschikbaar is.',
    result: 'Geen nieuwe genereer- of transcribeerkosten buiten het beschikbare tegoed. Inloggen blijft mogelijk. De betaalafhandeling is extern; automatische e-mail en tussentijds tegoed bijkopen zijn niet als live functies bevestigd.',
    url: 'https://speech.jamaldrenthe.com/prijzen/',
  },
  {
    name: 'DJOBBA · Van contractdata naar factoringaanvraag',
    type: 'Data ophalen & aanvraag',
    status: 'Code aanwezig · aanvraag blijft in afwachting, geen automatische uitbetaling',
    data: 'Actieve kortlopende contracten en eerdere aanvragen uit Supabase, gefilterd op de ingelogde professional.',
    auto: 'De app rekent kosten en verwachte netto-uitbetaling uit. Na een bewuste aanvraag slaat de app bedragen en status op.',
    result: 'De professional ziet het nettobedrag vooraf. De aanvraag komt op in afwachting; het scherm betaalt niet automatisch uit.',
    url: 'https://github.com/JamalDrenthe/djobba-works/blob/main/src/pages/professionals/factoring.tsx',
  },
  {
    name: 'CRMos · Van verkoopregels naar offerte',
    type: 'Berekenen & vastleggen',
    status: 'Code aanwezig · offerte wordt concept, geen automatische verzending',
    data: 'Gekozen bedrijf en deal, aantallen en regelprijzen uit het offerteformulier en bestaande CRM-gegevens.',
    auto: 'De app berekent regelbedragen, subtotaal, btw volgens de instelling van deze module en het offertotaal; na opslaan wordt de offerte een concept.',
    result: 'Sales ziet het actuele totaal terwijl de offerte wordt opgebouwd, zonder aparte berekening of automatische verzending.',
    url: 'https://github.com/JamalDrenthe/CRMos/blob/main/src/pages/sales/QuotesPage.tsx',
  },
  {
    name: 'CRMos · Kosten blokkeren vóór het bellen',
    type: 'Kostenraming & budgetbewaking',
    status: 'Pre-call budgetraming in code · geen bewijs van live facturatie',
    data: 'Bestemming, tariefversie, maximale gespreksduur en het nog beschikbare organisatiebudget.',
    auto: 'De kostenmodule raamt het maximale bedrag en reserveert het vóór een gesprek. Als het tarief niet kan worden bepaald of het budget niet toereikend is, wordt het gesprek niet vrijgegeven.',
    result: 'Zo voorkom je dat gelijktijdige gesprekken samen meer budget toezeggen dan beschikbaar is. De reservering is een raming; de uiteindelijke providerkosten worden apart afgestemd. Code aanwezig, geen live facturatie geclaimd.',
    url: 'https://github.com/JamalDrenthe/CRMos/blob/main/docs/telephony/TELEPHONY_COST_PROTECTION.md',
  },
  {
    name: 'Time Gap Cashflow · Van aannames naar scenario',
    type: 'Scenarioanalyse',
    status: 'Live model · fictieve invoer, geen automatische bankimport aangetoond',
    data: 'Bedragen, opbrengst- en looptijdaannames die je zelf invoert in het model.',
    auto: 'Als de invoer wijzigt, rekent het dashboard de tijdlijn, kosten en break-even opnieuw uit.',
    result: 'Je ziet welke aannames het verschil maken en kunt scenario’s bespreken vóór je beslist. In dit voorbeeld is geen automatische bankimport aangetoond.',
    url: 'https://tgc.jamaldrenthe.com/',
  },
  {
    name: 'Spontiva · Kosten van overbrugging doorrekenen',
    type: 'Indicatieve berekening',
    status: 'Code aanwezig · indicatieve raming, geen offerte of automatische beslissing',
    data: 'Bedrag en aantal dagen die de bezoeker instelt.',
    auto: 'Een vaste formule berekent de indicatieve kosten opnieuw bij iedere wijziging.',
    result: 'Je kunt looptijden vergelijken voordat je een gesprek begint. De berekening is geen offerte of automatische beslissing.',
    url: 'https://github.com/JamalDrenthe/spontiva/blob/master/components/Simulation.tsx',
  },
  {
    name: 'VVC · Van uren en resultaten naar verdienmodel',
    type: 'Gedeelde invoer & scenario’s',
    status: 'Code aanwezig · scenariovergelijking zonder inkomensgarantie',
    data: 'Gebruikersinvoer voor uren, plaatsingen en referrals.',
    auto: 'Gedeelde invoer voedt de basis-, bonus- en passieve scenario’s zonder dat dezelfde gegevens per onderdeel opnieuw hoeven te worden ingevoerd.',
    result: 'Verschillende verdienopties worden beter vergelijkbaar. Het gaat om scenario’s, niet om gegarandeerde inkomsten.',
    url: 'https://github.com/JamalDrenthe/verdienende-vrienden-club-pitchtool/blob/master/App.tsx',
  },
];

function BuiltCases() {
  return (
    <section
      className="bg-[#111114] border border-[#24242B] rounded-lg p-5 sm:p-8 space-y-7"
      aria-labelledby="gebouwde-cases-titel"
    >
      <div className="pb-6 border-b border-[#24242B]">
        <p className="text-xs font-mono text-[#60A5FA]">01 · Gebouwde use cases</p>
        <h2
          id="gebouwde-cases-titel"
          className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]"
        >
          Wat ik al heb gebouwd
        </h2>
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] max-w-[68ch]">
          Zeven voorbeelden van financiële processen. Per case leesbaar gestructureerd van brondata naar automatisering en controleerbare uitkomst, inclusief waarneembare status.
        </p>
      </div>

      <div className="space-y-4">
        {cases.map((item, idx) => (
          <article
            key={item.name}
            className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5 sm:p-6 transition-colors hover:border-[#34343E]"
          >
            {/* Header row: index, category, title, observable status */}
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3 pb-4 border-b border-[#24242B]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#A1A1AA]">
                  <span className="text-[#60A5FA]">0{idx + 1}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.type}</span>
                </div>
                <h3 className="mt-1.5 text-lg sm:text-xl font-semibold tracking-[-0.015em] text-[#FAFAFA]">
                  {item.name}
                </h3>
                <p className="mt-1.5 text-xs font-mono text-[#A1A1AA] leading-relaxed">
                  {item.status}
                </p>
              </div>
              <a
                className="fs-link inline-flex items-center gap-1.5 min-h-[44px] text-sm shrink-0"
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Bekijk de bron</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>

            {/* Scannable 3-step evidence flow: Data -> Automatisering -> Uitkomst */}
            <dl className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <div className="min-w-0">
                <dt className="text-xs font-mono font-medium text-[#60A5FA] mb-1.5">
                  Data
                </dt>
                <dd className="text-sm leading-relaxed text-[#D4D4D8] m-0">{item.data}</dd>
              </div>
              <div className="min-w-0 md:border-l md:border-[#24242B] md:pl-5">
                <dt className="text-xs font-mono font-medium text-[#60A5FA] mb-1.5 flex items-center gap-1.5">
                  <ArrowRight size={12} aria-hidden="true" className="hidden md:inline shrink-0 text-[#52525B]" />
                  <span>Automatisering</span>
                </dt>
                <dd className="text-sm leading-relaxed text-[#D4D4D8] m-0">{item.auto}</dd>
              </div>
              <div className="min-w-0 md:border-l md:border-[#24242B] md:pl-5">
                <dt className="text-xs font-mono font-medium text-[#60A5FA] mb-1.5 flex items-center gap-1.5">
                  <ArrowRight size={12} aria-hidden="true" className="hidden md:inline shrink-0 text-[#52525B]" />
                  <span>Uitkomst</span>
                </dt>
                <dd className="text-sm leading-relaxed text-[#A1A1AA] m-0">{item.result}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

function PromptDjDesign() {
  return (
    <section
      className="bg-[#111114] border border-[#24242B] rounded-lg p-5 sm:p-8 space-y-7"
      aria-labelledby="promptdj-titel"
    >
      <div className="pb-6 border-b border-[#24242B]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono">
          <span className="text-[#FBBF24]">02 · Concept / lokaal getest</span>
          <span aria-hidden="true" className="text-[#52525B]">·</span>
          <span className="text-[#A1A1AA]">Betaalflow niet live geverifieerd</span>
        </div>
        <h2
          id="promptdj-titel"
          className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]"
        >
          PromptDJ · van KvK-aanvraag naar muziekcredits
        </h2>
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] max-w-[68ch]">
          Alleen voor zakelijk geregistreerde DJ’s. De studio biedt geen online checkout. De aanvraag wordt gecontroleerd en de factuur wordt buiten PromptDJ verstuurd en betaald.
        </p>
      </div>

      {/* 4 Process Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            title: '1. Aanvragen en KvK controleren',
            body: 'De DJ geeft het KvK-nummer en de benodigde bedrijfsgegevens op. Een beheerder controleert de inschrijving en dat de aanvrager zakelijk als DJ werkt.',
          },
          {
            title: '2. Factuur en credits',
            body: 'Na goedkeuring ontvangt de DJ de factuur buiten de site. Zodra de beheerder de ontvangen betaling registreert, worden de bijbehorende credits één keer aan het account toegevoegd.',
          },
          {
            title: '3. Verbruik en stop',
            body: 'Alleen actieve generatietijd telt mee. Pauze en stilstand kosten geen tegoed. Is het tegoed op, dan stopt verdere generatie met een melding. Het account en de setlists blijven toegankelijk.',
          },
          {
            title: '4. Extra credits aanvragen',
            body: 'De DJ vraagt extra credits aan. Ook hiervoor loopt de facturatie buiten de site. Na bevestiging van die betaling wordt het tegoed aangevuld.',
          },
        ].map((step) => (
          <article
            key={step.title}
            className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5"
          >
            <h3 className="text-base font-semibold text-[#FAFAFA]">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{step.body}</p>
          </article>
        ))}
      </div>

      {/* Built financial controls */}
      <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-semibold text-[#FAFAFA]">
          De financiële controles die al zijn gebouwd
        </h3>
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          <div>
            <dt className="text-sm font-semibold text-[#FAFAFA]">Onbevestigde betaling</dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#A1A1AA] m-0">
              De factuur blijft open. Er worden geen credits toegevoegd.
            </dd>
          </div>
          <div className="md:border-l md:border-[#24242B] md:pl-5">
            <dt className="text-sm font-semibold text-[#FAFAFA]">Betaling opnieuw geregistreerd</dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#A1A1AA] m-0">
              Dezelfde betalingsreferentie levert niet twee keer tegoed op.
            </dd>
          </div>
          <div className="md:border-l md:border-[#24242B] md:pl-5">
            <dt className="text-sm font-semibold text-[#FAFAFA]">Meer verbruik dan saldo</dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#A1A1AA] m-0">
              De creditadministratie weigert de afschrijving. Het saldo blijft op nul of hoger.
            </dd>
          </div>
        </dl>
        <p className="pt-3 border-t border-[#24242B] text-sm text-[#D4D4D8]">
          Deze controles zijn lokaal getest. Dat is iets anders dan een werkende betaal- en muziekketen op productie.
        </p>
      </div>

      <p className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FDE68A]">
        Status: concept en lokaal geteste bouwblokken, nog niet live als complete flow. Geen online checkout of betaalde toegang in deze demo.
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <a
          className="fs-link inline-flex items-center gap-1.5 min-h-[44px]"
          href="https://github.com/JamalDrenthe/musicdjtool/pull/20"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Bekijk de technische onderbouwing</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
        <a
          className="fs-link inline-flex items-center gap-1.5 min-h-[44px]"
          href="https://promptdj.club/studio"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Bekijk de bestaande PromptDJ-studio</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export default function Automations() {
  const [kind, setKind] = useState('invoice');
  const [values, setValues] = useState(null);
  const [result, setResult] = useState(undefined);

  const spec = triggers[kind];
  const valuesNow = values ?? { raw: spec.value, limit: spec.limit };

  function choose(k) {
    setKind(k);
    setValues(null);
    setResult(undefined);
  }

  function change(key, val) {
    setValues({ ...valuesNow, [key]: val });
    setResult(undefined);
  }

  return (
    <div className="space-y-12">
      <BuiltCases />
      <PromptDjDesign />

      {/* Clearly separated interactive workflow demo */}
      <section
        className="bg-[#111114] border border-[#2E3A59] rounded-lg p-5 sm:p-8 space-y-7"
        aria-labelledby="workflowdemo-titel"
      >
        <div className="pb-6 border-b border-[#24242B]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono">
            <span className="text-[#60A5FA]">03 · Interactieve demo</span>
            <span aria-hidden="true" className="text-[#52525B]">·</span>
            <span className="text-[#A1A1AA]">Los van bovenstaande use cases · draait lokaal in browser</span>
          </div>
          <h2
            id="workflowdemo-titel"
            className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]"
          >
            Van signaal naar actie
          </h2>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] max-w-[68ch]">
            Kies een scenario, pas de grenswaarde aan en bekijk welke actie klaargezet zou worden. De berekening bepaalt óf er iets moet gebeuren; de medewerker beslist wat er daarna gebeurt.
          </p>
        </div>

        {/* Scenario switcher */}
        <nav
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          aria-label="Automatiseringsscenario’s"
        >
          {Object.entries(triggers).map(([k, item]) => {
            const active = kind === k;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={active}
                onClick={() => choose(k)}
                className={`min-h-[44px] px-4 py-3 rounded-lg border text-left text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                    : 'bg-[#0E0E12] border-[#24242B] text-[#D4D4D8] hover:border-[#3F3F46] hover:text-white'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Rule flow strip */}
        <ol
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
          aria-label="Stappen in de workflow"
        >
          <li className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4">
            <small className="block text-xs font-mono text-[#60A5FA] mb-1">01 · Invoer</small>
            <strong className="block text-sm font-semibold text-[#FAFAFA] leading-snug">
              {spec.label}
            </strong>
          </li>
          <li className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4">
            <small className="block text-xs font-mono text-[#60A5FA] mb-1">02 · Regel</small>
            <strong className="block text-sm font-semibold text-[#FAFAFA] leading-snug">
              {spec.operator} de grenswaarde
            </strong>
          </li>
          <li className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4">
            <small className="block text-xs font-mono text-[#60A5FA] mb-1">03 · Vervolg</small>
            <strong className="block text-sm font-semibold text-[#FAFAFA] leading-snug">
              {spec.action}
            </strong>
          </li>
        </ol>

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setResult(evaluateWorkflow(kind, valuesNow.raw, valuesNow.limit));
          }}
          noValidate
          className="space-y-5"
        >
          <fieldset className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5 max-w-2xl">
            <legend className="px-1.5 text-xs font-mono text-[#A1A1AA]">Voorbeeldgegevens</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <label className="block text-sm text-[#D4D4D8]">
                {spec.label}
                <input
                  inputMode="decimal"
                  value={valuesNow.raw}
                  onChange={(e) => change('raw', e.target.value)}
                  className="fs-input font-mono tabular mt-1.5"
                />
              </label>
              <label className="block text-sm text-[#D4D4D8]">
                {spec.limitLabel}
                <input
                  inputMode="decimal"
                  value={valuesNow.limit}
                  onChange={(e) => change('limit', e.target.value)}
                  className="fs-input font-mono tabular mt-1.5"
                />
              </label>
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="fs-btn-secondary" onClick={() => choose(kind)}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Herstel voorbeeld</span>
            </button>
            <button type="submit" className="fs-btn-primary">
              <span>Simuleer workflow</span>
            </button>
          </div>
        </form>

        {/* Result */}
        <div aria-live="polite">
          {result === null && (
            <p
              role="alert"
              className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FCA5A5]"
            >
              Ongeldige invoer. Gebruik een bedrag met maximaal twee decimalen en een grens van nul of hoger.
            </p>
          )}
          {result && (
            <div className="bg-[#0E0E12] border border-[#2E3A59] rounded-lg p-5 sm:p-6 space-y-2.5">
              <p className="text-xs font-mono text-[#60A5FA]">Uitkomst · geen live actie</p>
              <h3
                className={`text-xl font-semibold ${
                  result.fired ? 'text-[#FBBF24]' : 'text-[#4ADE80]'
                }`}
              >
                {result.fired ? 'Regel geactiveerd' : 'Geen vervolgactie nodig'}
              </h3>
              <p className="text-sm font-mono tabular text-[#FAFAFA]">
                Getoetst bedrag {euro(result.compared)} · grens {euro(result.limit)}.
              </p>
              {result.fired && (
                <p className="text-sm text-[#D4D4D8]">
                  <strong className="text-[#FAFAFA] font-semibold">{result.action}</strong> voor{' '}
                  {result.recipient}.
                </p>
              )}
              <p className="text-sm text-[#A1A1AA] pt-1">{spec.guard}</p>
            </div>
          )}
        </div>

        <p className="p-4 rounded-lg bg-[#0E0E12] border border-[#24242B] text-sm text-[#A1A1AA]">
          Draait met voorbeelddata in je browser. Geen externe koppeling, boeking of verzonden bericht.
        </p>
      </section>
    </div>
  );
}
