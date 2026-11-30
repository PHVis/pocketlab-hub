import {useVideoConfig} from 'remotion';

// Every visual is laid out once in a BOX_W × BOX_H "box" with large, phone-first type,
// then zoomed to fit each format. In the 9:16 cut the box renders at 1:1.
export const BOX_W = 960;
export const BOX_H = 920;

export type Mode = 'wide' | 'tall' | 'portrait';
export type Layout2 = {
  mode: Mode;
  W: number;
  H: number;
  cap: {x: number; y: number; w: number; h: number; title: number; sub: number; eyebrow: number; center: boolean};
  box: {x: number; y: number; zoom: number};
  brand: {x: number; y: number; size: number};
};

export const useL2 = (): Layout2 => {
  const {width: W, height: H} = useVideoConfig();
  const r = W / H;
  if (r > 1.3) {
    const zoom = 0.9;
    return {
      mode: 'wide', W, H,
      cap: {x: 120, y: 0, w: 680, h: H, title: 104, sub: 36, eyebrow: 22, center: true},
      box: {x: W - 110 - BOX_W * zoom, y: (H - BOX_H * zoom) / 2 + 10, zoom},
      brand: {x: 120, y: 56, size: 36},
    };
  }
  if (r < 0.7) {
    // 9:16 — stays inside Instagram / TikTok safe areas (≈220 px top, ≈320 px bottom)
    return {
      mode: 'tall', W, H,
      cap: {x: 80, y: 250, w: 920, h: 380, title: 104, sub: 40, eyebrow: 26, center: false},
      box: {x: (W - BOX_W) / 2, y: 660, zoom: 1},
      brand: {x: 80, y: 150, size: 40},
    };
  }
  const zoom = 0.86;
  return {
    mode: 'portrait', W, H,
    cap: {x: 72, y: 120, w: 936, h: 360, title: 84, sub: 34, eyebrow: 22, center: false},
    box: {x: (W - BOX_W * zoom) / 2, y: H - 40 - BOX_H * zoom, zoom},
    brand: {x: 72, y: 50, size: 32},
  };
};
