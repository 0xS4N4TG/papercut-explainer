import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import type {CameraMove} from './types';
export const CinematicCamera: React.FC<{move?: CameraMove; intensity?: number; durationInFrames: number; children: React.ReactNode}> =
({move = 'static', intensity = 1, durationInFrames, children}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
  const zoom = move === 'push-in' ? interpolate(p, [0, 1], [1.015, 1.075]) :
    move === 'pull-back' ? interpolate(p, [0, 1], [1.085, 1.015]) : 1;
  const x = move === 'pan-left' ? interpolate(p, [0, 1], [1.8, -1.8]) :
    move === 'pan-right' ? interpolate(p, [0, 1], [-1.8, 1.8]) : 0;
  const y = move === 'push-in' ? interpolate(p, [0, 1], [0.4, -0.7]) : 0;
  const scale = move === 'static' ? 1 : 1 + (zoom - 1) * intensity;
  const transform = 'translate3d(' + (x * intensity).toFixed(3) + '%, ' + (y * intensity).toFixed(3) + '%, 0) scale(' + scale.toFixed(5) + ')';
  return <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#080b0e'}}>
    <AbsoluteFill style={{transform, transformOrigin: '50% 50%', willChange: 'transform'}}>{children}</AbsoluteFill>
  </AbsoluteFill>;
};
