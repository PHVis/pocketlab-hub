import {Config} from '@remotion/cli/config';

// High-quality H.264 output tuned for social platforms (LinkedIn, Instagram, TikTok).
Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setCrf(14);
Config.setPixelFormat('yuv420p');
Config.setX264Preset('slow');
Config.setConcurrency(4);
Config.setChromiumOpenGlRenderer('swangle');
