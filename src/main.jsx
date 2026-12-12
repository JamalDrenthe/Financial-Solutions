import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowRight, ChevronDown, Download, ExternalLink, Menu, Plus, RotateCcw, X } from 'lucide-react';
import Vastgoed from './Vastgoed.jsx';
import Zzp from './Zzp.jsx';
import Automations from './Automations.jsx';
import Vanguard from './Vanguard.jsx';
import SpeechPricing from './SpeechPricing.jsx';
import { match, cents, fixtures, version } from './matching.mjs';
import { rules, freelancer } from './finance.mjs';
import { destinations, hashFromIndex, indexFromHash } from './navigation.mjs';

const euro = (n) =>
  n === null
    ? 'Niet geldig'
    : new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n / 100);

const money = (x) => (x === null ? 'Geen break-even' : euro(Math.round(x * 100)));

const moduleDefs = {
  speech: {
    name: 'SpeechOS-prijsberekening',
    desc: 'Bereken het vaste pakketbedrag en vergelijk je gebruik met de tegoeden.',
    fields: [],
  },
  vanguard: {
    name: 'Vanguard-prijscalculator',
    desc: 'Bereken een indicatieve auditprijs met controleerbare commerciële aannames.',
    fields: [],
  },
  let: {
    name: 'Vakantieverhuur',
    project: 'WoningVry & Spontiva',
    desc: 'WoningVry & Spontiva: vergelijk omzet, platformkosten, schoonmaak en vaste kosten bij minder verhuurnachten.',
    fields: [
      ['nights', 'Verhuurde nachten per maand', 18],
      ['fewer', 'Nachten minder in scenario', 4],
      ['price', 'Prijs per nacht excl. btw (€)', 105],
      ['fee', 'Platformkosten (%)', 15],
      ['clean', 'Schoonmaakkosten per geboekte nacht (€)', 8],
      ['fixed', 'Vaste maandkosten (€)', 700],
    ],
  },
  pay: {
    name: 'Uren & salescommissie',
    project: 'VVC & Vanguard',
    desc: 'VVC & Vanguard: maak inzichtelijk wat extra uren of deals bruto opleveren.',
    fields: [
      ['hours', 'Betaalde uren per maand', 160],
      ['rate', 'Bruto uurloon (€)', 20],
      ['deals', 'Deals per maand', 6],
      ['bonus', 'Bruto bonus per deal (€)', 50],
      ['threshold', 'Voorbeelddrempel voor melding (€)', 3400],
    ],
  },
};

