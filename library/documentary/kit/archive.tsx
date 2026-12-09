import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
export const ArchiveFrame: React.FC<{src: string; label?: string; credit?: string; fit?: 'contain' | 'cover'}> =
({src, label = 'ARCHIVAL MATERIAL', credit, fit = 'contain'}) => <AbsoluteFill style={{backgroundColor: '#090c10', alignItems: 'center', justifyContent: 'center'}}>
  <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: fit, objectPosition: 'center'}} />
  <div style={{position: 'absolute', left: 54, top: 42, padding: '8px 12px', background: 'rgba(8,12,16,.78)', color: '#f4f1e8', fontFamily: 'Arial', fontSize: 18, letterSpacing: 2, fontWeight: 700}}>{label}</div>
  {credit ? <div style={{position: 'absolute', left: 54, bottom: 36, color: 'rgba(255,255,255,.82)', fontFamily: 'Arial', fontSize: 18, textShadow: '0 1px 8px #000'}}>{credit}</div> : null}
</AbsoluteFill>;
