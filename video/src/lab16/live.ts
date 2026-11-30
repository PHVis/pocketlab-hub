// Results captured from the live site 16s.pocketlab.fyi on 27 Nov 2026.
import tree from './data/tree.json';
import aln from './data/alignment.json';

export const TREE = tree as any;
export const ALN = aln as any;

export const SEARCH = {
  query: 'Bacillus subtilis',
  results: [
    ['NR_102783.2', 'Bacillus subtilis subsp. subtilis strain 168'],
    ['NR_118972.1', 'Bacillus subtilis strain NCDO 1769'],
    ['NR_118383.1', 'Bacillus subtilis strain SBMP4'],
    ['NR_112116.2', 'Bacillus subtilis strain IAM 12118'],
    ['NR_116192.1', 'Bacillus subtilis strain NRRL NRS-744'],
  ],
  count: 10,
};

export const FOLD_LIVE = {pairs: 508, mfe: '−588.3'};

export const TM = [
  {name: '515F-Y (EMP)', seq: 'GTGYCAGCMGCCGCGGTAA', tm: '59.8–65.1', variants: 4},
  {name: '806R (EMP)', seq: 'GGACTACNVGGGTWTCTAAT', tm: '43.4–51.4', variants: 24},
];
export const DIMER = {dg: '−7.12', note: 'No 3′ terminal pairing'};

// Virtual PCR, EMP 515F-Y / 806R, 0 mismatches: 9 candidate products in 9 sequences, all 292 bp.
export const VPCR = [
  {name: 'E. coli', len: 1542, a: 515, b: 806},
  {name: 'B. subtilis', len: 1550, a: 522, b: 813},
  {name: 'S. aureus', len: 1552, a: 522, b: 813},
  {name: 'L. monocytogenes', len: 1469, a: 520, b: 811},
  {name: 'P. aeruginosa', len: 1527, a: 500, b: 791},
  {name: 'V. cholerae', len: 1461, a: 488, b: 779},
  {name: 'S. enterica', len: 1544, a: 505, b: 796},
  {name: 'M. tuberculosis', len: 1532, a: 503, b: 794},
  {name: 'B. fragilis', len: 1529, a: 514, b: 805},
];

export const COV = {
  screened: 28048,
  matched: 26323,
  notMatched: 1422,
  notAssessed: 303,
  pct: 94.9,
  phyla: [
    {name: 'Pseudomonadota', refs: 9356, pct: 98.2},
    {name: 'Bacillota', refs: 5128, pct: 96.8},
    {name: 'Bacteroidota', refs: 3108, pct: 93.9},
    {name: 'Actinomycetota', refs: 6188, pct: 92.3},
    {name: 'Methanobacteriota', refs: 1004, pct: 88.0},
  ],
};
