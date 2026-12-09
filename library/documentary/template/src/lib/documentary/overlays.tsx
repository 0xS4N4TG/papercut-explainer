import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import type {Provenance} from './types';
const LABELS: Record<Provenance, string> = {archival:'ARCHIVAL MATERIAL', reconstruction:'HISTORICAL RECONSTRUCTION', reenactment:'DRAMATIZED REENACTMENT', illustration:'ILLUSTRATIVE VISUALIZATION'};
export const SourceLabel: React.FC<{provenance: Provenance; text?: string}> = ({provenance, text}) =>
  <div style={{position:'absolute',left:52,top:42,zIndex:20,padding:'8px 12px',color:'#f7f5ef',background:'rgba(7,12,18,.76)',borderLeft:'3px solid #d6ae65',fontFamily:'Arial',fontWeight:700,fontSize:17,letterSpacing:1.8}}>{text || LABELS[provenance]}</div>;
export const LowerThird: React.FC<{title:string;subtitle?:string;date?:string}> = ({title,subtitle,date}) =>
  <div style={{position:'absolute',left:54,right:54,bottom:66,zIndex:21,display:'flex',alignItems:'flex-end',justifyContent:'space-between',gap:24,color:'#fff',fontFamily:'Arial',textShadow:'0 2px 12px rgba(0,0,0,.75)'}}>
    <div style={{maxWidth:'78%'}}><div style={{fontWeight:800,fontSize:38,lineHeight:1.05}}>{title}</div>{subtitle ? <div style={{fontSize:22,marginTop:9,color:'rgba(255,255,255,.86)'}}>{subtitle}</div> : null}</div>
    {date ? <div style={{fontSize:18,letterSpacing:1.1,padding:'9px 12px',background:'rgba(7,12,18,.72)',borderTop:'2px solid #d6ae65'}}>{date}</div> : null}
  </div>;
export const CaptionOverlay: React.FC<{captions:Array<{startMs:number;endMs:number;text:string}>;fps:number}> = ({captions,fps}) => {
  const ms=useCurrentFrame()/fps*1000;
  const item=captions.find(c=>ms>=c.startMs && ms<c.endMs);
  return item ? <div style={{position:'absolute',left:80,right:80,bottom:28,zIndex:30,textAlign:'center',fontFamily:'Arial',fontWeight:700,fontSize:28,lineHeight:1.2,color:'#fff',textShadow:'0 2px 5px #000,0 0 14px rgba(0,0,0,.9)'}}>{item.text}</div> : null;
};
export const SceneFade: React.FC<{durationInFrames:number;fadeIn?:number;fadeOut?:number}> = ({durationInFrames,fadeIn=12,fadeOut=12}) => {
  const f=useCurrentFrame();
  const a=1-Math.min(1,f/Math.max(1,fadeIn));
  const b=Math.max(0,(f-(durationInFrames-fadeOut))/Math.max(1,fadeOut));
  return <AbsoluteFill style={{backgroundColor:'#000',opacity:Math.max(a,b),pointerEvents:'none',zIndex:40}} />;
};
