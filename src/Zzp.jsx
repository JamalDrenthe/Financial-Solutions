import React, { useState, useEffect, useRef } from 'react';
import { 
  Calculator, Wallet, TrendingDown, 
  Download, HelpCircle, Sun, Moon, 
  RefreshCcw, ArrowRight, PiggyBank,
  Info, ChevronDown, ChevronUp, Percent
} from 'lucide-react';

const App = () => {
  // --- State ---
  const darkMode = true;
  const [inputMode, setInputMode] = useState('year'); 
  
  // Inputs
  const [revenueInput, setRevenueInput] = useState(100000); 
  const [costsInput, setCostsInput] = useState(15000);      
  
  // BTW Instellingen
  const [revenueVatRate, setRevenueVatRate] = useState(21); // 21, 9, or 0
  const [costsVatRate, setCostsVatRate] = useState(21);
  const [revenueType, setRevenueType] = useState('ex');   // 'ex' (default for business logic usually) or 'incl'
  const [costsType, setCostsType] = useState('ex');       // 'ex' or 'incl'
  
  const [isStarter, setIsStarter] = useState(false);
  const [meetsHourCriterion, setMeetsHourCriterion] = useState(true);
  const [showTaxInfo, setShowTaxInfo] = useState(false);

  // --- Constants (Estimates 2025) ---
  const ZELFSTANDIGENAFTREK = 2470;
  const STARTERSAFTREK = 2123;
  const MKB_WINSTVRIJSTELLING = 0.127;
  const ZVW_PERCENTAGE = 0.0545;
  const ZVW_MAX_INKOMEN = 71624; 
  const SCHIJF_1_GRENS = 76817;
  const TARIEF_1 = 0.3697;
  const TARIEF_2 = 0.4950;

  // --- Calculation Logic ---
  const [results, setResults] = useState({
    annualRevenueEx: 0,
    annualRevenueVat: 0,
    annualCostsEx: 0,
    annualCostsVat: 0,
    netVatPayable: 0, // BTW Te betalen per jaar
    
    profit: 0,
    deductions: 0,
    mkbAmount: 0,
    taxableIncome: 0,
    finalIncomeTax: 0,
    zvw: 0,
    totalIncomeTaxAndZvw: 0, // Alleen inkomstenbelasting + zvw
    
    netAnnual: 0,
    netMonthly: 0,
    netWeekly: 0,
    netHourly: 0,
    
    reservationTotal: 0, // Tax + Zvw + Net Vat
    taxPressureProfit: 0, 
    taxPressureRevenue: 0 
  });

  useEffect(() => {
    // 1. Normalize inputs to Annual amounts
    const rawRevenue = inputMode === 'year' ? revenueInput : revenueInput * 12;
    const rawCosts = inputMode === 'year' ? costsInput : costsInput * 12;

    // 2. Calculate Ex-VAT and VAT amounts based on Type (Incl/Ex)
    let annualRevenueEx, annualRevenueVat, annualRevenueTotal;
    
    if (revenueType === 'incl') {
        // Input is INCLUSIVE. Extract VAT.
        annualRevenueEx = rawRevenue / (1 + revenueVatRate / 100);
        annualRevenueVat = rawRevenue - annualRevenueEx;
        annualRevenueTotal = rawRevenue;
    } else {
        // Input is EXCLUSIVE. Add VAT.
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

    // 3. Profit Calculation (Uses Ex-VAT amounts!)
    const profit = Math.max(0, annualRevenueEx - annualCostsEx);

    // 4. Deductions
    let deductions = 0;
    if (meetsHourCriterion) {
      deductions += ZELFSTANDIGENAFTREK;
      if (isStarter) deductions += STARTERSAFTREK;
    }
    
    const profitAfterDeductions = Math.max(0, profit - deductions);
    const mkbAmount = profitAfterDeductions * MKB_WINSTVRIJSTELLING;
    const taxableIncome = profitAfterDeductions - mkbAmount;

    // 5. Tax Calculation
    let rawTax = 0;
    if (taxableIncome <= SCHIJF_1_GRENS) {
      rawTax = taxableIncome * TARIEF_1;
    } else {
      rawTax = (SCHIJF_1_GRENS * TARIEF_1) + ((taxableIncome - SCHIJF_1_GRENS) * TARIEF_2);
    }

    // Heffingskortingen
    let aHK = 0;
    if (taxableIncome < 24812) aHK = 3362;
    else if (taxableIncome < 76817) aHK = 3362 - (0.0668 * (taxableIncome - 24812));
    
    let arbeidskorting = 0;
    if (taxableIncome < 11000) arbeidskorting = taxableIncome * 0.08;
    else if (taxableIncome < 23000) arbeidskorting = 880 + (taxableIncome - 11000) * 0.29;
    else if (taxableIncome < 39000) arbeidskorting = 4400 + (taxableIncome - 23000) * 0.03;
    else if (taxableIncome < 120000) arbeidskorting = 5532 - (0.0651 * (taxableIncome - 39000));
    
    const totalKorting = Math.max(0, aHK + arbeidskorting);
    const finalIncomeTax = Math.max(0, rawTax - totalKorting);
    const zvw = Math.min(profitAfterDeductions, ZVW_MAX_INKOMEN) * ZVW_PERCENTAGE;

    const totalIncomeTaxAndZvw = finalIncomeTax + zvw;
    const netAnnual = profit - totalIncomeTaxAndZvw;

    // Reservation advice: Income Tax + Zvw + The VAT you hold
    // Note: Use annualRevenueTotal for pressure calculation on "what comes in bank"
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
      netHourly: netAnnual / (40 * 52), // Based on 40h work week
      
      reservationTotal,
      
      taxPressureProfit: profit > 0 ? (totalIncomeTaxAndZvw / profit) * 100 : 0,
      taxPressureRevenue: annualRevenueTotal > 0 ? (reservationTotal / annualRevenueTotal) * 100 : 0
    });
  }, [inputMode, revenueInput, costsInput, revenueVatRate, costsVatRate, revenueType, costsType, isStarter, meetsHourCriterion]);

  const formatCurrency = (val) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val).replace('€', '€ ');

  return (
    <div className={"legacy-module zzp-original"}>
      
      <div className="legacy-grid grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* LEFT: Inputs & Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/40'} p-6 md:p-8 rounded-[2rem] border transition-all`}>
            
            {/* Header Left */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/30">
                  <Calculator size={20} strokeWidth={2.5} />
                </div>
                <h3 className="text-xl font-semibold tracking-tight">Jouw cijfers</h3>
              </div>
              <button 
                onClick={() => {
                  setRevenueInput(100000); 
                  setCostsInput(15000); 
                  setRevenueVatRate(21); 
                  setCostsVatRate(21);
                  setRevenueType('ex');
                  setCostsType('ex');
                }}
                className={`p-2 rounded-xl transition-colors ${darkMode ? 'hover:bg-slate-800 text-slate-500' : 'hover:bg-slate-100 text-slate-400'}`}
                title="Reset waarden"
              >
                <RefreshCcw size={16} strokeWidth={2.5} />
              </button>
            </div>

            <div className="space-y-8">
              {/* Input Mode Toggle */}
              <div className="flex justify-center">
                 <div className={`inline-flex p-1 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  {['month', 'year'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setInputMode(mode)}
                      className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${inputMode === mode ? (darkMode ? 'bg-slate-700 text-white shadow-sm' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-400 hover:text-slate-500'}`}
                    >
                      {mode === 'month' ? 'Maand' : 'Jaar'}
                    </button>
                  ))}
                 </div>
              </div>

              {/* Enhanced Inputs with VAT logic */}
              <div className="space-y-8">
                <InputGroupVat 
                  label={`Factuur Totaal (${inputMode === 'year' ? 'Jaar' : 'Maand'})`}
                  value={revenueInput}
                  onChange={setRevenueInput}
                  vatRate={revenueVatRate}
                  onVatChange={setRevenueVatRate}
                  inputType={revenueType}
                  onInputTypeChange={setRevenueType}
                  max={inputMode === 'year' ? 300000 : 30000}
                  step={inputMode === 'year' ? 1000 : 100}
                  darkMode={darkMode}
                  color="indigo"
                />

                <InputGroupVat 
                  label="Bedrijfskosten Totaal"
                  value={costsInput}
                  onChange={setCostsInput}
                  vatRate={costsVatRate}
                  onVatChange={setCostsVatRate}
                  inputType={costsType}
                  onInputTypeChange={setCostsType}
                  max={inputMode === 'year' ? 150000 : 15000}
                  step={100}
                  darkMode={darkMode}
                  color="rose"
                />
              </div>

              {/* Clean Toggles */}
              <div className={`space-y-4 pt-8 border-t ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                <ToggleItem 
                  active={meetsHourCriterion} 
                  onClick={() => setMeetsHourCriterion(!meetsHourCriterion)}
                  label="Urencriterium"
                  sub="1225+ uur gewerkt (voor zelfstandigenaftrek)"
                  darkMode={darkMode}
                />
                <ToggleItem 
                  active={isStarter} 
                  onClick={() => setIsStarter(!isStarter)}
                  label="Startersaftrek"
                  sub="Eerste 3 jaar (extra belastingvoordeel)"
                  disabled={!meetsHourCriterion}
                  darkMode={darkMode}
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Results & Dashboard */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Netto Hero */}
          <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xl shadow-slate-200/40'} p-8 md:p-10 rounded-[2.5rem] border relative overflow-hidden transition-all`}>
            
            {/* Top Row: Title + Actions */}
            <div className="flex justify-between items-start mb-8 md:mb-12">
              <div>
                <span className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-2 block">Jouw resultaat</span>
                <h2 className={`text-2xl md:text-4xl font-black tracking-tight leading-none ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  Uitkomst van het historische model
                </h2>
              </div>

            </div>

            {/* Big Number & Tax Badge */}
            <div className="flex flex-col md:flex-row items-baseline gap-6 mb-12">
              <div className="legacy-amount font-semibold tracking-tight">
                <AnimatedValue value={results.netAnnual} />
              </div>
              
              {/* High Impact Tax Badge */}
              <div className="flex flex-col justify-center">
                 <div className={`px-5 py-3 rounded-2xl border-2 flex flex-col items-center justify-center ${darkMode ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-amber-50 border-amber-100 text-amber-600'}`}>
                    <span className="text-3xl font-black">{Math.round(results.taxPressureProfit)}%</span>
                    <span className="text-[10px] font-bold uppercase tracking-wide opacity-80">Belastingdruk</span>
                 </div>
              </div>
            </div>

            {/* Matrix Resultaten: The Story (Bruto -> Netto) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
              <StatCard 
                label="Omzet (excl. BTW)" 
                value={results.annualRevenueEx / 12} 
                variant="gross"
                sub="Per maand"
                darkMode={darkMode} 
              />
              <StatCard 
                label="Netto besteedbaar" 
                value={results.netMonthly} 
                variant="net"
                sub="Per maand"
                darkMode={darkMode} 
              />
              <StatCard 
                label="Netto per week" 
                value={results.netWeekly} 
                darkMode={darkMode} 
              />
              <StatCard 
                label="Netto per uur" 
                value={results.netHourly} 
                darkMode={darkMode} 
                tooltip="Berekend op basis van een 40-urige werkweek (2080 uur per jaar)."
              />
            </div>

            {/* BTW Dashboard Row */}
            <div className={`mb-10 p-5 rounded-2xl border flex flex-col md:flex-row justify-between items-center gap-4 ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-indigo-100 text-indigo-600 dark:bg-slate-700 dark:text-indigo-400 rounded-lg">
                    <Percent size={20} />
                 </div>
                 <div>
                    <div className={`text-xs font-bold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>BTW Aangifte (Saldo)</div>
                    <div className={`text-sm ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Wordt verrekend met Belastingdienst</div>
                 </div>
              </div>
              
              <div className="flex items-center gap-6 text-right">
                <div className="hidden md:block">
                  <div className={`text-xs font-bold ${darkMode ? 'text-indigo-300' : 'text-indigo-600'}`}>+ {formatCurrency(results.annualRevenueVat)}</div>
                  <div className={`text-[10px] uppercase ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Ontvangen BTW</div>
                </div>
                <div className="hidden md:block">
                  <div className={`text-xs font-bold ${darkMode ? 'text-rose-300' : 'text-rose-600'}`}>- {formatCurrency(results.annualCostsVat)}</div>
                  <div className={`text-[10px] uppercase ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Betaalde BTW</div>
                </div>
                <div className={`pl-6 border-l ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                   <div className={`text-xl font-black ${results.netVatPayable >= 0 ? (darkMode ? 'text-white' : 'text-slate-900') : 'text-emerald-500'}`}>
                     {formatCurrency(results.netVatPayable)}
                   </div>
                   <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                     {results.netVatPayable >= 0 ? 'Te Betalen (per jaar)' : 'Te Ontvangen (per jaar)'}
                   </div>
                </div>
              </div>
            </div>

            {/* Reserveringsadvies Card (Includes VAT now!) */}
            <div className={`p-6 md:p-8 rounded-[2rem] border-2 flex flex-col md:flex-row items-center justify-between gap-6 transition-all relative overflow-hidden ${darkMode ? 'bg-indigo-950/30 border-indigo-500/30' : 'bg-indigo-50 border-indigo-100'}`}>
               <div className={`absolute -right-10 -top-10 w-40 h-40 rounded-full opacity-10 blur-3xl ${darkMode ? 'bg-indigo-400' : 'bg-indigo-600'}`} />
               
              <div className="flex items-start gap-5 relative z-10">
                <div className="p-3.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/40 mt-1">
                  <PiggyBank size={24} strokeWidth={2} />
                </div>
                <div>
                  <h3 className={`text-lg font-bold mb-1 ${darkMode ? 'text-indigo-200' : 'text-indigo-900'}`}>Zet maandelijks apart</h3>
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold border ${darkMode ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300' : 'bg-indigo-100 border-indigo-200 text-indigo-700'}`}>
                    ≈ {Math.round(results.taxPressureRevenue)}% van je factuurtotaal
                  </div>
                </div>
              </div>
              <div className="text-right relative z-10">
                <div className={`text-3xl md:text-4xl font-black ${darkMode ? 'text-white' : 'text-indigo-900'}`}>
                   {formatCurrency(results.reservationTotal / 12)}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">Inkomstenbelasting + Zvw + BTW</div>
              </div>
            </div>

          </div>

          {/* Interactive Specification with Tax Info Toggle */}
          <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-8 md:p-10 rounded-[2.5rem] border`}>
            <div className="flex items-center gap-3 mb-8">
              <div className={`p-2 rounded-lg ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                <TrendingDown className={darkMode ? 'text-slate-400' : 'text-slate-500'} size={20} />
              </div>
              <h3 className="text-lg font-black">De berekening (Inkomstenbelasting)</h3>
            </div>
            
            <div className="space-y-1">
              <InteractiveSpecRow 
                 label="Omzet (Excl. BTW)" 
                 val={results.annualRevenueEx} 
                 isMain 
                 darkMode={darkMode} 
                 tooltip="Inkomstenbelasting wordt altijd berekend over bedragen exclusief BTW."
              />
              <InteractiveSpecRow label="Bedrijfskosten (Excl. BTW)" val={-results.annualCostsEx} isDeduction={false} isTax={false} darkMode={darkMode} />
              <div className={`h-px my-2 mx-4 ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
              <InteractiveSpecRow label="Winst uit onderneming" val={results.profit} isMain darkMode={darkMode} />
              
              <InteractiveSpecRow 
                label="Zelfstandigen- & Startersaftrek" 
                val={-results.deductions} 
                isDeduction 
                tooltip="Vaste korting voor ondernemers die voldoen aan het urencriterium." 
                darkMode={darkMode} 
              />
              <InteractiveSpecRow 
                label="MKB-Winstvrijstelling (12,7%)" 
                val={-results.mkbAmount} 
                isDeduction 
                tooltip="Een belastingvrije voet van 12,7% over je winst na aftrekposten." 
                darkMode={darkMode} 
              />
              <div className={`h-px my-6 mx-4 ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
              <InteractiveSpecRow 
                label="Inkomstenbelasting (Box 1)" 
                val={-results.finalIncomeTax} 
                isTax 
                tooltip="Progressieve belasting (36.97% tot 49.50%) minus heffingskortingen." 
                darkMode={darkMode} 
              />
              <InteractiveSpecRow 
                label="Zvw bijdrage (Zorg)" 
                val={-results.zvw} 
                isTax 
                tooltip="Verplichte bijdrage voor de Zorgverzekeringswet (5.45% in 2025)." 
                darkMode={darkMode} 
              />
              <div className="flex justify-between items-center mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 px-4">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Onderaan de streep</div>
                  <div className="text-3xl md:text-4xl font-black text-emerald-500 tracking-tight">{formatCurrency(results.netAnnual)}</div>
                </div>
              </div>

              {/* Collapsible Tax Info Section */}
              <div className="mt-8 pt-4">
                <button 
                  onClick={() => setShowTaxInfo(!showTaxInfo)}
                  className={`flex items-center gap-2 text-sm font-bold transition-colors mx-4 ${darkMode ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-600 hover:text-indigo-700'}`}
                >
                  <Info size={16} />
                  <span>Hoe werken de belastingboxen?</span>
                  {showTaxInfo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {showTaxInfo && (
                  <div className={`mt-4 mx-4 p-5 rounded-2xl grid gap-3 text-sm ${darkMode ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                    <TaxBoxRow 
                      box="1" 
                      title="Werk & Woning" 
                      desc="Hier valt jouw winst uit onderneming onder. Belast via een progressief tarief (37% - 49.5%). Dit is waar deze tool zich op richt." 
                      active 
                      darkMode={darkMode}
                    />
                    <TaxBoxRow 
                      box="2" 
                      title="Aanmerkelijk Belang" 
                      desc="Belasting over inkomen uit een aanmerkelijk belang (minimaal 5% aandelen, bijv. in een BV). Niet van toepassing op een eenmanszaak." 
                      darkMode={darkMode}
                    />
                    <TaxBoxRow 
                      box="3" 
                      title="Sparen & Beleggen" 
                      desc="Belasting over je vermogen (spaargeld, beleggingen, tweede woning) boven het heffingsvrij vermogen. Dit staat los van je bedrijfsinkomen." 
                      darkMode={darkMode}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// --- Sub-components ---

// Updated Input Group with Type Toggle
const InputGroupVat = ({ label, value, onChange, vatRate, onVatChange, inputType, onInputTypeChange, max, step, darkMode, color }) => {
  // Helper to calculate visuals dynamically based on type
  let calculatedEx, calculatedVat;
  
  if (inputType === 'incl') {
     calculatedEx = value / (1 + vatRate/100);
     calculatedVat = value - calculatedEx;
  } else {
     calculatedEx = value;
     calculatedVat = value * (vatRate/100);
  }

  // Visual total width reference (Ex + Vat)
  const total = calculatedEx + calculatedVat;
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end">
        <div>
          <label className={`text-xs font-bold uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{label}</label>
          <p className={`text-[10px] font-medium mt-0.5 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
             {inputType === 'incl' ? 'Wat er op je rekening komt (Inclusief)' : 'Factuurbedrag (Exclusief BTW)'}
          </p>
        </div>
        
        {/* Toggle Group */}
        <div className="flex flex-col items-end gap-2">
            {/* Ex/Incl Switch */}
            <div className={`flex rounded-lg p-0.5 ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <button
                onClick={() => onInputTypeChange('ex')}
                className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${inputType === 'ex' ? (darkMode ? 'bg-slate-600 text-white' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-400'}`}
              >
                Excl.
              </button>
              <button
                onClick={() => onInputTypeChange('incl')}
                className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${inputType === 'incl' ? (darkMode ? 'bg-slate-600 text-white' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-400'}`}
              >
                Incl.
              </button>
            </div>
            
            {/* Rate Switch */}
            <div className={`flex rounded-lg p-0.5 ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                {[21, 9, 0].map(rate => (
                <button
                    key={rate}
                    onClick={() => onVatChange(rate)}
                    className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${vatRate === rate ? (darkMode ? 'bg-slate-600 text-white' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-400'}`}
                >
                    {rate}%
                </button>
                ))}
            </div>
        </div>
      </div>
      
      <div className="relative group">
        <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold transition-colors ${darkMode ? 'text-slate-600 group-focus-within:text-indigo-500' : 'text-slate-300 group-focus-within:text-indigo-600'}`}>€</span>
        <input 
          type="number"
          aria-label={label}
          value={value} 
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-full pl-10 pr-4 py-4 rounded-2xl font-black text-2xl text-right border-2 transition-all outline-none ${darkMode ? 'bg-slate-950 border-slate-800 focus:border-indigo-500 text-white' : 'bg-slate-50 border-slate-100 focus:border-indigo-600 text-slate-900 focus:bg-white focus:shadow-lg focus:shadow-indigo-500/10'}`}
        />
        {/* Inline VAT Calc Display */}
        <div className={`absolute right-4 bottom-2 text-[10px] font-bold pointer-events-none transition-opacity ${value > 0 ? 'opacity-100' : 'opacity-0'} ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
           {Math.round(calculatedVat)} BTW
        </div>
      </div>

      {/* Range Slider */}
      <input 
        type="range" aria-label={label + " schuifregelaar"} min="0" max={max} step={step}
        value={value} onChange={(e) => onChange(Number(e.target.value))}
        className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer ${darkMode ? `bg-slate-800 accent-${color}-500` : `bg-slate-200 accent-${color}-600`}`}
      />

      {/* Explicit Split Visual */}
      <div className="flex gap-1 h-1.5 w-full rounded-full overflow-hidden opacity-50">
         <div style={{width: `${(calculatedEx/total)*100}%`}} className={`bg-${color}-500/50`} />
         <div style={{width: `${(calculatedVat/total)*100}%`}} className="bg-slate-400/50" />
      </div>
      <div className="flex justify-between text-[10px] font-medium text-slate-400">
         <span>Excl: €{Math.round(calculatedEx)}</span>
         <span>BTW: €{Math.round(calculatedVat)}</span>
      </div>
    </div>
  );
};

const TaxBoxRow = ({ box, title, desc, active, darkMode }) => (
  <div className={`flex gap-4 p-3 rounded-xl transition-all ${active ? (darkMode ? 'bg-indigo-500/20 border border-indigo-500/30' : 'bg-white shadow-sm border border-indigo-100') : 'opacity-70 grayscale'}`}>
    <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-black ${active ? 'bg-indigo-600 text-white' : (darkMode ? 'bg-slate-700 text-slate-400' : 'bg-slate-200 text-slate-500')}`}>
      {box}
    </div>
    <div>
      <div className={`font-bold mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{title}</div>
      <div className={`text-xs leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{desc}</div>
    </div>
  </div>
);

const ActionButton = ({ icon, onClick, darkMode }) => (
  <button 
    onClick={onClick}
    className={`p-3 rounded-xl border transition-all ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'}`}
  >
    {icon}
  </button>
);

const AnimatedValue = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValue = useRef(value);

  useEffect(() => {
    const start = prevValue.current;
    const end = value;
    const duration = 800; 
    let startTime = null;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      
      const current = Math.floor(ease * (end - start) + start);
      setDisplayValue(current);
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
    prevValue.current = value;
  }, [value]);

  return <span>{new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(displayValue).replace('€', '€ ')}</span>;
};

// StatCard Updated with Tooltip Support
const StatCard = ({ label, value, variant = 'default', sub, darkMode, tooltip }) => {
  let bgStyle = '';
  let textStyle = '';
  let borderStyle = '';
  let labelStyle = 'text-slate-500';

  if (variant === 'gross') {
    bgStyle = darkMode ? 'bg-slate-800' : 'bg-indigo-50';
    borderStyle = darkMode ? 'border-slate-700' : 'border-indigo-100';
    textStyle = darkMode ? 'text-indigo-300' : 'text-indigo-900';
    labelStyle = darkMode ? 'text-indigo-400/60' : 'text-indigo-600/70';
  } else if (variant === 'net') {
    bgStyle = darkMode ? 'bg-emerald-900/20' : 'bg-emerald-50';
    borderStyle = darkMode ? 'border-emerald-500/30' : 'border-emerald-200';
    textStyle = darkMode ? 'text-emerald-400' : 'text-emerald-700';
    labelStyle = darkMode ? 'text-emerald-400/60' : 'text-emerald-600/70';
  } else {
    bgStyle = darkMode ? 'bg-slate-800' : 'bg-slate-50';
    borderStyle = darkMode ? 'border-slate-700' : 'border-slate-100';
    textStyle = darkMode ? 'text-white' : 'text-slate-900';
    labelStyle = darkMode ? 'text-slate-500' : 'text-slate-500';
  }

  return (
    <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between h-full relative group/card ${bgStyle} ${borderStyle}`}>
      
      {/* Tooltip Icon & Overlay */}
      {tooltip && (
        <div className="absolute top-2 right-2 z-20">
             <Info 
                size={14} 
                className={`cursor-help transition-colors ${darkMode ? 'text-slate-500 hover:text-indigo-400' : 'text-slate-400 hover:text-indigo-600'}`} 
             />
             <div className="absolute right-0 bottom-full mb-2 w-48 p-3 rounded-xl bg-slate-900 text-white text-[11px] font-medium shadow-xl opacity-0 invisible group-hover/card:opacity-100 group-hover/card:visible transition-all duration-200 z-30 pointer-events-none">
                {tooltip}
                <div className="absolute bottom-[-4px] right-1 w-2 h-2 bg-slate-900 rotate-45"></div>
             </div>
        </div>
      )}

      <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${labelStyle}`}>
        {label}
      </div>
      <div>
        <div className={`text-lg font-black truncate ${textStyle}`}>
          {new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value).replace('€', '€ ')}
        </div>
        {sub && <div className={`text-[10px] font-medium opacity-60 mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{sub}</div>}
      </div>
    </div>
  );
};

const InteractiveSpecRow = ({ label, val, isDeduction, isTax, isMain, tooltip, darkMode }) => (
  <div className={`group flex justify-between items-center py-2.5 px-4 rounded-xl transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-default`}>
    <div className="flex items-center gap-2 relative">
      <span className={`text-sm ${isMain ? 'font-black text-base' : darkMode ? 'text-slate-400' : 'text-slate-600 font-medium'}`}>{label}</span>
      {tooltip && (
        <div className="relative group/tooltip">
          <HelpCircle size={14} className="text-slate-300 cursor-help group-hover/tooltip:text-indigo-500 transition-colors" />
          <div className="absolute left-0 bottom-full mb-3 hidden group-hover/tooltip:block w-64 bg-slate-900 text-white text-xs p-3 rounded-xl z-30 border border-slate-700 shadow-2xl font-medium leading-relaxed">
            {tooltip}
          </div>
        </div>
      )}
    </div>
    <span className={`font-mono text-sm tracking-tight ${isMain ? 'font-black text-base' : 'font-bold'} ${isDeduction ? 'text-indigo-500' : isTax ? 'text-rose-500' : (darkMode ? 'text-white' : 'text-slate-900')}`}>
      {isDeduction || isTax ? '-' : ''} {new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Math.abs(val)).replace('€', '€ ')}
    </span>
  </div>
);

const ToggleItem = ({ active, onClick, label, sub, disabled, darkMode }) => (
  <div 
    className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer select-none ${active ? (darkMode ? 'bg-indigo-900/20 border-indigo-500/50' : 'bg-indigo-50 border-indigo-200') : (darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 hover:border-slate-200')} ${disabled ? 'opacity-30 pointer-events-none' : ''}`}
    onClick={onClick}
  >
    <div className="flex items-center gap-4">
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${active ? 'border-indigo-500 bg-indigo-500' : 'border-slate-300'}`}>
          {active && <div className="w-2 h-2 bg-white rounded-full" />}
        </div>
        <div>
          <div className={`text-sm font-bold ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>{label}</div>
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">{sub}</div>
        </div>
    </div>
  </div>
);

export default App;