function Overview({ onNavigate }) {
  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Editorial Hero */}
      <section className="pt-1 sm:pt-3 pb-8 sm:pb-10 border-b border-[#24242B]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#A1A1AA] mb-5">
          <span className="font-medium text-[#60A5FA]">Portfoliocase</span>
          <span aria-hidden="true" className="text-[#52525B]">·</span>
          <span>Jamal Drenthe</span>
          <span aria-hidden="true" className="text-[#52525B]">·</span>
          <span>Voorbeelddata, geen live koppelingen</span>
        </div>

        <h1 className="text-[clamp(2.125rem,5.4vw,4rem)] font-bold tracking-[-0.035em] leading-[1.06] text-[#FAFAFA] max-w-[18ch]">
          Financial Solutions
        </h1>

        <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#D4D4D8] max-w-[62ch]">
          Ik vertaal financiële vraagstukken naar berekeningen die je kunt controleren en processen die je kunt automatiseren — van factuurafwijkingen vóór betaling en kasstroomtiming tot tarief- en belastingreserveringen.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="fs-btn-primary"
            onClick={() => onNavigate(1)}
          >
            <span>Open Factuurcontrole</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="fs-btn-secondary"
            onClick={() => onNavigate(6)}
          >
            <span>Bekijk automatiseringen</span>
          </button>
        </div>
      </section>

      {/* Flagship Cases: 3 primary cases */}
      <section aria-labelledby="kernprojecten-titel">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-sm font-medium text-[#60A5FA]">Kernprojecten</p>
            <h2
              id="kernprojecten-titel"
              className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]"
            >
              Drie financiële vraagstukken, direct te toetsen
            </h2>
          </div>
          <p className="text-sm text-[#A1A1AA] max-w-[38ch]">
            Elke case scheidt vaste rekenregels van gebruikersinvoer en maakt aannames expliciet.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Flagship 01: Factuurcontrole */}
          <article className="flex flex-col justify-between bg-[#111114] border border-[#2E3A59] rounded-lg p-6 sm:p-7 transition-colors hover:border-[#3B82F6]">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA] font-mono tabular">
                <span className="text-[#60A5FA] font-medium">01 · Finance Operations</span>
                <span className="text-[#60A5FA]">Startpunt</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                Factuurcontrole
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                Vind prijsafwijkingen buiten tolerantie, ontbrekende inkooporders en dubbele facturen vóór betaling en zet ze met onderbouwing klaar voor beoordeling.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-[#24242B]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA] font-mono tabular mb-4">
                <span>{version}</span>
                <span aria-hidden="true">·</span>
                <span>4 testregels + JSON-log</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(1)}
                className="w-full fs-btn-primary justify-between"
              >
                <span>Open Factuurcontrole</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Flagship 02: Time Gap Cashflow */}
          <article className="flex flex-col justify-between bg-[#111114] border border-[#24242B] rounded-lg p-6 sm:p-7 transition-colors hover:border-[#3F3F46]">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA] font-mono tabular">
                <span>02 · Liquiditeit & werkkapitaal</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                Time Gap Cashflow
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                Laat zien hoe een bedrijf met voldoende eindsaldo tussendoor krap kan komen te zitten — en hoe alleen het vervroegen van één ontvangst kasdruk wegneemt.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-[#24242B]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA] font-mono tabular mb-4">
                <span>30-daagse tijdlijn</span>
                <span aria-hidden="true">·</span>
                <span>Gelijke eindstand € 27.000</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(2)}
                className="w-full fs-btn-secondary justify-between"
              >
                <span>Open Time Gap Cashflow</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Flagship 03: ZZP Netto */}
          <article className="flex flex-col justify-between bg-[#111114] border border-[#24242B] rounded-lg p-6 sm:p-7 transition-colors hover:border-[#3F3F46]">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA] font-mono tabular">
                <span>03 · Tarief & regelgeving</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                ZZP Netto
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                Vertaal een zichtbaar uurtarief naar omzet excl. btw, uitgaande btw, zakelijke kosten, eigen belastingreserve en toetsing op de KOR-omzetgrens.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-[#24242B]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA] font-mono tabular mb-4">
                <span>{rules.version}</span>
                <span aria-hidden="true">·</span>
                <span>Incl. bronverwijzingen</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(3)}
                className="w-full fs-btn-secondary justify-between"
              >
                <span>Open ZZP Netto</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Secondary Tier: Reference calculators & Automations */}
      <section aria-labelledby="referentie-titel">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-sm font-medium text-[#A1A1AA]">Referentie & bewijsvoering</p>
            <h2
              id="referentie-titel"
              className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#FAFAFA]"
            >
              Referentiecalculators en automatiseringscases
            </h2>
          </div>
          <p className="text-sm text-[#A1A1AA] max-w-[42ch]">
            Aanvullend op de drie kernprojecten: onderbouwde automatiseringen en losse rekenmodules uit eerdere projecten.
          </p>
        </div>

        <div className="border-t border-b border-[#24242B] divide-y divide-[#24242B]">
          {[
            {
              index: 6,
              category: 'Automatisering & procesbewijs',
              title: 'Automatiseringen',
              summary:
                'Zeven gebouwde use cases met data → automatisering → uitkomst, het PromptDJ-ontwerp met lokaal geteste controles en een aparte interactieve workflowdemo.',
              cta: 'Open Automatiseringen',
            },
            {
              index: 5,
              category: 'Referentiecalculators · 4 modules',
              title: 'Rekenmodules',
              summary:
                'SpeechOS-prijsberekening, Vanguard-prijscalculator, Vakantieverhuur (WoningVry & Spontiva) en Uren & salescommissie (VVC & Vanguard).',
              cta: 'Open Rekenmodules',
            },
            {
              index: 4,
              category: 'Referentiecalculator · kapitaalscenario',
              title: 'Vastgoed Vliegwiel',
              summary:
                'Stapsgewijze kapitaalsimulatie uit eerder rekenmodel: verken effect van startkapitaal, investering en directe retourstroom per woning.',
              cta: 'Open Vastgoed Vliegwiel',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="py-5 sm:py-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="min-w-0 max-w-[66ch]">
                <p className="text-xs font-mono text-[#A1A1AA]">{item.category}</p>
                <h3 className="mt-1 text-lg font-semibold text-[#FAFAFA]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{item.summary}</p>
              </div>
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate(item.index)}
                  className="fs-btn-secondary w-full md:w-auto justify-between"
                >
                  <span>{item.cta}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FSC Approach for Finance Hiring Managers */}
      <section
        aria-labelledby="fsc-titel"
        className="bg-[#111114] border border-[#24242B] rounded-lg p-6 sm:p-9"
      >
        <p className="text-sm font-medium text-[#60A5FA]">Werkwijze</p>
        <h2
          id="fsc-titel"
          className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]"
        >
          Hoe ik dit zou aanpakken in een Financial Service Center
        </h2>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#24242B]">
          <div>
            <h3 className="text-base font-semibold text-[#FAFAFA]">
              Proces, brondata en meetbare pilot
            </h3>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]">
              Eerst breng ik processtappen, brondata en uitzonderingen in kaart. Dan kies ik samen met finance welke controles de meeste handmatige tijd kosten of de grootste risico’s wegnemen. Ik bouw de regels uitlegbaar, laat medewerkers uitzonderingen beoordelen en vergelijk de behandeltijd en foutpercentages vóór en na een pilot.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#FAFAFA]">
              Waar AI past — en waar vaste regels gelden
            </h3>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]">
              AI past bijvoorbeeld om gegevens uit een factuur voor te stellen. Bedragen en drempels laat ik door vaste regels controleren; financiële beslissingen blijven bij de verantwoordelijke. Er is geen live AI- of ERP-koppeling in deze demo.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function InvoiceControl() {
  const [toleranceInput, setToleranceInput] = useState('0,05');
  const [rows, setRows] = useState(fixtures);
  const [run, setRun] = useState(null);

  const tol = cents(toleranceInput);
  const changed = Boolean(run && (run.tol !== toleranceInput || run.input !== rows));

  const resetSample = () => {
    setRows(fixtures);
    setToleranceInput('0,05');
    setRun(null);
  };

  const editRow = (index, key, value) => {
    setRows((prev) => prev.map((row, j) => (j === index ? { ...row, [key]: value } : row)));
  };

  const execute = () => {
    if (tol === null) return;
    setRun({
      at: new Date().toISOString(),
      tol: toleranceInput,
      input: rows,
      output: match(rows, tol),
      version,
    });
  };

  const downloadLog = () => {
    if (!run) return;
    const payload = {
      demo: true,
      at: run.at,
      rule: version,
      toleranceCents: cents(run.tol),
      decisions: run.output,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'factuurcontrole-controlelog.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const matchCount = run ? run.output.filter((x) => x.state === 'Match').length : 0;
  const reviewCount = run ? run.output.filter((x) => x.state !== 'Match').length : 0;

  return (
    <div className="space-y-8">
      <div className="bg-[#111114] border border-[#24242B] rounded-lg p-5 sm:p-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#24242B]">
          <div>
            <p className="text-xs font-mono text-[#60A5FA]">01 · Controle vóór betaling</p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]">
              Factuur vs. inkooporder
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#A1A1AA] max-w-[64ch]">
              Bedragen exclusief btw. De controle markeert afwijkingen, ontbrekende inkooporders en dubbele facturen, maar boekt of betaalt niets.
            </p>
          </div>
          <button type="button" className="fs-btn-secondary shrink-0" onClick={resetSample}>
            <RotateCcw size={15} aria-hidden="true" />
            <span>Herstel voorbeelddata</span>
          </button>
        </div>

        {/* Tolerance input */}
        <div className="max-w-xs">
          <label className="block text-sm font-medium text-[#D4D4D8] mb-2">
            Toegestaan verschil per regel (€)
            <input
              className="fs-input font-mono tabular mt-1.5"
              inputMode="decimal"
              value={toleranceInput}
              onChange={(e) => setToleranceInput(e.target.value)}
            />
          </label>
          {tol === null && (
            <p role="alert" className="mt-2 text-sm text-[#FCA5A5]">
              Vul een positief bedrag in euro’s in, met hoogstens twee decimalen.
            </p>
          )}
        </div>

        {/* Invoice lines */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map((row, i) => (
            <fieldset
              key={i}
              className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5 min-w-0"
            >
              <legend className="px-1.5 text-xs font-mono font-medium text-[#A1A1AA]">
                Regel {i + 1}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-2">
                {Object.entries({
                  id: 'Factuurnummer',
                  order: 'Inkooporder',
                  vendor: 'Leverancier',
                  expected: 'Orderbedrag (€)',
                  invoice: 'Factuurbedrag (€)',
                }).map(([key, label]) => {
                  const isAmount = key === 'expected' || key === 'invoice';
                  const fullSpan = key === 'vendor';
                  return (
                    <label
                      key={key}
                      className={`block text-xs font-medium text-[#A1A1AA] ${fullSpan ? 'sm:col-span-2' : ''}`}
                    >
                      {label}
                      <input
                        className={`fs-input mt-1.5 ${isAmount ? 'font-mono tabular' : ''}`}
                        value={row[key]}
                        onChange={(e) => editRow(i, key, e.target.value)}
                        inputMode={isAmount ? 'decimal' : 'text'}
                      />
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            className="fs-btn-secondary"
            onClick={() =>
              setRows([...rows, { id: '', order: '', vendor: '', expected: '', invoice: '' }])
            }
          >
            <Plus size={16} aria-hidden="true" />
            <span>Regel toevoegen</span>
          </button>
          <button
            type="button"
            className="fs-btn-primary"
            disabled={tol === null}
            onClick={execute}
          >
            <span>Draai controle</span>
          </button>
        </div>

        {changed && (
          <p
            role="status"
            className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FDE68A]"
          >
            Invoer gewijzigd. Draai de controle opnieuw voor actuele resultaten.
          </p>
        )}

        {/* Output results */}
        {run && !changed && (
          <section
            aria-live="polite"
            className="pt-7 border-t border-[#24242B] space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#60A5FA]">{run.version}</p>
                <h3 className="mt-1 text-xl font-semibold text-[#FAFAFA] tabular">
                  {matchCount} matches · {reviewCount} te beoordelen
                </h3>
              </div>
              <button type="button" className="fs-btn-secondary shrink-0" onClick={downloadLog}>
                <Download size={15} aria-hidden="true" />
                <span>Download controlelog</span>
              </button>
            </div>

            <ol className="divide-y divide-[#24242B] border border-[#24242B] rounded-lg bg-[#0E0E12]">
              {run.output.map((item, i) => {
                const isMatch = item.state === 'Match';
                return (
                  <li
                    key={i}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="font-mono text-sm font-semibold text-[#FAFAFA]">
                          {item.id || 'Zonder nummer'}
                        </span>
                        <span aria-hidden="true" className="text-[#52525B]">·</span>
                        <span
                          className={`text-sm font-medium ${
                            isMatch ? 'text-[#4ADE80]' : 'text-[#FBBF24]'
                          }`}
                        >
                          {item.state}
                        </span>
                        {item.vendor && (
                          <>
                            <span aria-hidden="true" className="text-[#52525B]">·</span>
                            <span className="text-sm text-[#A1A1AA]">{item.vendor}</span>
                          </>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-[#D4D4D8]">
                        {item.reasons.length
                          ? item.reasons.join(' · ')
                          : 'Binnen toegestane tolerantie en voorzien van inkooporder.'}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <span className="block text-xs text-[#A1A1AA]">Verschil</span>
                      <strong className="font-mono tabular text-sm font-semibold text-[#FAFAFA]">
                        {euro(item.delta)}
                      </strong>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </div>
    </div>
  );
}

function Flow() {
  const [day, setDay] = useState(7);
  const base = [
    { day: 5, delta: -8000 },
    { day: 18, delta: -10000 },
    { day: 26, delta: 24000 },
  ];
  const sim = (targetDay) => {
    let b = 12000;
    return Array.from({ length: 31 }, (_, i) => {
      if (i === targetDay) b += 9000;
      for (const x of base) if (i === x.day) b += x.delta;
      return b;
    });
  };
  const baseline = sim(24);
  const scenario = sim(day);
  const minVal = (arr) => Math.min(...arr);
  const fmt = (x) => euro(x * 100);

  // Deterministic SVG geometry for the 30-day comparison
  const chartMin = Math.min(-8000, ...baseline, ...scenario);
  const chartMax = Math.max(30000, ...baseline, ...scenario);
  const chartW = 620;
  const chartH = 190;
  const padX = 12;
  const padY = 16;
  const mapX = (i) => padX + (i / 30) * (chartW - padX * 2);
  const mapY = (v) =>
    padY + ((chartMax - v) / (chartMax - chartMin || 1)) * (chartH - padY * 2);
  const toPath = (series) =>
    series.map((v, i) => `${i === 0 ? 'M' : 'L'}${mapX(i).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');
  const zeroY = mapY(0);

  return (
    <div className="bg-[#111114] border border-[#24242B] rounded-lg p-5 sm:p-8 space-y-7">
      <div className="pb-6 border-b border-[#24242B]">
        <p className="text-xs font-mono text-[#60A5FA]">02 · Liquiditeit & scenario’s</p>
        <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]">
          Effect van betaaltiming op liquiditeit
        </h2>
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] max-w-[68ch]">
          Een bedrijf kan op papier genoeg geld ontvangen en toch tussendoor krap zitten. Breng ontvangsten, betalingen en hun timing in kaart. Test vervolgens welke verandering de kasdruk vermindert zonder te doen alsof er extra omzet ontstaat.
        </p>
      </div>

      <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-[68ch]">
        <strong className="text-[#FAFAFA] font-semibold">Voorbeeld:</strong> € 12.000 beginstand. Uitgaven van € 8.000 op dag 5 en € 10.000 op dag 18. Ontvangsten van € 9.000 op dag 24 en € 24.000 op dag 26. Verplaats alleen de eerste ontvangst.
      </p>

      {/* Slider */}
      <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5 max-w-xl">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <label htmlFor="cashflow-day-slider" className="text-sm font-medium text-[#FAFAFA]">
            Ontvang € 9.000 op dag{' '}
            <strong className="font-mono tabular text-[#60A5FA]">{day}</strong>
          </label>
          <span className="text-xs font-mono text-[#A1A1AA]">Oorspronkelijk: dag 24</span>
        </div>
        <input
          id="cashflow-day-slider"
          type="range"
          min="1"
          max="30"
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          className="fs-range"
        />
        <div className="flex justify-between text-xs font-mono text-[#A1A1AA] mt-1">
          <span>Dag 1</span>
          <span>Dag 15</span>
          <span>Dag 30</span>
        </div>
      </div>

      {/* KPI readouts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
          <small className="block text-xs text-[#A1A1AA]">Laagste stand · oorspronkelijk</small>
          <strong className="mt-2 block font-mono tabular text-xl sm:text-2xl font-semibold text-[#F87171]">
            {fmt(minVal(baseline))}
          </strong>
        </div>
        <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
          <small className="block text-xs text-[#A1A1AA]">Laagste stand · scenario</small>
          <strong
            className={`mt-2 block font-mono tabular text-xl sm:text-2xl font-semibold ${
              minVal(scenario) < 0 ? 'text-[#FBBF24]' : 'text-[#4ADE80]'
            }`}
          >
            {fmt(minVal(scenario))}
          </strong>
        </div>
        <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
          <small className="block text-xs text-[#A1A1AA]">Eindstand · beide scenario’s</small>
          <strong className="mt-2 block font-mono tabular text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
            {fmt(scenario[30])}
          </strong>
        </div>
      </div>

      {/* Deterministic 30-day timeline chart */}
      <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA] mb-3">
          <span className="font-medium text-[#D4D4D8]">Kassaldo dag 0 t/m 30</span>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-0.5 bg-[#60A5FA]" aria-hidden="true" />
              Scenario (dag {day})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-0.5 bg-[#71717A]" aria-hidden="true" />
              Oorspronkelijk (dag 24)
            </span>
          </div>
        </div>
        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          role="img"
          aria-label={`Kasstroomverloop van dag 0 tot dag 30. Laagste stand oorspronkelijk ${fmt(minVal(baseline))}, in scenario ${fmt(minVal(scenario))}.`}
          className="w-full h-auto block"
        >
          <line
            x1={padX}
            y1={zeroY}
            x2={chartW - padX}
            y2={zeroY}
            stroke="#3F3F46"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x={padX + 2}
            y={zeroY - 5}
            fill="#A1A1AA"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            € 0
          </text>
          <path
            d={toPath(baseline)}
            fill="none"
            stroke="#71717A"
            strokeWidth="1.75"
            strokeDasharray="3 3"
          />
          <path
            d={toPath(scenario)}
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2.5"
          />
          <circle
            cx={mapX(day)}
            cy={mapY(scenario[day])}
            r="4"
            fill="#2563EB"
            stroke="#FAFAFA"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      <p
        className={`p-4 rounded-lg border text-sm ${
          minVal(scenario) < 0
            ? 'bg-[#16161A] border-[#34343E] text-[#FDE68A]'
            : 'bg-[#16161A] border-[#24242B] text-[#D4D4D8]'
        }`}
        role="status"
      >
        {minVal(scenario) < 0
          ? 'Het scenario heeft nog een tijdelijk tekort.'
          : 'In dit scenario is er geen tijdelijk tekort.'}{' '}
        De eindstand blijft gelijk: alleen de timing verandert.
      </p>

      <div className="space-y-3 pt-2 border-t border-[#24242B]">
        <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-[68ch]">
          In een bedrijf koppel je hier echte vervaldatums, betaalafspraken en prognoses aan. Dit voorbeeld gebruikt fictieve data, zonder voorstellen automatisch uit te voeren.
        </p>
        <a
          className="fs-link inline-flex items-center gap-1.5 min-h-[44px] text-sm"
          href="https://tgc.jamaldrenthe.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Open de oorspronkelijke Time Gap Cashflow-site</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function Contractor() {
  const [rate, setRate] = useState('20');
  const [hours, setHours] = useState('1000');
  const [cost, setCost] = useState('1500');
  const [reserve, setReserve] = useState('25');
  const [vat, setVat] = useState('21');
  const [mode, setMode] = useState('inclusive');
  const [year, setYear] = useState('2026');

  const values = [rate, hours, cost, reserve];
  const calc = values.some((x) => x === '')
    ? null
    : freelancer({
        rate: +rate,
        hours: +hours,
        annualCosts: +cost,
        reserve: +reserve,
        vat: +vat,
        mode,
        year: +year,
      });

  const labels = [
    ['Gefactureerd uurtarief (€)', rate, setRate],
    ['Factureerbare uren per jaar', hours, setHours],
    ['Zakelijke kosten per jaar (€)', cost, setCost],
    ['Zelfgekozen belastingreserve (%)', reserve, setReserve],
  ];

  return (
    <div className="space-y-8">
      <div className="bg-[#111114] border border-[#24242B] rounded-lg p-5 sm:p-8 space-y-7">
        <div className="pb-6 border-b border-[#24242B]">
          <p className="text-xs font-mono text-[#60A5FA]">03 · Van uurtarief naar besteedbaar bedrag</p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]">
            Wat betekent € 20 per uur echt?
          </h2>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] max-w-[68ch]">
            Een aangeboden tarief is niet hetzelfde als wat je kunt uitgeven. Splits de btw, zakelijke kosten en je eigen reservering. Dit scenario berekent geen definitieve inkomstenbelasting of aanslag.
          </p>
        </div>

        {/* Form fieldsets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <fieldset className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5 min-w-0">
            <legend className="px-1.5 text-xs font-mono font-medium text-[#A1A1AA]">
              Jouw werk en kosten
            </legend>
            <div className="space-y-4 mt-2">
              {labels.map(([label, val, setter]) => (
                <label key={label} className="block text-sm text-[#D4D4D8]">
                  {label}
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={val}
                    onChange={(e) => setter(e.target.value)}
                    className="fs-input font-mono tabular mt-1.5"
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5 min-w-0">
            <legend className="px-1.5 text-xs font-mono font-medium text-[#A1A1AA]">
              Toegepaste regels
            </legend>
            <div className="space-y-4 mt-2">
              <label className="block text-sm text-[#D4D4D8]">
                Regeljaar
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="fs-select font-mono tabular mt-1.5"
                >
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                </select>
              </label>

              <label className="block text-sm text-[#D4D4D8]">
                Hoe factureer je?
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="fs-select mt-1.5"
                >
                  <option value="inclusive">Inclusief btw</option>
                  <option value="exclusive">Exclusief btw</option>
                  <option value="kor">Ik neem al deel aan de KOR</option>
                  <option value="exempt">Deze prestatie is vrijgesteld</option>
                </select>
              </label>

              <label className="block text-sm text-[#D4D4D8]">
                Gekozen btw-tarief
                <select
                  disabled={['kor', 'exempt'].includes(mode)}
                  value={vat}
                  onChange={(e) => setVat(e.target.value)}
                  className="fs-select font-mono tabular mt-1.5"
                >
                  {rules.choices.map((x) => (
                    <option key={x} value={x}>
                      {x}%
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>
        </div>

        {/* Results or validation alerts */}
        {!calc ? (
          <p
            className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FCA5A5]"
            role="alert"
          >
            {year !== '2026'
              ? 'Voor dit jaar is geen gecontroleerde regelset gepubliceerd. Er wordt geen bedrag berekend.'
              : 'Controleer of uren, bedragen en percentage geldig zijn.'}
          </p>
        ) : calc.korEdge ? (
          <p
            className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FDE68A]"
            role="alert"
          >
            Dit scenario overschrijdt de Nederlandse KOR-omzetgrens al met deze berekende omzet. Er wordt geen besteedbaar bedrag getoond; controleer de totale relevante omzet en je situatie.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-live="polite">
            {[
              ['Omzet excl. btw', calc.turnover, false],
              ['Uitgaande btw vóór voorbelasting', calc.vatAmount, false],
              ['Kosten afgetrokken · vóór reservering', calc.operating, false],
              ['Jouw gekozen reserve', calc.reserved, false],
              ['Over per jaar na kosten en reserve', calc.usable, true],
              ['Over per factureerbaar uur', calc.hourly, true],
            ].map(([label, amount, highlight]) => (
              <div
                key={label}
                className={`rounded-lg p-4 sm:p-5 border ${
                  highlight
                    ? 'bg-[#16161A] border-[#2E3A59]'
                    : 'bg-[#0E0E12] border-[#24242B]'
                }`}
              >
                <small className="block text-xs text-[#A1A1AA] leading-snug">{label}</small>
                <strong
                  className={`mt-2 block font-mono tabular text-xl sm:text-2xl font-semibold ${
                    highlight ? 'text-[#FAFAFA]' : 'text-[#E4E4E7]'
                  }`}
                >
                  {euro(amount)}
                </strong>
              </div>
            ))}
          </div>
        )}

        {/* Disclaimers & rule sources */}
        <div className="space-y-4 pt-4 border-t border-[#24242B]">
          <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-[72ch]">
            KOR gaat over relevante omzet, niet winst. Dit scherm bepaalt niet of je mag deelnemen. Kosten vul je in zoals ze daadwerkelijk op jou drukken; voorbelasting, aftrekposten, heffingskortingen en ander inkomen zijn niet doorgerekend. Bij een hoger inkomen kan je gemiddelde belastingdruk stijgen; extra werk maakt je totale inkomen niet automatisch lager.
          </p>

          <p className="p-4 rounded-lg bg-[#0E0E12] border border-[#24242B] text-sm text-[#D4D4D8]">
            <strong className="text-[#FAFAFA] font-semibold">Regelset {rules.version}</strong> · bronnen geraadpleegd op {rules.checked}. Een bronmonitor kan veranderingen signaleren; pas na beoordeling en tests krijgt de calculator een nieuwe versie. Geen automatische live wijziging in deze preview.
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <a className="fs-link inline-flex items-center gap-1 min-h-[44px]" href={rules.vat} target="_blank" rel="noopener noreferrer">
              <span>Btw-tarieven</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            <a className="fs-link inline-flex items-center gap-1 min-h-[44px]" href={rules.kor} target="_blank" rel="noopener noreferrer">
              <span>KOR-voorwaarden</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            <a className="fs-link inline-flex items-center gap-1 min-h-[44px]" href={rules.box} target="_blank" rel="noopener noreferrer">
              <span>Inkomstenbelasting box 1</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Historical Gemini model disclosure */}
        <details className="group pt-4 border-t border-[#24242B]">
          <summary className="cursor-pointer min-h-[44px] flex items-center justify-between gap-3 text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD]">
            <span>Open het originele Gemini-rekenmodel</span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className="shrink-0 transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="mt-4 space-y-5">
            <p className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FDE68A]">
              Historisch rekenmodel. Niet gebruiken voor een actuele aangifte.
            </p>
            <Zzp />
          </div>
        </details>
      </div>
    </div>
  );
}

function Toolkit() {
  const [type, setType] = useState('speech');
  const [vals, setVals] = useState({});
  const m = moduleDefs[type];
  const num = Object.fromEntries(m.fields.map(([k, , d]) => [k, Number(vals[k] ?? d)]));
  const invalid =
    m.fields.some(([k]) => vals[k] === '' || !Number.isFinite(num[k]) || num[k] < 0) ||
    (type === 'let' && (num.nights > 31 || num.fewer > num.nights || num.fee > 100));

  let out = [];
  if (!invalid) {
    if (type === 'let') {
      const net = (n) => n * (num.price * (1 - num.fee / 100) - num.clean) - num.fixed;
      out = [
        ['Basis · operationeel resultaat', money(net(num.nights))],
        ['Met minder nachten', money(net(num.nights - num.fewer))],
        ['Effect van minder nachten', money(net(num.nights - num.fewer) - net(num.nights))],
      ];
    }
    if (type === 'pay') {
      const gross = num.hours * num.rate + num.deals * num.bonus;
      out = [
        ['Bruto uurloon totaal', money(num.hours * num.rate)],
        ['Commissie', money(num.deals * num.bonus)],
        ['Totaal bruto', money(gross)],
        [
          'Drempelmelding',
          gross >= num.threshold ? 'Zou een conceptmelding klaarzetten' : 'Nog geen melding',
        ],
      ];
    }
  }

  return (
    <div className="bg-[#111114] border border-[#24242B] rounded-lg p-5 sm:p-8 space-y-7">
      <div className="pb-6 border-b border-[#24242B]">
        <p className="text-xs font-mono text-[#60A5FA]">Modulebibliotheek · vier scenario’s</p>
        <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]">
          Dezelfde bouwstenen, steeds een ander proces.
        </h2>
        <p className="mt-2 text-sm text-[#A1A1AA] max-w-[64ch]">
          Vier referentiemodules uit eerdere projecten: tariefopbouw, tegoedbewaking, bezettingsscenario en commissiedrempel.
        </p>
      </div>

      {/* Module selector */}
      <nav
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
        aria-label="Kies rekenmodule"
      >
        {Object.entries(moduleDefs).map(([k, mod]) => {
          const active = k === type;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setType(k);
                setVals({});
              }}
              className={`min-h-[44px] px-4 py-3 rounded-lg border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[#2563EB] border-[#2563EB] text-white'
                  : 'bg-[#0E0E12] border-[#24242B] text-[#D4D4D8] hover:border-[#3F3F46] hover:text-white'
              }`}
            >
              <span className="block text-sm font-semibold leading-snug">{mod.name}</span>
              {mod.project && (
                <small
                  className={`block text-xs mt-0.5 ${
                    active ? 'text-[#DBEAFE]' : 'text-[#A1A1AA]'
                  }`}
                >
                  {mod.project}
                </small>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active module body */}
      <div className="pt-2">
        {type === 'speech' ? (
          <SpeechPricing />
        ) : type === 'vanguard' ? (
          <Vanguard />
        ) : (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-[#FAFAFA]">{m.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8] max-w-[68ch]">
                {m.desc}
              </p>
            </div>

            <fieldset className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
              <legend className="px-1.5 text-xs font-mono text-[#A1A1AA]">{m.name}</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                {m.fields.map(([k, label, def]) => (
                  <label key={k} className="block text-sm text-[#D4D4D8]">
                    {label}
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={vals[k] ?? def}
                      onChange={(e) => setVals({ ...vals, [k]: e.target.value })}
                      className="fs-input font-mono tabular mt-1.5"
                    />
                  </label>
                ))}
              </div>
            </fieldset>

            {invalid ? (
              <p
                role="alert"
                className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FCA5A5]"
              >
                Controleer de invoer. Vul geldige, niet-negatieve waarden en toegestane percentages in.
              </p>
            ) : (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                aria-live="polite"
              >
                {out.map(([k, v]) => (
                  <div
                    key={k}
                    className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5"
                  >
                    <small className="block text-xs text-[#A1A1AA]">{k}</small>
                    <strong className="mt-2 block font-mono tabular text-lg sm:text-xl font-semibold text-[#FAFAFA] break-words">
                      {v}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-[70ch]">
              {type === 'let'
                ? 'Exclusief btw, toeristenbelasting, inkomstenbelasting en financiering; geen uitspraak over verhuurregels of toegestane nachten. Schoonmaak is hier vereenvoudigd tot een kost per nacht.'
                : 'Rekenvoorbeeld, geen loonstrook. Er wordt geen e-mail verzonden of ingepland.'}
            </p>
          </div>
        )}
      </div>

      {/* Existing source modules disclosure */}
      <details className="group pt-5 border-t border-[#24242B]">
        <summary className="cursor-pointer min-h-[44px] flex items-center justify-between gap-3 text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD]">
          <span>Bestaande rekenmodules in mijn portfolio</span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className="shrink-0 transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="mt-4 space-y-4">
          <ul className="divide-y divide-[#24242B] text-sm text-[#D4D4D8]">
            {[
              {
                name: 'Time Gap Cashflow',
                href: 'https://tgc.jamaldrenthe.com/',
                desc: 'kasstroomscenario’s, tijdlijn en werkkapitaal.',
              },
              {
                name: 'DJOBBA',
                href: 'https://github.com/JamalDrenthe/djobba-works/blob/main/src/pages/professionals/factoring.tsx',
                desc: 'factoringkosten en netto-uitbetaling.',
              },
              {
                name: 'Spontiva',
                href: 'https://github.com/JamalDrenthe/spontiva/blob/master/components/Simulation.tsx',
                desc: 'indicatief voorbeeld van overbruggingskosten.',
              },
              {
                name: 'CRMos',
                href: 'https://github.com/JamalDrenthe/CRMos/blob/main/src/pages/sales/QuotesPage.tsx',
                desc: 'aantallen, regelprijzen en offertetotalen.',
              },
              {
                name: 'VVC',
                href: 'https://github.com/JamalDrenthe/verdienende-vrienden-club-pitchtool/blob/master/App.tsx',
                desc: 'uren, sales en referral-scenario’s.',
              },
            ].map((src) => (
              <li key={src.name} className="flex flex-wrap items-center gap-x-2 py-1">
                <a
                  className="fs-link inline-flex items-center gap-1 min-h-[44px]"
                  href={src.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{src.name}</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
                <span aria-hidden="true" className="text-[#52525B]">·</span>
                <span className="text-[#A1A1AA]">{src.desc}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-[#A1A1AA] max-w-[70ch]">
            Dit zijn bronverwijzingen, geen gekoppelde productiesystemen. De ZZP- en vastgoedmodule komen uit Gemini Canvas; Airbnb is hier als nieuw scenario gebouwd.
          </p>
        </div>
      </details>
    </div>
  );
}

const subpageIntro = {
  1: {
    title: 'Factuurcontrole',
    lead: 'Vergelijk factuurregels tegen inkooporders met instelbare tolerantie, controleer op dubbele facturen en exporteer een controlelog.',
  },
  2: {
    title: 'Time Gap Cashflow',
    lead: 'Simuleer het effect van betaaltiming op de laagste kasstand zonder omzet of totale eindstand te veranderen.',
  },
  3: {
    title: 'ZZP Netto',
    lead: 'Splits een uurtarief in omzet excl. btw, btw-afdracht, kosten en eigen reservering met toetsing op de KOR-grens.',
  },
  4: {
    title: 'Vastgoed Vliegwiel',
    lead: 'Bestaande Gemini-module. Vergelijk bij een andere startpositie hoeveel stappen het scenario doorrekent. Geen rendementsbelofte.',
  },
  5: {
    title: 'Rekenmodules',
    lead: 'Vier compacte scenario-calculators voor abonnementstegoeden, audittarieven, vakantieverhuur en uren met salescommissie.',
  },
  6: {
    title: 'Automatiseringen',
    lead: 'Van contracten ophalen tot offertes doorrekenen. Bekijk wat ik al heb gebouwd en probeer los daarvan hoe een financiële workflow reageert op een afwijking.',
  },
};

function App() {
  const [tab, setTab] = useState(() => indexFromHash(window.location.hash));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrap = useRef(null);
  const menuTrigger = useRef(null);
  const menuItemRefs = useRef([]);
  const bodyRef = useRef(null);

  useEffect(() => {
    const syncFromUrl = () => setTab(indexFromHash(window.location.hash));
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e) => {
      if (!menuWrap.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuTrigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const navigate = (index) => {
    const targetHash = hashFromIndex(index);
    const nextUrl = targetHash
      ? `${window.location.pathname}${window.location.search}${targetHash}`
      : `${window.location.pathname}${window.location.search}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', nextUrl);
    }
    setTab(index);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    requestAnimationFrame(() => bodyRef.current?.focus());
  };

  const handleMenuKeyDown = (e, currentIdx) => {
    const lastIdx = destinations.length - 1;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      menuItemRefs.current[(currentIdx + 1) % destinations.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      menuItemRefs.current[(currentIdx - 1 + destinations.length) % destinations.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      menuItemRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      menuItemRefs.current[lastIdx]?.focus();
    }
  };

  const toggleMenu = () => {
    setMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          menuItemRefs.current[tab]?.focus();
        });
      }
      return next;
    });
  };

  const pageMeta = subpageIntro[tab];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <a href="#module-inhoud" className="skip-link">
        Ga naar de inhoud
      </a>

      {/* Top Navigation Bar — always closed hamburger menu on both desktop & mobile */}
      <header className="sticky top-0 z-40 bg-[#09090B] border-b border-[#24242B]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(0)}
            className="inline-flex items-center gap-3 min-h-[44px] py-1 text-left cursor-pointer shrink-0"
            aria-label="Financial Solutions — ga naar Overzicht"
          >
            <img
              src="jdlogo-dark-transparent.png"
              alt="Jamal Drenthe"
              width="256"
              height="162"
              className="block h-6 sm:h-7 w-auto shrink-0 object-contain"
            />
            <span className="text-sm sm:text-base font-semibold tracking-[-0.015em] text-[#FAFAFA] whitespace-nowrap">
              Financial Solutions
            </span>
          </button>

          <div className="relative shrink-0" ref={menuWrap}>
            <button
              ref={menuTrigger}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="hoofdnavigatie"
              aria-haspopup="true"
              onClick={toggleMenu}
              className={`inline-flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-3 sm:px-3.5 rounded-md border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                menuOpen
                  ? 'bg-[#16161A] border-[#3B82F6] text-white'
                  : 'bg-[#111114] border-[#24242B] text-[#FAFAFA] hover:border-[#3F3F46]'
              }`}
            >
              {menuOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Menu size={18} aria-hidden="true" />
              )}
              <span className="sr-only sm:not-sr-only">Menu</span>
            </button>

            <nav
              id="hoofdnavigatie"
              aria-label="Modules"
              hidden={!menuOpen}
              className="absolute right-0 top-[calc(100%+8px)] w-[min(19rem,calc(100vw-32px))] bg-[#111114] border border-[#24242B] rounded-lg p-2 shadow-2xl shadow-black/70"
            >
              <div className="space-y-1">
                {destinations.map((dest, idx) => {
                  const isCurrent = tab === idx;
                  const showFlagshipHeading = idx === 1;
                  const showRefHeading = idx === 4;
                  return (
                    <React.Fragment key={dest.id}>
                      {showFlagshipHeading && (
                        <div className="px-3 pt-2.5 pb-1 text-[11px] font-mono text-[#A1A1AA] border-t border-[#24242B] mt-1.5">
                          Kernprojecten
                        </div>
                      )}
                      {showRefHeading && (
                        <div className="px-3 pt-2.5 pb-1 text-[11px] font-mono text-[#A1A1AA] border-t border-[#24242B] mt-1.5">
                          Referentie & automatisering
                        </div>
                      )}
                      <button
                        ref={(el) => {
                          menuItemRefs.current[idx] = el;
                        }}
                        type="button"
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={() => navigate(idx)}
                        onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-md text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#182238] text-white border border-[#2E467A]'
                            : 'text-[#D4D4D8] border border-transparent hover:bg-[#16161A] hover:text-white'
                        }`}
                      >
                        <span className="text-sm font-medium leading-snug">{dest.label}</span>
                        <span className="text-xs text-[#A1A1AA] leading-snug sm:text-right">
                          {dest.short}
                        </span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content — intentionally no disclaimer footer */}
      <main className="max-w-[1160px] mx-auto px-4 sm:px-8 pt-8 sm:pt-12 pb-16 sm:pb-24">
        <div
          id="module-inhoud"
          tabIndex={-1}
          ref={bodyRef}
          className="focus:outline-none"
        >
          {tab === 0 ? (
            <Overview onNavigate={navigate} />
          ) : (
            <div className="space-y-8">
              {/* Subpage Editorial Header */}
              <section className="pb-7 border-b border-[#24242B]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-4">
                  <button
                    type="button"
                    onClick={() => navigate(0)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] pr-2 text-sm text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={15} aria-hidden="true" />
                    <span>Overzicht</span>
                  </button>
                  <span aria-hidden="true" className="text-[#52525B]">·</span>
                  <span className="text-sm font-medium text-[#60A5FA]">Portfoliocase</span>
                </div>
                <h1 className="text-[clamp(1.875rem,4.4vw,3.125rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#FAFAFA]">
                  {pageMeta.title}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-[#D4D4D8] max-w-[66ch]">
                  {pageMeta.lead}
                </p>
              </section>

              {tab === 1 && <InvoiceControl />}
              {tab === 2 && <Flow />}
              {tab === 3 && <Contractor />}
              {tab === 4 && (
                <div className="bg-[#111114] border border-[#24242B] rounded-lg p-5 sm:p-8 space-y-6">
                  <div className="pb-5 border-b border-[#24242B]">
                    <p className="text-xs font-mono text-[#60A5FA]">05 · Kapitaalscenario</p>
                    <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#FAFAFA]">
                      Stapsgewijze kapitaalsimulatie
                    </h2>
                    <p className="mt-2 text-sm text-[#A1A1AA] max-w-[66ch]">
                      Bestaande Gemini-module. Vergelijk bij een andere startpositie hoeveel stappen het scenario doorrekent. Geen rendementsbelofte.
                    </p>
                  </div>
                  <Vastgoed />
                </div>
              )}
              {tab === 5 && <Toolkit />}
              {tab === 6 && <Automations />}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
