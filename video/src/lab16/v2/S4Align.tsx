import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, tX} from '../anim';
import {Box, Cap} from '../components/Shell';
import {ALN} from '../live';
import {C, F} from '../theme';
import {Cell, Label} from './common';

export const S4_DUR = 312;
const S = 8; // slice offset → alignment columns 619–634 (inside V4)
const N = 16;
const short = (n: string) => {
  const [g, s] = n.split(' ');
  return `${g[0]}. ${s}`;
};

export const S4Align: React.FC = () => {
  const f = useCurrentFrame();
  const exitAt = S4_DUR - 24;
  const rows: [string, string][] = ALN.rows;
  const cols = Array.from({length: N}, (_, i) => i + S);
  const majority = cols.map((c) => {
    const n: Record<string, number> = {};
    rows.forEach(([, s]) => (n[s[c]] = (n[s[c]] || 0) + 1));
    return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0];
  });
  const diff = prog(f, 170, 30, ease.inOut);
  return (
    <>
      <Cap tag="04 · ALIGNMENT" title={'Align your\nsequences.'} sub="MAFFT multiple alignment, running on your device." exitAt={exitAt} />
      <Box exitAt={exitAt}>
        <Label>MAFFT 7.520 · 9 sequences · 1,583 columns</Label>
        <div style={{marginTop: 30}}>
          {rows.map(([name, seq], r) => {
            const a = prog(f, 20 + r * 6, 30);
            return (
              <div key={name} style={{display: 'flex', alignItems: 'center', height: 80, opacity: a, transform: tX((1 - a) * -30)}}>
                <div style={{width: 262, fontFamily: F.sans, fontStyle: 'italic', fontSize: 30, color: C.navy, whiteSpace: 'nowrap'}}>{short(name)}</div>
                <div style={{display: 'flex'}}>
                  {cols.map((c, i) => (
                    <div key={c} style={{opacity: prog(f, 30 + r * 6 + i * 1.5, 12)}}>
                      <Cell b={seq[c]} w={37} h={66} fs={30} dim={diff > 0.5 && seq[c] === majority[i]} op={1} />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 48, bottom: 40, fontFamily: F.sans, fontSize: 26, fontWeight: 500, color: C.text2b, opacity: diff}}>
          Differences stand out · columns 619–634
        </div>
      </Box>
    </>
  );
};
