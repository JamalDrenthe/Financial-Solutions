import React, { useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { estimateAudit } from './vanguard.mjs';

const euro = (n) =>
  new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n / 100);

const defaults = {
  days: '5',
  rate: '175',
  discount: '20',
  fullBundle: false,
  feeMode: 'fixed',
  retainer: false,
  spread: '15',
};

export default function Vanguard() {
  const [s, setS] = useState(defaults);
  const upd = (k, v) => setS({ ...s, [k]: v });

  const num = ['days', 'rate', 'discount', 'spread'];
  const out = num.some((k) => s[k] === '')
    ? null
    : estimateAudit({ ...s, ...Object.fromEntries(num.map((k) => [k, Number(s[k])])) });

  return (
    <section aria-label="Vanguard prijsberekening" className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-[#FAFAFA]">Vanguard · begroting voor een audit</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8] max-w-[68ch]">
          Herbouwd uit je Gemini-calculator. Vul de ingeschatte inzet in en zie hoe dagtarief, bundelkorting en opslagen de begroting bepalen. Eén werkdag staat voor acht uur; bedragen zijn exclusief btw.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <fieldset className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5 min-w-0">
          <legend className="px-1.5 text-xs font-mono text-[#A1A1AA]">Inzet en tarief</legend>
          <div className="space-y-4 mt-2">
            <label className="block text-sm text-[#D4D4D8]">
              Ingeschatte werkdagen
              <input
                type="number"
                step=".25"
                min=".25"
                max="365"
                value={s.days}
                onChange={(e) => upd('days', e.target.value)}
                className="fs-input font-mono tabular mt-1.5"
              />
            </label>
            <label className="block text-sm text-[#D4D4D8]">
              Uurtarief excl. btw (€)
              <input
                type="number"
                min="0"
                max="10000"
                value={s.rate}
                onChange={(e) => upd('rate', e.target.value)}
                className="fs-input font-mono tabular mt-1.5"
              />
            </label>
            <label className="block text-sm text-[#D4D4D8]">
              Bandbreedte rond richtprijs (%)
              <input
                type="number"
                min="5"
                max="30"
                value={s.spread}
                onChange={(e) => upd('spread', e.target.value)}
                className="fs-input font-mono tabular mt-1.5"
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5 min-w-0">
          <legend className="px-1.5 text-xs font-mono text-[#A1A1AA]">Commerciële afspraken</legend>
          <div className="space-y-4 mt-2">
            <label className="block text-sm text-[#D4D4D8]">
              Vaste of variabele toeslag
              <select
                value={s.feeMode}
                onChange={(e) => upd('feeMode', e.target.value)}
                className="fs-select mt-1.5"
              >
                <option value="fixed">Vast € 2.500</option>
                <option value="percentage">12% over inzet na bundelkorting</option>
                <option value="included">Inbegrepen</option>
              </select>
            </label>

            <label className="flex items-center gap-3 min-h-[44px] cursor-pointer text-sm text-[#FAFAFA]">
              <input
                type="checkbox"
                checked={s.fullBundle}
                onChange={(e) => upd('fullBundle', e.target.checked)}
                className="w-5 h-5 accent-[#2563EB] cursor-pointer shrink-0"
              />
              <span>Volledige bundel</span>
            </label>

            <label className="block text-sm text-[#D4D4D8]">
              Bundelkorting (%)
              <input
                type="number"
                min="0"
                max="35"
                disabled={!s.fullBundle}
                value={s.discount}
                onChange={(e) => upd('discount', e.target.value)}
                className="fs-input font-mono tabular mt-1.5"
              />
            </label>

            <label className="flex items-center gap-3 min-h-[44px] cursor-pointer text-sm text-[#FAFAFA]">
              <input
                type="checkbox"
                checked={s.retainer}
                onChange={(e) => upd('retainer', e.target.checked)}
                className="w-5 h-5 accent-[#2563EB] cursor-pointer shrink-0"
              />
              <span>Doorlopende afspraak: 10% korting</span>
            </label>
          </div>
        </fieldset>
      </div>

      {out ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-live="polite">
          {[
            ['Dagtarief', euro(out.dayRate), false],
            ['Richtprijs excl. btw', euro(out.estimate), true],
            ['Indicatieve bandbreedte', `${euro(out.low)} tot ${euro(out.high)}`, false],
          ].map(([label, value, highlight]) => (
            <div
              key={label}
              className={`rounded-lg p-4 sm:p-5 border ${
                highlight
                  ? 'bg-[#16161A] border-[#2E3A59]'
                  : 'bg-[#0E0E12] border-[#24242B]'
              }`}
            >
              <small className="block text-xs text-[#A1A1AA]">{label}</small>
              <strong className="mt-2 block font-mono tabular text-lg sm:text-xl font-semibold text-[#FAFAFA] break-words">
                {value}
              </strong>
            </div>
          ))}
        </div>
      ) : (
        <p
          className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FCA5A5]"
          role="alert"
        >
          Vul geldige bedragen, werkdagen en percentages in.
        </p>
      )}

      {out && (
        <details className="group border-t border-[#24242B] pt-3">
          <summary className="cursor-pointer min-h-[44px] flex items-center justify-between gap-2 text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD]">
            <span>Bekijk de prijsopbouw</span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="shrink-0 transition-transform group-open:rotate-180"
            />
          </summary>
          <p className="mt-2 text-sm font-mono tabular text-[#D4D4D8] leading-relaxed">
            Inzet {euro(out.gross)}, min bundelkorting {euro(out.bundle)}, plus toeslag{' '}
            {euro(out.fee)}, min korting doorlopende afspraak {euro(out.retainerDiscount)}.
          </p>
        </details>
      )}

      <p className="p-4 rounded-lg bg-[#0E0E12] border border-[#24242B] text-sm text-[#A1A1AA]">
        Indicatieve begroting, geen offerte. Dit formulier slaat geen klantinformatie op.
      </p>

      <div>
        <button type="button" className="fs-btn-secondary" onClick={() => setS(defaults)}>
          <RotateCcw size={15} aria-hidden="true" />
          <span>Herstel voorbeeld</span>
        </button>
      </div>
    </section>
  );
}
