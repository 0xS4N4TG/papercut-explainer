// Backdrop factory-floor: cool grey-blue plant. High window band, orange pipe run with a valve and a gauge, conveyor with
// boxes and a control post at the left edge, orange robot arm at the right edge, concrete floor with a yellow lane and a
// hazard-stripe kerb. floorY 1440.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GRAIN, Paper, Slab, Disc} from '../lib/paper/kit';

const FY = 1440;
const ORANGE = '#E8923A', ORANGELO = '#B96A1E', ORANGEHI = '#F4B062';
const STEEL = '#8C999F', STEELLO = '#66737A', DARK = '#2B2F36';
const KRAFT = '#C79A63', KRAFTLO = '#9C733F';

const Box: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <Slab x={x} y={y} w={w} h={h} color={KRAFT} hi="#D8AE78" hiH={0.14} shade={KRAFTLO} shadeH={0.16} r={5}>
    <div style={{position: 'absolute', left: w / 2 - 10, top: 0, width: 20, height: h, background: 'rgba(240,222,170,0.75)'}} />
  </Slab>
);

export const FactoryFloor: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{backgroundColor: '#C6D2D6'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.6}} />
    {/* wall panel seams */}
    {Array.from({length: 7}).map((_, i) => <div key={i} style={{position: 'absolute', left: 60 + i * 160, top: 0, width: 3, height: 1100, background: 'rgba(60,80,90,0.13)'}} />)}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 760px 520px at 50% 44%, rgba(255,255,255,0.20), rgba(255,255,255,0) 72%)'}} />

    {/* high window band */}
    <Paper lift={5}>
      <Slab x={-10} y={440} w={1100} h={176} color="#6F7C82" shade="#566268" shadeH={0.07} r={0} />
      {Array.from({length: 6}).map((_, i) => (
        <Slab key={i} x={10 + i * 180} y={456} w={164} h={144} color="#DCECF0" shade="#C2DAE0" shadeH={0.45} r={3}>
          <div style={{position: 'absolute', left: 80, top: 0, width: 5, height: 144, background: '#6F7C82'}} />
          <div style={{position: 'absolute', left: 0, top: 70, width: 164, height: 5, background: '#6F7C82'}} />
        </Slab>
      ))}
    </Paper>
    <div style={{position: 'absolute', left: 0, top: 456, width: 1080, height: 144, background: 'linear-gradient(105deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 38%)'}} />

    {/* orange pipe run with flanges, a drop at the left with a valve wheel, a gauge at the right */}
    <Paper lift={6}>
      <Slab x={-20} y={676} w={1120} h={34} color={ORANGE} hi={ORANGEHI} hiH={0.3} shade={ORANGELO} shadeH={0.34} r={0} />
      {[150, 470, 790].map((x) => <Slab key={x} x={x} y={666} w={22} h={54} color={ORANGELO} hi={ORANGE} hiH={0.3} r={4} />)}
      <Slab x={52} y={706} w={34} h={250} color={ORANGE} shade={ORANGELO} shadeH={0.05} r="0 0 14px 14px">
        <div style={{position: 'absolute', left: 0, top: 0, width: 9, height: 250, background: ORANGEHI}} />
      </Slab>
      <Slab x={42} y={930} w={54} h={22} color={ORANGELO} r={4} />
      <Slab x={990} y={706} w={18} h={44} color={STEEL} r={3} />
    </Paper>
    <Paper lift={5}>
      <Disc x={69} y={826} d={92} color="#C9473D" shade="#9E3029" />
      <Disc x={69} y={826} d={52} color="#C6D2D6" />
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <g stroke="#C9473D" strokeWidth={9} strokeLinecap="round"><line x1={40} y1={826} x2={98} y2={826} /><line x1={69} y1={797} x2={69} y2={855} /></g>
        <circle cx={69} cy={826} r={11} fill="#7C2A24" />
      </svg>
      <Disc x={999} y={790} d={96} color={DARK} />
      <Disc x={999} y={790} d={76} color="#F6F0E2" shade="#D9CFB8" />
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <path d="M973 806 A30 30 0 0 1 1012 763" stroke="#58B27C" strokeWidth={7} fill="none" /><path d="M1012 763 A30 30 0 0 1 1027 800" stroke="#C9473D" strokeWidth={7} fill="none" />
        <line x1={999} y1={790} x2={1016} y2={772} stroke={DARK} strokeWidth={5} strokeLinecap="round" /><circle cx={999} cy={790} r={6} fill={DARK} />
      </svg>
    </Paper>

    {/* lower wall band + hazard kerb */}
    <Paper lift={3}>
      <Slab x={-10} y={1110} w={1100} h={FY - 1110 + 4} color="#9FB0B6" shade="#879AA1" shadeH={0.08} r={0} />
      <Slab x={-10} y={1100} w={1100} h={16} color="#7E9199" r={0} />
    </Paper>

    {/* floor: concrete, seams, yellow lane */}
    <Slab x={-20} y={FY} w={1120} h={500} color="#8B969A" r={0} />
    <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
      {[-5, -3, -1, 1, 3, 5].map((c) => <line key={c} x1={540 + c * 100} y1={FY} x2={540 + c * 250} y2={1920} stroke="rgba(40,50,56,0.18)" strokeWidth={3} />)}
      <polygon points={`300,${FY + 150} 780,${FY + 150} 860,${FY + 190} 220,${FY + 190}`} fill="#F2C230" opacity={0.9} />
    </svg>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 0, top: FY + 96 + i * 130, width: 1080, height: 3, background: 'rgba(40,50,56,0.16)'}} />)}
    <div style={{position: 'absolute', left: 0, top: FY, width: 1080, height: 480, background: 'linear-gradient(rgba(20,30,36,0.36), rgba(20,30,36,0) 100px)'}} />
    <Paper lift={3}>
      <Slab x={-20} y={FY - 26} w={1120} h={30} color="#F2C230" r={0}>
        {Array.from({length: 22}).map((_, i) => <div key={i} style={{position: 'absolute', left: -20 + i * 54, top: 0, width: 24, height: 30, background: DARK, transform: 'skewX(-34deg)'}} />)}
      </Slab>
    </Paper>

    {/* left: conveyor with boxes, control post */}
    <Paper lift={8}>
      {[30, 250].map((x) => <Slab key={x} x={x} y={1280} w={22} h={FY - 1280 - 22} color={STEELLO} hi={STEEL} hiH={0.04} r={3} />)}
      <Slab x={-20} y={1330} w={300} h={14} color={STEELLO} r={3} />
      <Slab x={-30} y={1226} w={380} h={58} color={DARK} hi="#3D434D" hiH={0.2} r={29} />
      {[10, 80, 150, 220, 290].map((x) => <React.Fragment key={x}><Disc x={x + 8} y={1255} d={40} color={STEEL} shade={STEELLO} /><Disc x={x + 8} y={1255} d={12} color={DARK} /></React.Fragment>)}
      <Slab x={-30} y={1216} w={380} h={14} color="#4A515C" r={7} />
    </Paper>
    <Paper lift={7}>
      <Box x={8} y={1108} w={124} h={110} />
      <Box x={176} y={1134} w={104} h={84} />
    </Paper>
    <Paper lift={7}>
      <Slab x={380} y={1250} w={16} h={FY - 1250 - 22} color={STEELLO} r={3} />
      <Slab x={352} y={1160} w={74} h={100} color="#E9E3D2" shade="#C9C1AC" shadeH={0.12} r={8}>
        <div style={{position: 'absolute', left: 22, top: 14, width: 30, height: 30, borderRadius: 30, background: '#58B27C', boxShadow: '2px 3px 0 rgba(0,0,0,0.3)'}} />
        <div style={{position: 'absolute', left: 22, top: 56, width: 30, height: 30, borderRadius: 30, background: '#C9473D', boxShadow: '2px 3px 0 rgba(0,0,0,0.3)'}} />
      </Slab>
    </Paper>

    {/* right: robot arm */}
    <Paper lift={9}>
      <Slab x={890} y={1352} w={190} h={FY - 1352 - 22} color="#3A4048" hi="#4B525C" hiH={0.2} shade="#272B32" shadeH={0.2} r={8} />
      <Slab x={930} y={1296} w={110} h={62} color="#4B525C" shade="#3A4048" shadeH={0.3} r={10} />
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <g strokeLinecap="round" fill="none">
          <line x1={985} y1={1300} x2={1000} y2={1010} stroke={ORANGE} strokeWidth={58} />
          <line x1={968} y1={1296} x2={982} y2={1016} stroke={ORANGEHI} strokeWidth={10} />
          <line x1={1006} y1={1300} x2={1020} y2={1016} stroke={ORANGELO} strokeWidth={12} />
          <line x1={1000} y1={1010} x2={836} y2={1124} stroke={ORANGE} strokeWidth={46} />
          <line x1={992} y1={996} x2={832} y2={1106} stroke={ORANGEHI} strokeWidth={8} />
          <line x1={1006} y1={1026} x2={846} y2={1138} stroke={ORANGELO} strokeWidth={10} />
        </g>
        {/* gripper */}
        <g transform="rotate(-35 836 1124)">
          <rect x={804} y={1104} width={40} height={40} rx={6} fill="#3A4048" />
          <rect x={768} y={1100} width={44} height={12} rx={4} fill={STEELLO} /><rect x={768} y={1136} width={44} height={12} rx={4} fill={STEELLO} />
        </g>
      </svg>
      <Disc x={985} y={1300} d={92} color="#3A4048" shade="#272B32" />
      <Disc x={985} y={1300} d={34} color={STEEL} />
      <Disc x={1000} y={1010} d={84} color="#3A4048" shade="#272B32" />
      <Disc x={1000} y={1010} d={30} color={STEEL} />
    </Paper>

    {/* cool daylight from the top-left, vignette, grain */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 800px 700px at 12% 12%, rgba(235,250,255,0.32), rgba(235,250,255,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 56%, rgba(20,40,50,0.14) 100%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.35}} />
  </AbsoluteFill>
);
