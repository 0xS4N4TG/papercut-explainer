import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import EP from '../episode.json';
import captionsJson from '../public/vo/captions.json';
import type {DocumentaryEpisode} from './lib/documentary/types';
import {CaptionOverlay} from './lib/documentary/overlays';
import {DocumentaryScene} from './DocumentaryScene';

const episode = EP as DocumentaryEpisode;
const captions = captionsJson as Array<{startMs: number; endMs: number; text: string}>;

export const DocumentaryVideo: React.FC = () => {
  const fps = episode.fps ?? 30;
  return (
    <AbsoluteFill style={{backgroundColor: '#080b0e'}}>
      {episode.scenes.map((scene) => (
        <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames} name={scene.id}>
          <DocumentaryScene scene={scene} durationInFrames={scene.durationInFrames} />
        </Sequence>
      ))}
      <CaptionOverlay captions={captions} fps={fps} />
      {episode.audio?.voiceover ? <Audio src={staticFile(episode.audio.voiceover)} /> : null}
      {episode.audio?.music ? (
        <Audio src={staticFile(episode.audio.music)} volume={episode.audio.musicVolume ?? 0.22} />
      ) : null}
      {episode.audio?.effects ? (
        <Audio src={staticFile(episode.audio.effects)} volume={episode.audio.effectsVolume ?? 0.75} />
      ) : null}
    </AbsoluteFill>
  );
};
