import './index.css';
import React from 'react';
import {Composition} from 'remotion';
import EP from '../episode.json';
import {DocumentaryVideo} from './DocumentaryVideo';
import type {DocumentaryEpisode} from './lib/documentary/types';
const episode=EP as DocumentaryEpisode;
const duration=episode.durationInFrames ?? Math.max(1,...episode.scenes.map(s=>s.from+s.durationInFrames));
export const RemotionRoot:React.FC=()=> <Composition id={episode.comp || 'Documentary'} component={DocumentaryVideo} durationInFrames={duration} fps={episode.fps ?? 30} width={episode.width ?? 1920} height={episode.height ?? 1080}/>;
