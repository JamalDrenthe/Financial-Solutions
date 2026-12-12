import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { speechPlan, speechEstimate } from './speech-plan.mjs';

const number = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 2 });
const price = new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

export default function SpeechPricing() {
  const [g, setG] = useState('40');
  const [m, setM] = useState('90');
  const [n, setN] = useState('1');

  const out = [g, m, n].some((x) => x === '') ? null : speechEstimate(+g, +m, +n);

  return (
    <section aria-label="SpeechOS-prijsberekening" className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-[#FAFAFA]">SpeechOS · pakket en tegoed</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8] max-w-[68ch]">
          Start kost {price.format(speechPlan.euro)} per maand en omvat {speechPlan.generations}{' '}
          audiogeneraties en {speechPlan.minutes} transcriptieminuten per kalendermaand. Een losse
          voice-over of dialoog telt als één generatie; een batch telt per item. Maximale
          opnameduur per transcriptie: {speechPlan.maxClipMinutes} minuten.
        </p>
      </div>

      <fieldset className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
        <legend className="px-1.5 text-xs font-mono text-[#A1A1AA]">Jouw verwachte gebruik</legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
          <label className="block text-sm text-[#D4D4D8]">
            Audiogeneraties per maand
            <input
              type="number"
              min="0"
              step="1"
              value={g}
              onChange={(e) => setG(e.target.value)}
              className="fs-input font-mono tabular mt-1.5"
            />
          </label>
          <label className="block text-sm text-[#D4D4D8]">
            Transcriptieminuten per maand
            <input
              type="number"
              min="0"
              step=".1"
              value={m}
              onChange={(e) => setM(e.target.value)}
              className="fs-input font-mono tabular mt-1.5"
            />
          </label>
          <label className="block text-sm text-[#D4D4D8]">
            Aantal maanden in de begroting
            <input
              type="number"
              min="1"
              max="36"
              step="1"
              value={n}
              onChange={(e) => setN(e.target.value)}
              className="fs-input font-mono tabular mt-1.5"
            />
          </label>
        </div>
      </fieldset>

      {out ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-live="polite">
          <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
            <small className="block text-xs text-[#A1A1AA]">Gepland vaste pakketbedrag</small>
            <strong className="mt-2 block font-mono tabular text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
              {price.format(out.total)}
            </strong>
          </div>
          <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
            <small className="block text-xs text-[#A1A1AA]">
              {out.generationOver
                ? 'Generaties boven het pakket'
                : 'Resterende generaties per maand'}
            </small>
            <strong
              className={`mt-2 block font-mono tabular text-xl sm:text-2xl font-semibold ${
                out.generationOver ? 'text-[#FBBF24]' : 'text-[#FAFAFA]'
              }`}
            >
              {number.format(out.generationOver || out.remainingGenerations)}
            </strong>
          </div>
          <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-4 sm:p-5">
            <small className="block text-xs text-[#A1A1AA]">
              {out.minutesOver
                ? 'Transcriptieminuten boven het pakket'
                : 'Resterende transcriptieminuten per maand'}
            </small>
            <strong
              className={`mt-2 block font-mono tabular text-xl sm:text-2xl font-semibold ${
                out.minutesOver ? 'text-[#FBBF24]' : 'text-[#FAFAFA]'
              }`}
            >
              {number.format(out.minutesOver || out.remainingMinutes)}
            </strong>
          </div>
        </div>
      ) : (
        <p
          className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FCA5A5]"
          role="alert"
        >
          Gebruik hele generaties, geldige minuten en 1 tot 36 maanden.
        </p>
      )}

      {out && (out.generationOver > 0 || out.minutesOver > 0) && (
        <p
          className="p-4 rounded-lg bg-[#16161A] border border-[#34343E] text-sm text-[#FDE68A]"
          role="status"
        >
          Past niet binnen Start. Het vaste pakketbedrag hierboven dekt dit extra gebruik niet; de calculator rekent geen automatische overage of bijbetaling.
        </p>
      )}

      <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-[68ch]">
        De twee tegoeden zijn apart. Als het tegoed voor een handeling op is, pauzeert die functie. Je kunt nog inloggen. Er wordt niet automatisch afgeschreven.
      </p>

      <a
        className="fs-link inline-flex items-center gap-1.5 min-h-[44px] text-sm"
        href="https://speech.jamaldrenthe.com/prijzen/"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>Bekijk de SpeechOS-prijspagina</span>
        <ExternalLink size={14} aria-hidden="true" />
      </a>
    </section>
  );
}
