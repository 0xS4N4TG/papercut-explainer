import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
export const MapRoute: React.FC<{path:string;start:[number,number];end:[number,number];color?:string;durationInFrames:number}> = ({path,start,end,color='#d7ad62',durationInFrames}) => {
  const f=useCurrentFrame();
  const p=interpolate(f,[0,Math.max(1,durationInFrames*.78)],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const x=interpolate(p,[0,1],[start[0],end[0]]);
  const y=interpolate(p,[0,1],[start[1],end[1]]);
  return <AbsoluteFill style={{pointerEvents:'none'}}><svg viewBox="0 0 1000 562.5" preserveAspectRatio="xMidYMid meet" style={{width:'100%',height:'100%'}}>
    <path d={path} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="5" strokeLinecap="round"/>
    <path d={path} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray="1200" strokeDashoffset={1200*(1-p)}/>
    <circle cx={start[0]} cy={start[1]} r="9" fill="#f6f1e7" stroke="#111820" strokeWidth="4"/>
    <circle cx={x} cy={y} r="11" fill={color} stroke="#111820" strokeWidth="4"/><circle cx={x} cy={y} r="22" fill={color} opacity=".18"/>
  </svg></AbsoluteFill>;
};
