// Counts are each lab's reference library (public/refseq/manifest.json in its repo, Nov 2026).
// Amplicon sizes and colours match the gel on pocketlab.fyi.
export type Lab = {key: string; name: string; who: string; short: string; line: string; refs: number; unit: string; bp: number; lab: string; band: string; ft: number; date: string};
export const LABS: Lab[] = [
  {key: '16s', short: 'Bacteria, archaea', name: '16S', who: 'Bacteria and archaea', line: 'Nine variable regions to read and target.', refs: 28048, unit: 'reference sequences', bp: 1500, lab: '#8c6b9c', band: '#c7b3d3', ft: 9.6, date: '25 Nov'},
  {key: 'rpob', short: 'Bacteria', name: 'rpoB', who: 'Bacteria', line: 'For close relatives that 16S can’t separate.', refs: 21881, unit: 'bacterial species', bp: 434, lab: '#b0337f', band: '#f0c2dd', ft: 9.6, date: '29 Nov'},
  {key: '18s', short: 'Eukaryotes', name: '18S', who: 'Fungi, protists, plants, animals', line: 'The counterpart of 16S in cells with a nucleus.', refs: 5778, unit: 'reference sequences', bp: 1800, lab: '#b07a58', band: '#e0bfa6', ft: 9.6, date: '28 Nov'},
  {key: '28s', short: 'Eukaryotes', name: '28S', who: 'Fungi, protists, plants, animals', line: 'Large-subunit rRNA, with the D1–D2 barcode.', refs: 47156, unit: 'eukaryote species', bp: 615, lab: '#1f8f5f', band: '#bfe8d2', ft: 9.6, date: '29 Nov'},
  {key: 'its', short: 'Fungi', name: 'ITS', who: 'Fungi', line: 'The official fungal barcode, read whole.', refs: 20200, unit: 'curated sequences', bp: 600, lab: '#a78026', band: '#ead08a', ft: 9.6, date: '28 Nov'},
  {key: 'coi', short: 'Animals', name: 'COI', who: 'Animals', line: 'The 658-base barcode, from beetles to fish.', refs: 15716, unit: 'reference sequences', bp: 658, lab: '#b0394c', band: '#efc1c6', ft: 9.6, date: '28 Nov'},
  {key: 'cytb', short: 'Mammals, birds', name: 'cytb', who: 'Mammals and birds', line: 'For wildlife forensics and food checks.', refs: 2649, unit: 'mammal and bird species', bp: 358, lab: '#c2551f', band: '#f5c8ad', ft: 9.6, date: '29 Nov'},
  {key: '12s', short: 'Vertebrates', name: '12S', who: 'Fish and other vertebrates', line: 'The vertebrate eDNA marker.', refs: 7554, unit: 'vertebrate species', bp: 171, lab: '#1d8f8c', band: '#a9dcd6', ft: 9.6, date: '29 Nov'},
  {key: 'rbcl', short: 'Land plants', name: 'rbcL', who: 'Land plants', line: 'The plant barcode, with matK beside it.', refs: 28103, unit: 'rbcL and matK sequences', bp: 553, lab: '#4f7f25', band: '#cfe0a8', ft: 9.6, date: '29 Nov'},
  {key: 'its2', short: 'Plants', name: 'ITS2', who: 'Plants', line: 'The plant barcode beside rbcL and matK.', refs: 61966, unit: 'plant species', bp: 250, lab: '#4169c8', band: '#c5d3f3', ft: 9.6, date: '29 Nov'},
];
export const TOTAL_REFS = LABS.reduce((s, l) => s + l.refs, 0); // 239,051
export const ITS2 = LABS[9];

// its2-workbench public/refseq/manifest.json, snapshot of 29 November 2026
export const ITS2_BUILD = {records: 520522, screened: 219057, passed: 101519, fungal: 362, species: 61966, date: '29 November 2026'};
