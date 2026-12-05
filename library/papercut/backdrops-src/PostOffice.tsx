// Backdrop post-office: warm cream and airmail blue. Brass P.O. boxes at the left edge with a mail sack and parcels under
// them, counter with a parcel scale and stacked parcels at the right edge, blank hanging sign, airmail-stripe rail,
// pale tile floor. floorY 1440.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GRAIN, Paper, Slab, Disc} from '../lib/paper/kit';

const FY = 1440;
const BRASS = '#D9A650', BRASSLO = '#A8782E', BRASSHI = '#EEC677';
const BLUE = '#4E86A8', BLUELO = '#386785', RED = '#C9473D', REDLO = '#9E3029';
const KRAFT = '#C79A63', KRAFTLO = '#9C733F', CREAM = '#F3E7C9';

const Parcel: React.FC<{x: number; y: number; w: number; h: number; rot?: number; label?: boolean}> = ({x, y, w, h, rot = 0, label = true}) => (
  <Slab x={x} y={y} w={w} h={h} color={KRAFT} hi="#D8AE78" hiH={0.14} shade={KRAFTLO} shadeH={0.16} r={5} rot={rot}>
    <div style={{position: 'absolute', left: w / 2 - 11, top: 0, width: 22, height: h, background: 'rgba(240,222,170,0.75)'}} />
    {label ? <div style={{position: 'absolute', left: 12, top: h * 0.5, width: w * 0.34, height: h * 0.26, borderRadius: 3, background: '#F6F0E2'}} /> : null}
  </Slab>
);

