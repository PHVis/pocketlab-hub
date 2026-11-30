import raw from './data/ecoli.json';

// Captured from the live workbench after "Load E. coli reference":
// ViennaRNA 2.7.2 layout, MAFFT-projected C/V regions (Chakravorty et al. 2007 boundaries on J01695.2).
export type Nt = [number, number, string, number, string];
export const ECOLI = raw as unknown as {
  viewBox: string;
  nts: Nt[];
  pairs: [number, number, number, number][];
  labels: {t: string; x: number; y: number; lx1: number; ly1: number; lx2: number; ly2: number; c: string}[];
  regions: {name: string; start: number; end: number}[];
  seq: string;
};
export const SEQ_LEN = ECOLI.seq.length; // 1,542

// Real results from the workbench (E. coli reference + EMP 515F-Y/806R, 0 mismatches, 1–2,500 bp).
export const PRIMERS = {
  fwd: {name: '515F-Y (EMP)', dir: 'Forward', seq: 'GTGYCAGCMGCCGCGGTAA', site: 515},
  rev: {name: '806R (EMP)', dir: 'Reverse', seq: 'GGACTACNVGGGTWTCTAAT', site: 787},
  product: 292,
};

export const COVERAGE = {
  total: 28048,
  candidate: 26626,
  missed: 1422,
  unassessed: 0,
  pct: 94.9,
  phyla: [
    {name: 'Pseudomonadota', dom: 'Bacteria', refs: 9356, cand: 9190, pct: 98.2},
    {name: 'Actinomycetota', dom: 'Bacteria', refs: 6188, cand: 5714, pct: 92.3},
    {name: 'Bacillota', dom: 'Bacteria', refs: 5128, cand: 4967, pct: 96.9},
    {name: 'Bacteroidota', dom: 'Bacteria', refs: 3108, cand: 2921, pct: 94.0},
    {name: 'Methanobacteriota', dom: 'Archaea', refs: 1004, cand: 884, pct: 88.0},
    {name: 'Cyanobacteriota', dom: 'Bacteria', refs: 913, cand: 854, pct: 93.5},
    {name: 'Thermodesulfobacteriota', dom: 'Bacteria', refs: 364, cand: 355, pct: 97.5},
    {name: 'Mycoplasmatota', dom: 'Bacteria', refs: 291, cand: 263, pct: 90.4},
    {name: 'Campylobacterota', dom: 'Bacteria', refs: 263, cand: 262, pct: 99.6},
    {name: 'Spirochaetota', dom: 'Bacteria', refs: 188, cand: 69, pct: 36.7},
  ],
};

export const FOLD = {pairs: 508, mfe: '−569.3', temp: 37};
