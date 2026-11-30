import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, lerp, prog, tY} from '../anim';
import {FULL_VIEW, RNA, regionBox} from '../components/RNA';
import {Box, Cap} from '../components/Shell';
import {FOLD_LIVE} from '../live';
import {C, F} from '../theme';

export const S3_DUR = 280;

const Stat: React.FC<{at: number; v: string; k: string}> = ({at, v, k}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 28);
  return (
    <div style={{opacity: p, transform: tY((1 - p) * 16), background: 'rgba(255,255,255,0.96)', border: `1.5px solid ${C.line}`, borderRadius: 16, padding: '18px 26px', boxShadow: '0 16px 40px -22px rgba(32,45,72,0.45)'}}>
      <div style={{fontFamily: F.serif, fontSize: 52, color: C.navy, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{v}</div>
      <div style={{fontFamily: F.sans, fontSize: 24, fontWeight: 600, color: C.text2b, marginTop: 6}}>{k}</div>
    </div>
  );
};

export const S3Fold: React.FC = () => {
  const f = useCurrentFrame();
  const exitAt = S3_DUR - 24;
  const drawn = prog(f, 10, 150, ease.soft) * 1542;
  const pairs = prog(f, 130, 60);
  const labels = prog(f, 150, 40, (t) => t);
  const cam = prog(f, 196, 80, ease.inOut);
  const target = regionBox('V4', 60);
  const view = FULL_VIEW.map((v, i) => lerp(v, target[i], cam)) as [number, number, number, number];
  return (
    <>
      <Cap tag="INSIDE THE 16S LAB · STRUCTURE" title={'Fold the\nstructure.'} sub="ViennaRNA predicts the 2D RNA structure in your browser." exitAt={exitAt} />
      <Box exitAt={exitAt} pad={0}>
        <div style={{position: 'absolute', inset: 0}}>
          <RNA drawn={drawn} pairs={pairs} labels={labels} view={view} letters={prog(f, 250, 30)} width={960} height={920} focus="V4" focusAmt={prog(f, 200, 50)} labelSize={34} backboneWidth={3} />
        </div>
        <div style={{position: 'absolute', left: 32, right: 32, bottom: 32, display: 'flex', gap: 18}}>
          <Stat at={170} v={String(FOLD_LIVE.pairs)} k="base pairs" />
          <Stat at={182} v={`${FOLD_LIVE.mfe} kcal/mol`} k="at 37 °C" />
        </div>
      </Box>
    </>
  );
};
