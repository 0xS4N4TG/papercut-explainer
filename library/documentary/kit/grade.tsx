import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
export const FilmGrade: React.FC<{children: React.ReactNode; grain?: number; vignette?: number; warmth?: number}> =
({children, grain = 0.12, vignette = 0.38, warmth = 0}) => {
  const frame = useCurrentFrame();
  const flicker = 1 + Math.sin(frame * 0.37) * 0.006;
  const tint = warmth > 0 ? '#e7a86a' : '#6b9fc4';
  return <AbsoluteFill style={{backgroundColor: '#080b0e', filter: 'brightness(' + flicker + ')'}}>
    {children}
    <AbsoluteFill style={{pointerEvents: 'none', opacity: grain, mixBlendMode: 'soft-light',
      backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 160 160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.85%27 numOctaves=%272%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%270.35%27/%3E%3C/svg%3E")', backgroundSize: '160px 160px'}} />
    <AbsoluteFill style={{pointerEvents: 'none', opacity: vignette, background: 'radial-gradient(ellipse at center, transparent 48%, rgba(0,0,0,.72) 100%)'}} />
    {warmth !== 0 ? <AbsoluteFill style={{pointerEvents: 'none', backgroundColor: tint, opacity: Math.abs(warmth) * 0.05, mixBlendMode: 'soft-light'}} /> : null}
  </AbsoluteFill>;
};
