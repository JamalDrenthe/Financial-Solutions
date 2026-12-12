import React, { useState, useMemo } from 'react';
import { Calculator, TrendingUp, Home, Wallet, RotateCcw, ArrowRight } from 'lucide-react';

export default function App() {
  const [startCapital, setStartCapital] = useState(25000);
  const [costPerHouse, setCostPerHouse] = useState(7000);
  const [revenuePerHouse, setRevenuePerHouse] = useState(6000); // 4 kamers * (750 huur + 750 borg)
  const [monthlyRentPerRoom, setMonthlyRentPerRoom] = useState(750);
  const [roomsPerHouse, setRoomsPerHouse] = useState(4);

  // Auto-update revenue when rooms or rent change
  const handleRentOrRoomsChange = (rooms, rent) => {
    setRoomsPerHouse(rooms);
    setMonthlyRentPerRoom(rent);
    setRevenuePerHouse(rooms * (rent * 2)); // rent + deposit
  };

  const simulation = useMemo(() => {
    let balance = Number(startCapital);
    const cost = Number(costPerHouse);
    const revenue = Number(revenuePerHouse);
    
    let houses = 0;
    const steps = [];

    // Prevent infinite loop if revenue is somehow higher or equal to cost
    const maxIterations = 5000; 

    if (cost > 0 && balance >= cost) {
      while (balance >= cost && houses < maxIterations) {
        houses++;
        const prevBalance = balance;
        balance -= cost;
        balance += revenue;
        
        steps.push({
          house: houses,
          prevBalance: prevBalance,
          cost: cost,
          revenue: revenue,
          newBalance: balance
        });

        // Break early if we hit the infinite money glitch to save browser memory
        if (revenue >= cost) {
            break;
        }
      }
    }

    const monthlyGrossRent = houses * roomsPerHouse * monthlyRentPerRoom;
    const totalInvested = houses * cost;
    const infiniteGlitch = revenue >= cost && houses > 0;

    return { houses, balance, steps, monthlyGrossRent, totalInvested, infiniteGlitch };
  }, [startCapital, costPerHouse, revenuePerHouse, roomsPerHouse, monthlyRentPerRoom]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="legacy-module vastgoed-module">
      <div className="legacy-grid">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Controls / Inputs */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Wallet className="text-blue-500" size={20} />
                Jouw Invoer
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Startkapitaal (€)</label>
                  <input 
                    type="number" 
                    value={startCapital}
                    onChange={(e) => setStartCapital(e.target.value)}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                  />
                </div>
                
                <div className="pt-4 border-t border-slate-100">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Investering per woning (€)</label>
                  <p className="text-xs text-slate-500 mb-2">Sleutelgeld, borg eigenaar, inrichting, etc.</p>
                  <input 
                    type="number" 
                    value={costPerHouse}
                    onChange={(e) => setCostPerHouse(e.target.value)}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                  />
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Inkomsten per woning (Direct retour)</label>
                  <p className="text-xs text-slate-500 mb-2">Borg + 1e maand huur van huurders</p>
                  
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Kamers</label>
                      <input 
                        type="number" 
                        value={roomsPerHouse}
                        onChange={(e) => handleRentOrRoomsChange(Number(e.target.value), monthlyRentPerRoom)}
                        className="w-full p-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Huur p.k.</label>
                      <input 
                        type="number" 
                        value={monthlyRentPerRoom}
                        onChange={(e) => handleRentOrRoomsChange(roomsPerHouse, Number(e.target.value))}
                        className="w-full p-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-600">Direct retour:</span>
                    <span className="font-bold text-green-600">{formatCurrency(revenuePerHouse)}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <div className={`p-3 rounded-lg border flex justify-between items-center ${
                    costPerHouse - revenuePerHouse > 0 
                      ? 'bg-amber-50 border-amber-200' 
                      : 'bg-green-50 border-green-200'
                  }`}>
                    <span className="text-sm font-medium text-slate-700">Netto beslag per huis:</span>
                    <span className={`font-bold ${costPerHouse - revenuePerHouse > 0 ? 'text-amber-700' : 'text-green-700'}`}>
                      {formatCurrency(Math.max(0, costPerHouse - revenuePerHouse))}
                    </span>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Results / Dashboard */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <Home size={18} />
                  <span className="text-sm font-medium">Totaal Woningen</span>
                </div>
                <div className="text-4xl font-extrabold text-blue-600">
                  {simulation.infiniteGlitch ? 'Oneindig ∞' : simulation.houses}
                </div>
                {simulation.infiniteGlitch && <p className="text-xs text-green-600 mt-1">Je inkomsten zijn hoger dan je kosten!</p>}
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <RotateCcw size={18} />
                  <span className="text-sm font-medium">Eindsaldo Kas</span>
                </div>
                <div className="text-3xl font-bold text-slate-800">
                  {simulation.infiniteGlitch ? '∞' : formatCurrency(simulation.balance)}
                </div>
                <p className="text-xs text-slate-500 mt-1">Wat overblijft na {simulation.houses} woningen</p>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <TrendingUp size={18} />
                  <span className="text-sm font-medium">Huur (Bruto/mnd)</span>
                </div>
                <div className="text-3xl font-bold text-green-600">
                  {simulation.infiniteGlitch ? '∞' : formatCurrency(simulation.monthlyGrossRent)}
                </div>
                <p className="text-xs text-slate-500 mt-1">Structurele maandelijkse omzet</p>
              </div>
            </div>

            {/* Detailed Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-wrap gap-2 justify-between items-center bg-slate-50">
                <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-800">
                  <Calculator className="text-blue-500" size={20} />
                  Stap-voor-stap Simulatie
                </h2>
                <span className="text-sm font-medium text-slate-500 bg-slate-200 px-3 py-1 rounded-full">
                  Bruto flow: {formatCurrency(simulation.totalInvested)}
                </span>
              </div>
              
              <div className="legacy-table overflow-x-auto max-h-[500px] overflow-y-auto">
                <table aria-label="Vastgoedsimulatie per woning" className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white shadow-sm z-10">
                    <tr>
                      <th className="p-4 text-sm font-semibold text-slate-600 border-b">Huis Nr.</th>
                      <th className="p-4 text-sm font-semibold text-slate-600 border-b">Start Saldo</th>
                      <th className="p-4 text-sm font-semibold text-red-600 border-b">Investering</th>
                      <th className="p-4 text-sm font-semibold text-green-600 border-b">Retour (Borg+Huur)</th>
                      <th className="p-4 text-sm font-semibold text-blue-600 border-b">Nieuw Saldo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {simulation.steps.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-8 text-center text-slate-500">
                          Niet genoeg startkapitaal om de eerste woning te financieren.
                        </td>
                      </tr>
                    ) : (
                      simulation.steps.map((step, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-none">
                          <td className="p-4 font-medium text-slate-800">#{step.house}</td>
                          <td className="p-4 text-slate-600">{formatCurrency(step.prevBalance)}</td>
                          <td className="p-4 text-red-500">-{formatCurrency(step.cost)}</td>
                          <td className="p-4 text-green-600">+{formatCurrency(step.revenue)}</td>
                          <td className="p-4 font-bold text-blue-700 flex items-center gap-2">
                            <ArrowRight size={14} className="text-blue-300"/> 
                            {formatCurrency(step.newBalance)}
                          </td>
                        </tr>
                      ))
                    )}
                    {simulation.steps.length > 0 && !simulation.infiniteGlitch && (
                      <tr className="bg-slate-50">
                        <td colSpan="5" className="p-4 text-center text-sm font-medium text-slate-500">
                          Einde simulatie: Saldo ({formatCurrency(simulation.balance)}) is lager dan benodigde investering ({formatCurrency(costPerHouse)}).
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}