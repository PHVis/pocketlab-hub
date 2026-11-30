import {useVideoConfig} from 'remotion';

export type Mode = 'wide' | 'tall' | 'square';

export type Layout = {
  mode: Mode;
  W: number;
  H: number;
  caption: {x: number; y: number; w: number; titleSize: number; bodySize: number; anchor: 'center' | 'top'; h: number};
  stage: {x: number; y: number; w: number; h: number; vw: number};
  brand: {x: number; y: number; size: number};
};

export const useLayout = (): Layout => {
  const {width: W, height: H} = useVideoConfig();
  const r = W / H;
  if (r > 1.3) {
    return {
      mode: 'wide', W, H,
      caption: {x: 120, y: 170, w: 560, h: 740, titleSize: 78, bodySize: 26, anchor: 'center'},
      stage: {x: 760, y: 170, w: 1040, h: 740, vw: 940},
      brand: {x: 120, y: 64, size: 30},
    };
  }
  if (r < 0.8) {
    return {
      mode: 'tall', W, H,
      // Content kept inside Instagram/TikTok safe area (≈220px top, ≈320px bottom reserved for app UI).
      caption: {x: 80, y: 300, w: 920, h: 400, titleSize: 84, bodySize: 30, anchor: 'top'},
      stage: {x: 60, y: 716, w: 960, h: 884, vw: 800},
      brand: {x: 80, y: 150, size: 36},
    };
  }
  return {
    mode: 'square', W, H,
    caption: {x: 72, y: 168, w: 936, h: 210, titleSize: 62, bodySize: 23, anchor: 'top'},
    stage: {x: 72, y: 404, w: 936, h: 636, vw: 900},
    brand: {x: 72, y: 60, size: 26},
  };
};
