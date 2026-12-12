import React, { useState, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';

export default function Vastgoed() {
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
          prevBalance,
          cost,
          revenue,
          newBalance: balance,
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
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const netPerHouse = Math.max(0, costPerHouse - revenuePerHouse);

  return (
    <div className="min-w-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls / Inputs */}
        <div className="lg:col-span-4 min-w-0">
          <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5 space-y-5">
            <h3 className="text-base font-semibold text-[#FAFAFA]">Jouw invoer</h3>

            <div className="space-y-4">
              <label className="block text-sm text-[#D4D4D8]">
                Startkapitaal (€)
                <input
                  type="number"
                  value={startCapital}
                  onChange={(e) => setStartCapital(e.target.value)}
                  className="fs-input font-mono tabular mt-1.5"
                />
              </label>

              <div className="pt-4 border-t border-[#24242B]">
                <label className="block text-sm text-[#D4D4D8]">
                  Investering per woning (€)
                  <span className="block text-xs text-[#A1A1AA] mt-0.5">
                    Sleutelgeld, borg eigenaar, inrichting, etc.
                  </span>
                  <input
                    type="number"
                    value={costPerHouse}
                    onChange={(e) => setCostPerHouse(e.target.value)}
                    className="fs-input font-mono tabular mt-2"
                  />
                </label>
              </div>

              <div className="pt-4 border-t border-[#24242B] space-y-3">
                <div>
                  <span className="block text-sm text-[#D4D4D8]">
                    Inkomsten per woning (direct retour)
                  </span>
                  <span className="block text-xs text-[#A1A1AA] mt-0.5">
                    Borg + 1e maand huur van huurders
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs text-[#A1A1AA]">
                    Kamers
                    <input
                      type="number"
                      value={roomsPerHouse}
                      onChange={(e) =>
                        handleRentOrRoomsChange(Number(e.target.value), monthlyRentPerRoom)
                      }
                      className="fs-input font-mono tabular mt-1.5"
                    />
                  </label>
                  <label className="block text-xs text-[#A1A1AA]">
                    Huur p.k. (€)
                    <input
                      type="number"
                      value={monthlyRentPerRoom}
                      onChange={(e) =>
                        handleRentOrRoomsChange(roomsPerHouse, Number(e.target.value))
                      }
                      className="fs-input font-mono tabular mt-1.5"
                    />
                  </label>
                </div>

                <div className="p-3.5 rounded-md bg-[#16161A] border border-[#24242B] flex items-center justify-between gap-2 text-sm">
                  <span className="text-[#A1A1AA]">Direct retour</span>
                  <strong className="font-mono tabular text-[#4ADE80]">
                    {formatCurrency(revenuePerHouse)}
                  </strong>
                </div>

                <div className="p-3.5 rounded-md bg-[#16161A] border border-[#24242B] flex items-center justify-between gap-2 text-sm">
                  <span className="text-[#A1A1AA]">Netto beslag per huis</span>
                  <strong
                    className={`font-mono tabular ${
                      costPerHouse - revenuePerHouse > 0 ? 'text-[#FBBF24]' : 'text-[#4ADE80]'
                    }`}
                  >
                    {formatCurrency(netPerHouse)}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results / Dashboard */}
        <div className="lg:col-span-8 min-w-0 space-y-5">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#0E0E12] border border-[#2E3A59] rounded-lg p-5">
              <small className="block text-xs text-[#A1A1AA]">Totaal woningen</small>
              <div className="mt-2 font-mono tabular text-3xl font-semibold text-[#60A5FA] break-words">
                {simulation.infiniteGlitch ? 'Oneindig ∞' : simulation.houses}
              </div>
              {simulation.infiniteGlitch && (
                <p className="text-xs text-[#4ADE80] mt-1.5">
                  Je inkomsten zijn hoger dan je kosten.
                </p>
              )}
            </div>

            <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5">
              <small className="block text-xs text-[#A1A1AA]">Eindsaldo kas</small>
              <div className="mt-2 font-mono tabular text-2xl sm:text-3xl font-semibold text-[#FAFAFA] break-words">
                {simulation.infiniteGlitch ? '∞' : formatCurrency(simulation.balance)}
              </div>
              <p className="text-xs text-[#A1A1AA] mt-1.5">
                Wat overblijft na {simulation.houses} woningen
              </p>
            </div>

            <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg p-5">
              <small className="block text-xs text-[#A1A1AA]">Huur (bruto/mnd)</small>
              <div className="mt-2 font-mono tabular text-2xl sm:text-3xl font-semibold text-[#4ADE80] break-words">
                {simulation.infiniteGlitch ? '∞' : formatCurrency(simulation.monthlyGrossRent)}
              </div>
              <p className="text-xs text-[#A1A1AA] mt-1.5">Structurele maandelijkse omzet</p>
            </div>
          </div>

          {/* Step-by-step Table */}
          <div className="bg-[#0E0E12] border border-[#24242B] rounded-lg overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#24242B] flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#FAFAFA]">Stap-voor-stap simulatie</h3>
              <span className="text-xs font-mono tabular text-[#A1A1AA]">
                Bruto flow: {formatCurrency(simulation.totalInvested)}
              </span>
            </div>

            <div className="fs-table-scroll max-h-[460px] overflow-y-auto">
              <table
                aria-label="Vastgoedsimulatie per woning"
                className="w-full text-left border-collapse text-sm"
              >
                <thead className="sticky top-0 bg-[#16161A] z-10 border-b border-[#24242B]">
                  <tr>
                    <th className="py-3 px-4 text-xs font-mono font-medium text-[#A1A1AA] whitespace-nowrap">
                      Huis nr.
                    </th>
                    <th className="py-3 px-4 text-xs font-mono font-medium text-[#A1A1AA] whitespace-nowrap">
                      Startsaldo
                    </th>
                    <th className="py-3 px-4 text-xs font-mono font-medium text-[#F87171] whitespace-nowrap">
                      Investering
                    </th>
                    <th className="py-3 px-4 text-xs font-mono font-medium text-[#4ADE80] whitespace-nowrap">
                      Retour (borg+huur)
                    </th>
                    <th className="py-3 px-4 text-xs font-mono font-medium text-[#60A5FA] whitespace-nowrap">
                      Nieuw saldo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24242B]">
                  {simulation.steps.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-[#A1A1AA]">
                        Niet genoeg startkapitaal om de eerste woning te financieren.
                      </td>
                    </tr>
                  ) : (
                    simulation.steps.map((step) => (
                      <tr
                        key={step.house}
                        className="hover:bg-[#16161A] transition-colors font-mono tabular"
                      >
                        <td className="py-3 px-4 font-medium text-[#FAFAFA] whitespace-nowrap">
                          #{step.house}
                        </td>
                        <td className="py-3 px-4 text-[#D4D4D8] whitespace-nowrap">
                          {formatCurrency(step.prevBalance)}
                        </td>
                        <td className="py-3 px-4 text-[#F87171] whitespace-nowrap">
                          -{formatCurrency(step.cost)}
                        </td>
                        <td className="py-3 px-4 text-[#4ADE80] whitespace-nowrap">
                          +{formatCurrency(step.revenue)}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#60A5FA] whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <ArrowRight size={13} aria-hidden="true" className="text-[#52525B]" />
                            {formatCurrency(step.newBalance)}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                  {simulation.steps.length > 0 && !simulation.infiniteGlitch && (
                    <tr className="bg-[#16161A]">
                      <td colSpan={5} className="p-4 text-center text-xs text-[#A1A1AA]">
                        Einde simulatie: saldo ({formatCurrency(simulation.balance)}) is lager dan
                        benodigde investering ({formatCurrency(costPerHouse)}).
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
  );
}