import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

const Zzp = () => {
  const [inputMode, setInputMode] = useState('year');

  // Inputs
  const [revenueInput, setRevenueInput] = useState(100000);
  const [costsInput, setCostsInput] = useState(15000);

  // BTW Instellingen
  const [revenueVatRate, setRevenueVatRate] = useState(21); // 21, 9, or 0
  const [costsVatRate, setCostsVatRate] = useState(21);
  const [revenueType, setRevenueType] = useState('ex'); // 'ex' or 'incl'
  const [costsType, setCostsType] = useState('ex'); // 'ex' or 'incl'

  const [isStarter, setIsStarter] = useState(false);
  const [meetsHourCriterion, setMeetsHourCriterion] = useState(true);
  const [showTaxInfo, setShowTaxInfo] = useState(false);

  // --- Constants (Estimates 2025 — preserved exactly) ---
  const ZELFSTANDIGENAFTREK = 2470;
  const STARTERSAFTREK = 2123;
  const MKB_WINSTVRIJSTELLING = 0.127;
  const ZVW_PERCENTAGE = 0.0545;
  const ZVW_MAX_INKOMEN = 71624;
  const SCHIJF_1_GRENS = 76817;
  const TARIEF_1 = 0.3697;
  const TARIEF_2 = 0.495;

  const [results, setResults] = useState({
    annualRevenueEx: 0,
    annualRevenueVat: 0,
    annualCostsEx: 0,
    annualCostsVat: 0,
    netVatPayable: 0,
    profit: 0,
    deductions: 0,
    mkbAmount: 0,
    taxableIncome: 0,
    finalIncomeTax: 0,
    zvw: 0,
    totalIncomeTaxAndZvw: 0,
    netAnnual: 0,
    netMonthly: 0,
    netWeekly: 0,
    netHourly: 0,
    reservationTotal: 0,
    taxPressureProfit: 0,
    taxPressureRevenue: 0,
  });

  useEffect(() => {
    const rawRevenue = inputMode === 'year' ? revenueInput : revenueInput * 12;
    const rawCosts = inputMode === 'year' ? costsInput : costsInput * 12;

    let annualRevenueEx, annualRevenueVat, annualRevenueTotal;
    if (revenueType === 'incl') {
      annualRevenueEx = rawRevenue / (1 + revenueVatRate / 100);
      annualRevenueVat = rawRevenue - annualRevenueEx;
      annualRevenueTotal = rawRevenue;
    } else {
      annualRevenueEx = rawRevenue;
      annualRevenueVat = rawRevenue * (revenueVatRate / 100);
      annualRevenueTotal = rawRevenue + annualRevenueVat;
    }

    let annualCostsEx, annualCostsVat;
    if (costsType === 'incl') {
      annualCostsEx = rawCosts / (1 + costsVatRate / 100);
      annualCostsVat = rawCosts - annualCostsEx;
    } else {
      annualCostsEx = rawCosts;
      annualCostsVat = rawCosts * (costsVatRate / 100);
    }

    const netVatPayable = annualRevenueVat - annualCostsVat;
    const profit = Math.max(0, annualRevenueEx - annualCostsEx);

    let deductions = 0;
    if (meetsHourCriterion) {
      deductions += ZELFSTANDIGENAFTREK;
      if (isStarter) deductions += STARTERSAFTREK;
    }

    const profitAfterDeductions = Math.max(0, profit - deductions);
    const mkbAmount = profitAfterDeductions * MKB_WINSTVRIJSTELLING;
    const taxableIncome = profitAfterDeductions - mkbAmount;

    let rawTax = 0;
    if (taxableIncome <= SCHIJF_1_GRENS) {
      rawTax = taxableIncome * TARIEF_1;
    } else {
      rawTax = SCHIJF_1_GRENS * TARIEF_1 + (taxableIncome - SCHIJF_1_GRENS) * TARIEF_2;
    }

    let aHK = 0;
    if (taxableIncome < 24812) aHK = 3362;
    else if (taxableIncome < 76817) aHK = 3362 - 0.0668 * (taxableIncome - 24812);

    let arbeidskorting = 0;
    if (taxableIncome < 11000) arbeidskorting = taxableIncome * 0.08;
    else if (taxableIncome < 23000) arbeidskorting = 880 + (taxableIncome - 11000) * 0.29;
    else if (taxableIncome < 39000) arbeidskorting = 4400 + (taxableIncome - 23000) * 0.03;
    else if (taxableIncome < 120000) arbeidskorting = 5532 - 0.0651 * (taxableIncome - 39000);

    const totalKorting = Math.max(0, aHK + arbeidskorting);
    const finalIncomeTax = Math.max(0, rawTax - totalKorting);
    const zvw = Math.min(profitAfterDeductions, ZVW_MAX_INKOMEN) * ZVW_PERCENTAGE;

    const totalIncomeTaxAndZvw = finalIncomeTax + zvw;
    const netAnnual = profit - totalIncomeTaxAndZvw;
    const reservationTotal = totalIncomeTaxAndZvw + Math.max(0, netVatPayable);

    setResults({
      annualRevenueEx,
      annualRevenueVat,
      annualCostsEx,
      annualCostsVat,
      netVatPayable,
      profit,
      deductions,
      mkbAmount,
      taxableIncome,
      finalIncomeTax,
      zvw,
      totalIncomeTaxAndZvw,
      netAnnual,
      netMonthly: netAnnual / 12,
      netWeekly: netAnnual / 52,
      netHourly: netAnnual / (40 * 52),
      reservationTotal,
      taxPressureProfit: profit > 0 ? (totalIncomeTaxAndZvw / profit) * 100 : 0,
      taxPressureRevenue: annualRevenueTotal > 0 ? (reservationTotal / annualRevenueTotal) * 100 : 0,
    });
  }, [
    inputMode,
    revenueInput,
    costsInput,
    revenueVatRate,
    costsVatRate,
    revenueType,
    costsType,
    isStarter,
    meetsHourCriterion,
  ]);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    })
      .format(val)
      .replace('€', '€ ');

  return (
    <div className="min-w-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT: Inputs & Controls */}
        <div className="lg:col-span-5 min-w-0">
          <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5 sm:p-6 space-y-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#24242B]">
              <h3 className="text-base font-semibold text-[#FAFAFA]">Jouw cijfers</h3>
              <button
                type="button"
                onClick={() => {
                  setRevenueInput(100000);
                  setCostsInput(15000);
                  setRevenueVatRate(21);
                  setCostsVatRate(21);
                  setRevenueType('ex');
                  setCostsType('ex');
                }}
                aria-label="Reset waarden van historisch rekenmodel"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-md border border-[#24242B] text-xs font-medium text-[#A1A1AA] hover:text-white hover:border-[#3F3F46] cursor-pointer"
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            {/* Period switcher */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-md bg-[#16161A] border border-[#24242B]">
              {['month', 'year'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={inputMode === mode}
                  onClick={() => setInputMode(mode)}
                  className={`min-h-[44px] rounded text-sm font-medium transition-colors cursor-pointer ${
                    inputMode === mode
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {mode === 'month' ? 'Maand' : 'Jaar'}
                </button>
              ))}
            </div>

            <div className="space-y-6">
              <InputGroupVat
                label={`Factuur totaal (${inputMode === 'year' ? 'Jaar' : 'Maand'})`}
                value={revenueInput}
                onChange={setRevenueInput}
                vatRate={revenueVatRate}
                onVatChange={setRevenueVatRate}
                inputType={revenueType}
                onInputTypeChange={setRevenueType}
                max={inputMode === 'year' ? 300000 : 30000}
                step={inputMode === 'year' ? 1000 : 100}
              />

              <InputGroupVat
                label="Bedrijfskosten totaal"
                value={costsInput}
                onChange={setCostsInput}
                vatRate={costsVatRate}
                onVatChange={setCostsVatRate}
                inputType={costsType}
                onInputTypeChange={setCostsType}
                max={inputMode === 'year' ? 150000 : 15000}
                step={100}
              />
            </div>

            {/* Deductions toggles */}
            <div className="space-y-3 pt-5 border-t border-[#24242B]">
              <ToggleItem
                active={meetsHourCriterion}
                onClick={() => setMeetsHourCriterion(!meetsHourCriterion)}
                label="Urencriterium"
                sub="1225+ uur gewerkt (voor zelfstandigenaftrek)"
              />
              <ToggleItem
                active={isStarter}
                onClick={() => setIsStarter(!isStarter)}
                label="Startersaftrek"
                sub="Eerste 3 jaar (extra belastingvoordeel)"
                disabled={!meetsHourCriterion}
              />
            </div>
          </div>
        </div>

        {/* RIGHT: Results */}
        <div className="lg:col-span-7 min-w-0 space-y-5">
          <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5 sm:p-6 space-y-6">
            <div>
              <p className="text-xs font-mono text-[#60A5FA]">Historisch rekenmodel · 2025</p>
              <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                Uitkomst van het historische model
              </h3>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#24242B]">
              <div className="font-mono tabular text-3xl sm:text-4xl font-bold text-[#FAFAFA] break-words">
                <AnimatedValue value={results.netAnnual} />
              </div>
              <div className="text-left sm:text-right">
                <span className="block font-mono tabular text-xl font-semibold text-[#FBBF24]">
                  {Math.round(results.taxPressureProfit)}%
                </span>
                <span className="block text-xs text-[#A1A1AA]">Belastingdruk op winst</span>
              </div>
            </div>

            {/* Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard
                label="Omzet (excl. btw)"
                value={results.annualRevenueEx / 12}
                sub="Per maand"
              />
              <StatCard
                label="Netto besteedbaar"
                value={results.netMonthly}
                sub="Per maand"
                accent="positive"
              />
              <StatCard label="Netto per week" value={results.netWeekly} />
              <StatCard
                label="Netto per uur"
                value={results.netHourly}
                sub="Op basis van 40 u/wk"
              />
            </div>

            {/* BTW saldo */}
            <div className="p-4 rounded-lg bg-[#16161A] border border-[#24242B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-[#A1A1AA]">Btw-aangifte (saldo)</div>
                <div className="text-xs text-[#A1A1AA] mt-0.5">
                  Ontvangen +{formatCurrency(results.annualRevenueVat)} · Betaald −
                  {formatCurrency(results.annualCostsVat)}
                </div>
              </div>
              <div className="sm:text-right">
                <div
                  className={`font-mono tabular text-lg font-semibold ${
                    results.netVatPayable >= 0 ? 'text-[#FAFAFA]' : 'text-[#4ADE80]'
                  }`}
                >
                  {formatCurrency(results.netVatPayable)}
                </div>
                <div className="text-xs text-[#A1A1AA]">
                  {results.netVatPayable >= 0
                    ? 'Te betalen (per jaar)'
                    : 'Te ontvangen (per jaar)'}
                </div>
              </div>
            </div>

            {/* Reserveringsadvies */}
            <div className="p-4 sm:p-5 rounded-lg bg-[#16161A] border border-[#2E3A59] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-semibold text-[#FAFAFA]">Zet maandelijks apart</h4>
                <p className="text-xs font-mono text-[#60A5FA] mt-1">
                  ≈ {Math.round(results.taxPressureRevenue)}% van je factuurtotaal
                </p>
              </div>
              <div className="sm:text-right">
                <div className="font-mono tabular text-2xl sm:text-3xl font-bold text-[#FAFAFA]">
                  {formatCurrency(results.reservationTotal / 12)}
                </div>
                <div className="text-xs text-[#A1A1AA]">Inkomstenbelasting + Zvw + btw</div>
              </div>
            </div>
          </div>

          {/* Specification */}
          <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5 sm:p-6 space-y-4">
            <h4 className="text-base font-semibold text-[#FAFAFA]">
              De berekening (inkomstenbelasting)
            </h4>

            <div className="divide-y divide-[#24242B]">
              <SpecRow label="Omzet (excl. btw)" val={results.annualRevenueEx} isMain />
              <SpecRow label="Bedrijfskosten (excl. btw)" val={-results.annualCostsEx} />
              <SpecRow label="Winst uit onderneming" val={results.profit} isMain />
              <SpecRow
                label="Zelfstandigen- & startersaftrek"
                val={-results.deductions}
                tone="accent"
              />
              <SpecRow
                label="MKB-winstvrijstelling (12,7%)"
                val={-results.mkbAmount}
                tone="accent"
              />
              <SpecRow
                label="Inkomstenbelasting (box 1)"
                val={-results.finalIncomeTax}
                tone="tax"
              />
              <SpecRow label="Zvw-bijdrage (zorg)" val={-results.zvw} tone="tax" />
            </div>

            <div className="pt-4 border-t border-[#24242B] flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm text-[#A1A1AA]">Onderaan de streep (per jaar)</span>
              <strong className="font-mono tabular text-2xl font-bold text-[#4ADE80]">
                {formatCurrency(results.netAnnual)}
              </strong>
            </div>

            <div className="pt-2">
              <button
                type="button"
                aria-expanded={showTaxInfo}
                onClick={() => setShowTaxInfo(!showTaxInfo)}
                className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
              >
                <span>Hoe werken de belastingboxen?</span>
                {showTaxInfo ? (
                  <ChevronUp size={16} aria-hidden="true" />
                ) : (
                  <ChevronDown size={16} aria-hidden="true" />
                )}
              </button>

              {showTaxInfo && (
                <div className="mt-3 space-y-2.5">
                  {[
                    {
                      box: 'Box 1',
                      title: 'Werk & woning',
                      desc: 'Hier valt jouw winst uit onderneming onder. Belast via een progressief tarief (36,97% tot 49,50%). Dit is waar deze tool zich op richt.',
                      active: true,
                    },
                    {
                      box: 'Box 2',
                      title: 'Aanmerkelijk belang',
                      desc: 'Belasting over inkomen uit een aanmerkelijk belang (minimaal 5% aandelen, bijv. in een bv). Niet van toepassing op een eenmanszaak.',
                      active: false,
                    },
                    {
                      box: 'Box 3',
                      title: 'Sparen & beleggen',
                      desc: 'Belasting over je vermogen (spaargeld, beleggingen, tweede woning) boven het heffingsvrij vermogen. Dit staat los van je bedrijfsinkomen.',
                      active: false,
                    },
                  ].map((item) => (
                    <div
                      key={item.box}
                      className={`p-3.5 rounded-md border text-sm ${
                        item.active
                          ? 'bg-[#16161A] border-[#2E3A59]'
                          : 'bg-[#111114] border-[#24242B]'
                      }`}
                    >
                      <div className="font-medium text-[#FAFAFA]">
                        <span className="font-mono text-[#60A5FA] mr-2">{item.box}</span>
                        {item.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const InputGroupVat = ({
  label,
  value,
  onChange,
  vatRate,
  onVatChange,
  inputType,
  onInputTypeChange,
  max,
  step,
}) => {
  let calculatedEx;
  let calculatedVat;
  if (inputType === 'incl') {
    calculatedEx = value / (1 + vatRate / 100);
    calculatedVat = value - calculatedEx;
  } else {
    calculatedEx = value;
    calculatedVat = value * (vatRate / 100);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="block text-sm font-medium text-[#FAFAFA]">{label}</span>
          <span className="block text-xs text-[#A1A1AA]">
            {inputType === 'incl'
              ? 'Wat er op je rekening komt (inclusief btw)'
              : 'Factuurbedrag (exclusief btw)'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex p-0.5 rounded-md bg-[#16161A] border border-[#24242B]">
          {[
            ['ex', 'Excl.'],
            ['incl', 'Incl.'],
          ].map(([key, text]) => (
            <button
              key={key}
              type="button"
              aria-pressed={inputType === key}
              onClick={() => onInputTypeChange(key)}
              className={`min-h-[44px] px-3 rounded text-xs font-medium transition-colors cursor-pointer ${
                inputType === key ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              {text}
            </button>
          ))}
        </div>

        <div className="inline-flex p-0.5 rounded-md bg-[#16161A] border border-[#24242B]">
          {[21, 9, 0].map((rate) => (
            <button
              key={rate}
              type="button"
              aria-pressed={vatRate === rate}
              onClick={() => onVatChange(rate)}
              className={`min-h-[44px] px-2.5 rounded text-xs font-mono tabular transition-colors cursor-pointer ${
                vatRate === rate ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              {rate}%
            </button>
          ))}
        </div>
      </div>

      <input
        type="number"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="fs-input font-mono tabular text-right text-lg font-semibold"
      />

      <input
        type="range"
        aria-label={`${label} schuifregelaar`}
        min="0"
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="fs-range"
      />

      <div className="flex justify-between text-xs font-mono tabular text-[#A1A1AA]">
        <span>Excl: € {Math.round(calculatedEx).toLocaleString('nl-NL')}</span>
        <span>Btw: € {Math.round(calculatedVat).toLocaleString('nl-NL')}</span>
      </div>
    </div>
  );
};

const AnimatedValue = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValue = useRef(value);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(value);
      prevValue.current = value;
      return;
    }

    const start = prevValue.current;
    const end = value;
    const duration = 200;
    let startTime = null;
    let rafId = 0;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.floor(ease * (end - start) + start));
      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(end);
      }
    };

    rafId = requestAnimationFrame(animate);
    prevValue.current = value;
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span>
      {new Intl.NumberFormat('nl-NL', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
      })
        .format(displayValue)
        .replace('€', '€ ')}
    </span>
  );
};

const StatCard = ({ label, value, sub, accent }) => (
  <div className="p-3.5 rounded-md bg-[#16161A] border border-[#24242B]">
    <div className="text-xs text-[#A1A1AA]">{label}</div>
    <div
      className={`mt-1.5 font-mono tabular text-base font-semibold break-words ${
        accent === 'positive' ? 'text-[#4ADE80]' : 'text-[#FAFAFA]'
      }`}
    >
      {new Intl.NumberFormat('nl-NL', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
      })
        .format(value)
        .replace('€', '€ ')}
    </div>
    {sub && <div className="text-[11px] text-[#A1A1AA] mt-0.5">{sub}</div>}
  </div>
);

const SpecRow = ({ label, val, isMain, tone }) => {
  const formatted = new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  })
    .format(Math.abs(val))
    .replace('€', '€ ');

  return (
    <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
      <span className={isMain ? 'font-semibold text-[#FAFAFA]' : 'text-[#D4D4D8]'}>{label}</span>
      <span
        className={`font-mono tabular whitespace-nowrap ${
          isMain ? 'font-semibold text-[#FAFAFA]' : ''
        } ${
          tone === 'accent'
            ? 'text-[#60A5FA]'
            : tone === 'tax'
              ? 'text-[#F87171]'
              : 'text-[#FAFAFA]'
        }`}
      >
        {val < 0 ? '− ' : ''}
        {formatted}
      </span>
    </div>
  );
};

const ToggleItem = ({ active, onClick, label, sub, disabled }) => (
  <button
    type="button"
    aria-pressed={active}
    disabled={disabled}
    onClick={onClick}
    className={`w-full min-h-[44px] flex items-center justify-between gap-3 p-3.5 rounded-md border text-left transition-colors cursor-pointer ${
      active
        ? 'bg-[#16161A] border-[#2E3A59] text-[#FAFAFA]'
        : 'bg-[#111114] border-[#24242B] text-[#D4D4D8] hover:border-[#3F3F46]'
    } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
  >
    <div className="min-w-0">
      <div className="text-sm font-medium text-[#FAFAFA]">{label}</div>
      <div className="text-xs text-[#A1A1AA] mt-0.5">{sub}</div>
    </div>
    <span className={`text-xs font-mono shrink-0 ${active ? 'text-[#60A5FA]' : 'text-[#71717A]'}`}>
      {active ? 'Aan' : 'Uit'}
    </span>
  </button>
);

export default Zzp;