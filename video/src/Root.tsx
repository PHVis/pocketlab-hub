import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './theme';
import {TOTAL, Video} from './Video';

export const RemotionRoot: React.FC = () => <Composition id="LinkedIn" component={Video} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />;
