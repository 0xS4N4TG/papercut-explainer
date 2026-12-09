import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {CameraMove} from './types';

/** Three transparent image layers on a shared canvas create deterministic 2.5D motion. */
export const ParallaxPlate: React.FC<{
  background: string;
  midground: string;
  foreground: string;
  durationInFrames: number;
  move?: CameraMove;
  intensity?: number;
}> = ({background, midground, foreground, durationInFrames, move = 'push-in', intensity = 1}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const zoom = move === 'push-in'
    ? interpolate(progress, [0, 1], [1.015, 1.07])
    : move === 'pull-back'
      ? interpolate(progress, [0, 1], [1.07, 1.015])
      : 1;
  const panX = move === 'pan-left'
    ? interpolate(progress, [0, 1], [1.8, -1.8])
    : move === 'pan-right'
      ? interpolate(progress, [0, 1], [-1.8, 1.8])
      : 0;
  const panY = move === 'push-in' ? interpolate(progress, [0, 1], [0.4, -0.7]) : 0;

  const styleForDepth = (depth: number): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    transformOrigin: '50% 50%',
    transform:
      'translate3d(' + (panX * intensity * depth).toFixed(3) + '%, ' +
      (panY * intensity * depth).toFixed(3) + '%, 0) scale(' +
      (1.02 + (zoom - 1) * depth).toFixed(5) + ')',
    willChange: 'transform',
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#080b0e'}}>
      <Img src={staticFile(background)} style={styleForDepth(0.28)} />
      <Img src={staticFile(midground)} style={styleForDepth(0.62)} />
      <Img src={staticFile(foreground)} style={styleForDepth(1)} />
    </AbsoluteFill>
  );
};