export const PostOffice: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{backgroundColor: '#F1DFB4'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.6}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 800px 560px at 62% 30%, rgba(255,255,255,0.22), rgba(255,255,255,0) 70%)'}} />

    {/* blue wainscot under an airmail-stripe rail */}
    <Paper lift={3}>
      <Slab x={-10} y={1090} w={1100} h={FY - 1090 + 4} color={BLUE} shade={BLUELO} shadeH={0.1} r={0} />
      {Array.from({length: 7}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: 30 + i * 150, top: 1130, width: 116, height: 250, borderRadius: 5, background: 'rgba(0,0,0,0.10)', boxShadow: 'inset 2px 2px 0 rgba(255,255,255,0.14)'}} />
      ))}
      <Slab x={-10} y={1052} w={1100} h={42} color={CREAM} r={0}>
        {Array.from({length: 26}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: -20 + i * 44, top: 0, width: 20, height: 42, background: i % 2 ? '#3F77A0' : RED, transform: 'skewX(-28deg)'}} />
        ))}
      </Slab>
    </Paper>

    {/* blank hanging sign, right */}
    <Paper lift={5}>
      <Slab x={872} y={300} w={5} h={184} color="#7A6A4A" r={2} />
      <Slab x={1018} y={300} w={5} h={184} color="#7A6A4A" r={2} />
      <Slab x={826} y={478} w={244} h={104} color={RED} shade={REDLO} shadeH={0.14} r={8} />
      <Slab x={840} y={492} w={216} h={76} color={CREAM} r={4} />
    </Paper>

    {/* floor: pale tiles */}
    <Slab x={-20} y={FY} w={1120} h={500} color="#DDD5C2" r={0} />
    {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 0, top: FY + 46 + i * 70 + i * i * 8, width: 1080, height: 3, background: 'rgba(110,95,70,0.22)'}} />)}
    <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
      {[-6, -4, -2, 0, 2, 4, 6].map((c) => <line key={c} x1={540 + c * 90} y1={FY} x2={540 + c * 210} y2={1920} stroke="rgba(110,95,70,0.2)" strokeWidth={3} />)}
    </svg>
    <div style={{position: 'absolute', left: 0, top: FY, width: 1080, height: 480, background: 'linear-gradient(rgba(60,45,20,0.3), rgba(60,45,20,0) 90px)'}} />
    <Slab x={-20} y={FY - 20} w={1120} h={24} color={BLUELO} hi="#5F97B8" hiH={0.3} r={0} />

    {/* left: wall of brass P.O. boxes */}
    <Paper lift={8}>
      <Slab x={-20} y={500} w={292} h={560} color="#8A5F2C" shade="#6B4720" shadeH={0.04} r={8} />
      {Array.from({length: 6}).map((_, r) => [0, 1, 2].map((c) => (
        <Slab key={`${r}_${c}`} x={-4 + c * 88} y={518 + r * 88} w={80} h={80} color={BRASS} hi={BRASSHI} hiH={0.16} shade={BRASSLO} shadeH={0.2} r={7}>
          <div style={{position: 'absolute', left: 18, top: 14, width: 44, height: 16, borderRadius: 3, background: '#F6EBCB'}} />
          <div style={{position: 'absolute', left: 33, top: 44, width: 14, height: 14, borderRadius: 14, background: '#5A3F18'}} />
          <div style={{position: 'absolute', left: 38, top: 52, width: 4, height: 14, borderRadius: 2, background: '#5A3F18'}} />
        </Slab>
      )))}
    </Paper>
    {/* mail sack and parcels on the floor under the boxes */}
    <Paper lift={8}>
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <path d="M-30 1452 C-36 1300 20 1236 70 1228 L62 1196 L150 1196 L142 1228 C200 1240 236 1310 226 1452 Z" fill="#DCCBA2" />
        <path d="M-30 1452 C-32 1420 -30 1400 -26 1380 L224 1380 C228 1404 228 1428 226 1452 Z" fill="#BDA97C" />
        <path d="M-22 1330 L222 1330 L226 1362 L-26 1362 Z" fill={RED} />
        <rect x={58} y={1186} width={96} height={18} rx={9} fill="#7A6A4A" />
      </svg>
      <Parcel x={206} y={1352} w={122} h={90} rot={-3} />
    </Paper>

    {/* right: counter with scale and parcels */}
    <Paper lift={8}>
      <Slab x={800} y={1166} w={300} h={FY - 1166 - 16} color="#A9693A" shade="#844E27" shadeH={0.1} r={4}>
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 24 + i * 92, top: 30, width: 76, height: 196, borderRadius: 5, background: 'rgba(0,0,0,0.13)', boxShadow: 'inset 2px 2px 0 rgba(255,255,255,0.14)'}} />)}
      </Slab>
      <Slab x={780} y={1132} w={320} h={36} color="#D9A46E" hi="#EBC08E" hiH={0.3} shade="#A9693A" shadeH={0.3} r={6} />
      {/* scale: base, post, dial, pan */}
      <Slab x={812} y={1098} w={150} h={36} color="#6F7C82" shade="#4E595E" shadeH={0.35} r={8} />
      <Slab x={876} y={1010} w={22} h={90} color="#8C999F" shade="#6F7C82" shadeH={0.2} r={4} />
      <Slab x={806} y={994} w={162} h={18} color="#B9C4C8" shade="#8C999F" shadeH={0.45} r={9} />
    </Paper>
    <Paper lift={5}>
      <Disc x={887} y={1066} d={62} color="#F6F0E2" shade="#D9CFB8" />
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <line x1={887} y1={1066} x2={902} y2={1046} stroke={RED} strokeWidth={5} strokeLinecap="round" />
        <circle cx={887} cy={1066} r={5} fill="#3A3A3A" />
      </svg>
      <Parcel x={826} y={924} w={120} h={72} rot={2} />
    </Paper>
    <Paper lift={7}>
      <Parcel x={972} y={1040} w={124} h={94} />
      <Parcel x={990} y={964} w={96} h={78} rot={-4} label={false} />
    </Paper>

    {/* daylight from the top-left, soft vignette, grain */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 760px 640px at 12% 12%, rgba(255,244,210,0.34), rgba(255,244,210,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 56%, rgba(90,60,20,0.12) 100%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.35}} />
  </AbsoluteFill>
);
