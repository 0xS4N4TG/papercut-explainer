// Backdrop podcast-studio: night studio in slate-indigo. Acoustic foam wall (low contrast), desk with a boom-arm mic and
// mixer at the left edge, shelf with a blank glowing red light box and headphones plus a floor speaker at the right edge,
// dark wood floor with a round rust rug. floorY 1440.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GRAIN, Paper, Slab, Disc} from '../lib/paper/kit';

const FY = 1440;
const WOOD = '#C28B57', WOODLO = '#8A5A36', WOODHI = '#D9A46E';
const INK = '#1C1F2A', STEEL = '#C9CFCF', STEELLO = '#8E9697';

const Foam: React.FC = () => {
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
    const x = -60 + c * 150, y = 440 + r * 150, alt = (r + c) % 2 === 0;
    cells.push(
      <Slab key={`${r}_${c}`} x={x} y={y} w={144} h={144} r={6} color={alt ? '#363D54' : '#2C3246'} grain={0.5}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: alt ? 12 + i * 32 : 10, top: alt ? 10 : 12 + i * 32, width: alt ? 22 : 124, height: alt ? 124 : 22, borderRadius: 4, background: 'rgba(0,0,0,0.16)', boxShadow: 'inset 1.5px 1.5px 0 rgba(255,255,255,0.07)'}} />
        ))}
      </Slab>,
    );
  }
  return <>{cells}</>;
};

