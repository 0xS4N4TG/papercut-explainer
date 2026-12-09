import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
export const SceneTransition: React.FC<{durationInFrames:number;mode?:'fade'|'film-black'|'none';children:React.ReactNode}> = ({durationInFrames,mode='fade',children}) => {
  const f=useCurrentFrame();
  if(mode==='none') return <AbsoluteFill>{children}</AbsoluteFill>;
  const alpha=interpolate(f,[0,12,Math.max(13,durationInFrames-12),durationInFrames],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{backgroundColor:'#000'}}><AbsoluteFill style={{opacity:alpha}}>{children}</AbsoluteFill></AbsoluteFill>;
};
