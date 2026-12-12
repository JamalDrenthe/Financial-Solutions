export const destinations = Object.freeze([
  { id: 'overzicht', hash: '', label: 'Overzicht', group: 'start', short: 'Portfoliocase en selectie' },
  { id: 'factuurcontrole', hash: '#factuurcontrole', label: 'Factuurcontrole', group: 'flagship', short: 'Controle vóór betaling' },
  { id: 'time-gap-cashflow', hash: '#time-gap-cashflow', label: 'Time Gap Cashflow', group: 'flagship', short: 'Liquiditeit & timing' },
  { id: 'zzp-netto', hash: '#zzp-netto', label: 'ZZP Netto', group: 'flagship', short: 'Tarief, btw & reserve' },
  { id: 'vastgoed-vliegwiel', hash: '#vastgoed-vliegwiel', label: 'Vastgoed Vliegwiel', group: 'reference', short: 'Kapitaalscenario' },
  { id: 'rekenmodules', hash: '#rekenmodules', label: 'Rekenmodules', group: 'reference', short: 'Vier referentiemodules' },
  { id: 'automatiseringen', hash: '#automatiseringen', label: 'Automatiseringen', group: 'reference', short: 'Use cases & workflowdemo' },
]);

export function indexFromHash(rawHash) {
  const normalized = String(rawHash || '').trim().toLowerCase().replace(/^#/, '');
  if (!normalized || normalized === 'overzicht') return 0;
  const idx = destinations.findIndex((d) => d.id === normalized);
  return idx >= 0 ? idx : 0;
}

export function hashFromIndex(index) {
  const item = destinations[index];
  return item ? item.hash : '';
}
