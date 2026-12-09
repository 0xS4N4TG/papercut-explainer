import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
import {ArchiveFrame, CinematicCamera, FilmGrade, LowerThird, MapRoute, ParallaxPlate, SceneFade, SourceLabel} from './lib/documentary';
import type {DocumentarySceneSpec} from './lib/documentary/types';

const Placeholder: React.FC<{title?: string; subtitle?: string}> = ({title, subtitle}) => (
  <AbsoluteFill style={{
    alignItems: 'center',
    justifyContent: 'center',
    padding: 90,
    color: '#f1eee6',
    background: 'radial-gradient(ellipse at 50% 42%, #29333b 0%, #111920 56%, #070b0f 100%)',
    fontFamily: 'Arial',
    textAlign: 'center',
  }}>
    <div style={{fontSize: 18, letterSpacing: 5, color: '#d6ae65', marginBottom: 30}}>
      DOCUMENTARY SCENE PLACEHOLDER
    </div>
    <div style={{fontSize: 54, fontWeight: 800, lineHeight: 1.08}}>
      {title || 'Add scene title'}
    </div>
    {subtitle ? (
      <div style={{fontSize: 25, color: 'rgba(255,255,255,.72)', marginTop: 22, maxWidth: 1000}}>
        {subtitle}
      </div>
    ) : null}
  </AbsoluteFill>
);

export const DocumentaryScene: React.FC<{
  scene: DocumentarySceneSpec;
  durationInFrames: number;
}> = ({scene, durationInFrames}) => {
  const media = scene.asset ? staticFile(scene.asset) : undefined;

  let visual: React.ReactNode;
  if (scene.kind === 'parallax' && scene.parallax) {
    visual = <ParallaxPlate {...scene.parallax} durationInFrames={durationInFrames} move={scene.camera?.move} intensity={scene.camera?.intensity ?? 1} />;
  } else if (scene.kind === 'archival-video' && media) {
    visual = <OffthreadVideo src={media} muted style={{width: '100%', height: '100%', objectFit: 'contain'}} />;
  } else if (scene.kind === 'archival-image' && scene.asset) {
    visual = (
      <ArchiveFrame
        src={scene.asset}
        label={scene.sourceLabel || 'ARCHIVAL MATERIAL'}
        credit={scene.sourceCredit}
        fit="contain"
      />
    );
  } else if (media) {
    visual = <Img src={media} style={{width: '100%', height: '100%', objectFit: 'contain'}} />;
  } else {
    visual = <Placeholder title={scene.title} subtitle={scene.subtitle} />;
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#080b0e'}}>
      <FilmGrade grain={scene.provenance === 'archival' ? 0.08 : 0.12} vignette={0.38}>
        <CinematicCamera
          move={scene.kind === 'parallax' ? 'static' : scene.camera?.move}
          intensity={scene.camera?.intensity ?? 1}
          durationInFrames={durationInFrames}
        >
          {visual}
          {scene.kind === 'map' && scene.route ? (
            <MapRoute {...scene.route} durationInFrames={durationInFrames} />
          ) : null}
        </CinematicCamera>
      </FilmGrade>
      {scene.kind === 'archival-image' && media ? null : (
        <SourceLabel provenance={scene.provenance} text={scene.sourceLabel} />
      )}
      {scene.title && scene.kind !== 'graphic' ? (
        <LowerThird title={scene.title} subtitle={scene.subtitle} date={scene.dateLabel} />
      ) : null}
      {scene.kind === 'graphic' && scene.title ? (
        <div style={{
          position: 'absolute',
          left: 100,
          right: 100,
          top: '34%',
          zIndex: 25,
          color: '#fff',
          fontSize: 64,
          fontWeight: 800,
          textAlign: 'center',
          fontFamily: 'Arial',
          textShadow: '0 3px 24px rgba(0,0,0,.55)',
        }}>
          {scene.title}
          {scene.subtitle ? (
            <div style={{fontSize: 28, fontWeight: 400, lineHeight: 1.4, marginTop: 24, color: 'rgba(255,255,255,.82)'}}>
              {scene.subtitle}
            </div>
          ) : null}
        </div>
      ) : null}
      <SceneFade durationInFrames={durationInFrames} fadeIn={10} fadeOut={10} />
    </AbsoluteFill>
  );
};