export const PodcastStudio: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{backgroundColor: '#2A3044'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.6}} />
    <Paper lift={2}><Foam /></Paper>
    {/* the foam fades out toward the calm centre */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 520px 620px at 50% 40%, rgba(42,48,68,0.92), rgba(42,48,68,0) 78%)'}} />

    {/* skirting */}
    <Paper lift={3}>
      <Slab x={-10} y={1080} w={1100} h={FY - 1080 + 4} color="#232838" shade="#1B1F2C" shadeH={0.12} r={0} />
      <Slab x={-10} y={1070} w={1100} h={18} color="#3C4460" r={0} />
    </Paper>

    {/* floor: dark planks + round rug */}
    <Slab x={-20} y={FY} w={1120} h={500} color="#5B4636" r={0} />
    {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 0, top: FY + 40 + i * 74 + i * i * 6, width: 1080, height: 3, background: 'rgba(30,18,10,0.3)'}} />)}
    {[130, 420, 700, 960].map((x, i) => <div key={x} style={{position: 'absolute', left: x, top: FY + (i % 2 ? 40 : 0), width: 3, height: 80, background: 'rgba(30,18,10,0.25)'}} />)}
    <div style={{position: 'absolute', left: 0, top: FY, width: 1080, height: 480, background: 'linear-gradient(rgba(10,8,16,0.5), rgba(10,8,16,0) 110px)'}} />
    <Paper lift={4}>
      <Slab x={170} y={1570} w={740} h={250} r="50%" color="#B5533C" shade="#8F3D2B" shadeH={0.1} />
      <Slab x={228} y={1596} w={624} h={194} r="50%" color="#D9794F" />
      <Slab x={300} y={1624} w={480} h={136} r="50%" color="#E9B98A" />
    </Paper>
    <Slab x={-20} y={FY - 16} w={1120} h={20} color="#3A2C22" r={0} />

    {/* left: desk, mixer, boom-arm mic with pop filter */}
    <Paper lift={8}>
      <Slab x={-20} y={1184} w={280} h={FY - 1184 - 14} color={WOODLO} shade="#6E4528" shadeH={0.1} r={4}>
        <div style={{position: 'absolute', left: 40, top: 30, width: 200, height: 86, borderRadius: 6, background: 'rgba(0,0,0,0.16)', boxShadow: 'inset 2px 2px 0 rgba(255,255,255,0.12)'}} />
        <div style={{position: 'absolute', left: 124, top: 66, width: 34, height: 10, borderRadius: 5, background: '#E0B070'}} />
      </Slab>
      <Slab x={-20} y={1150} w={320} h={36} color={WOOD} hi={WOODHI} hiH={0.3} shade={WOODLO} shadeH={0.3} r={6} />
      {/* mixer */}
      <Slab x={150} y={1096} w={136} h={56} color="#3A4052" shade="#262B3A" shadeH={0.3} r={8}>
        {['#F5C542', '#58C9B9', '#E86A5C', '#F3EEE6'].map((c, i) => <div key={c} style={{position: 'absolute', left: 14 + i * 30, top: 12, width: 18, height: 18, borderRadius: 18, background: c, boxShadow: '1.5px 2px 0 rgba(0,0,0,0.4)'}} />)}
      </Slab>
    </Paper>
    <Paper lift={7}>
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        {/* clamp + two arm segments + springs */}
        <rect x={22} y={1118} width={56} height={34} rx={6} fill="#14161E" />
        <g strokeLinecap="round" fill="none">
          <line x1={50} y1={1124} x2={128} y2={842} stroke={INK} strokeWidth={18} />
          <line x1={46} y1={1118} x2={122} y2={846} stroke="#3B4054" strokeWidth={5} />
          <line x1={128} y1={842} x2={262} y2={912} stroke={INK} strokeWidth={18} />
          <line x1={132} y1={834} x2={262} y2={902} stroke="#3B4054" strokeWidth={5} />
          <line x1={262} y1={908} x2={262} y2={952} stroke={INK} strokeWidth={12} />
        </g>
        <circle cx={128} cy={842} r={17} fill="#F5C542" />
        <circle cx={128} cy={842} r={7} fill="#B98A1E" />
      </svg>
      {/* mic: shock ring, body, grille */}
      <Slab x={222} y={948} w={80} h={150} r={40} color={STEEL} shade={STEELLO} shadeH={0.34} />
      <Slab x={222} y={948} w={80} h={84} r="40px 40px 10px 10px" color="#3A3F4D">
        {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 10, top: 16 + i * 16, width: 60, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.16)'}} />)}
      </Slab>
      <Slab x={214} y={1030} w={96} h={14} r={7} color="#F5C542" shade="#B98A1E" shadeH={0.4} />
    </Paper>
    <Paper lift={5}>
      <Disc x={352} y={1004} d={118} color="#14161E" />
      <Disc x={352} y={1004} d={98} color="#4A5066" />
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}><line x1={300} y1={1060} x2={320} y2={1040} stroke="#14161E" strokeWidth={8} strokeLinecap="round" /></svg>
    </Paper>

    {/* right: shelves, blank glowing light box, headphones, floor speaker */}
    <div style={{position: 'absolute', left: 790, top: 560, width: 330, height: 260, background: 'radial-gradient(ellipse at 55% 50%, rgba(240,80,60,0.42), rgba(240,80,60,0) 68%)'}} />
    <Paper lift={7}>
      <Slab x={820} y={770} w={290} h={26} color={WOOD} hi={WOODHI} hiH={0.3} shade={WOODLO} shadeH={0.35} r={4} />
      <Slab x={850} y={1010} w={260} h={26} color={WOOD} hi={WOODHI} hiH={0.3} shade={WOODLO} shadeH={0.35} r={4} />
      {[846, 1040].map((x) => <Slab key={x} x={x} y={796} w={12} h={26} color="#14161E" r={2} />)}
      {/* light box, no lettering */}
      <Slab x={856} y={660} w={200} h={110} color="#1B1E28" r={12} />
      <Slab x={870} y={674} w={172} h={82} color="#E5523F" hi="#F47C63" hiH={0.4} shade="#B93626" shadeH={0.18} r={8} />
      {/* a few blank records leaning on the lower shelf */}
      <Slab x={972} y={918} w={18} h={92} color="#58C9B9" shade="#3A9F90" shadeH={0.2} r={3} />
      <Slab x={992} y={906} w={18} h={104} color="#F5C542" shade="#C39A24" shadeH={0.2} r={3} />
      <Slab x={1012} y={924} w={20} h={86} color="#E9B98A" shade="#C08B5C" shadeH={0.2} r={3} rot={5} />
    </Paper>
    <Paper lift={6}>
      {/* headphones on a stand */}
      <Slab x={903} y={880} w={10} h={130} color={STEEL} shade={STEELLO} shadeH={0.3} r={4} />
      <Slab x={878} y={1000} w={60} h={12} color={STEEL} r={6} />
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <path d="M866 930 C866 850 950 850 950 930" stroke="#14161E" strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d="M872 922 C874 866 942 866 944 922" stroke="#4A5066" strokeWidth={4} fill="none" strokeLinecap="round" />
      </svg>
      <Slab x={852} y={918} w={30} h={58} color="#E5523F" shade="#B93626" shadeH={0.3} r={12} />
      <Slab x={934} y={918} w={30} h={58} color="#E5523F" shade="#B93626" shadeH={0.3} r={12} />
    </Paper>
    <Paper lift={9}>
      <Slab x={872} y={1130} w={230} h={FY - 1130 - 12} color="#22252F" hi="#30343F" hiH={0.03} shade="#171920" shadeH={0.08} r={10} />
      <Disc x={980} y={1320} d={136} color="#14161E" />
      <Disc x={980} y={1320} d={104} color="#565C70" shade="#3B4050" />
      <Disc x={980} y={1320} d={36} color="#22252F" />
      <Disc x={980} y={1196} d={64} color="#14161E" />
      <Disc x={980} y={1196} d={40} color="#F5C542" shade="#C39A24" />
    </Paper>

    {/* warm key light from the top-left, cool rim, vignette, grain */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 760px 700px at 14% 16%, rgba(255,196,120,0.17), rgba(255,196,120,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(6,6,16,0.34) 100%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.35}} />
  </AbsoluteFill>
);
