// Backdrop gym: bright training room in cream and coral. Wide coral stripe on the wall, dumbbell rack and a kettlebell at
// the left edge, hanging punching bag and a flat bench at the right edge, dark rubber floor with a lane line. floorY 1440.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GRAIN, Paper, Slab, Disc} from '../lib/paper/kit';

const FY = 1440;
const CORAL = '#E4674F', CORALLO = '#B8483A', CORALHI = '#F08B74';
const IRON = '#3A3F47', IRONLO = '#24272D', IRONHI = '#565C66', STEEL = '#B9C1C6', STEELLO = '#838D93';
const TEAL = '#3E9C96', GOLD = '#F2B93B';
const Sv: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>{children}</svg>
);

const Dumbbell: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = IRON}) => (
  <>
    <Slab x={x + 22 * s} y={y + 16 * s} w={56 * s} h={12 * s} color={STEEL} shade={STEELLO} shadeH={0.4} r={4} />
    <Slab x={x} y={y} w={28 * s} h={44 * s} color={color} hi={IRONHI} hiH={0.14} shade={IRONLO} shadeH={0.2} r={7} />
    <Slab x={x + 72 * s} y={y} w={28 * s} h={44 * s} color={color} hi={IRONHI} hiH={0.14} shade={IRONLO} shadeH={0.2} r={7} />
  </>
);

export const Gym: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{backgroundColor: '#F1E3C8'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.6}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 700px 560px at 50% 36%, rgba(255,255,255,0.24), rgba(255,255,255,0) 72%)'}} />

    {/* wall stripes: one wide coral band with a thin teal line under it, low on the wall */}
    <Paper lift={2}>
      <Slab x={-10} y={980} w={1100} h={96} color={CORAL} hi={CORALHI} hiH={0.1} shade={CORALLO} shadeH={0.1} r={0} />
      <Slab x={-10} y={1096} w={1100} h={18} color={TEAL} r={0} />
    </Paper>
    {/* grey kick panel */}
    <Paper lift={3}>
      <Slab x={-10} y={1200} w={1100} h={FY - 1200 + 4} color="#C9C3B4" shade="#ADA696" shadeH={0.1} r={0} />
      <Slab x={-10} y={1192} w={1100} h={12} color="#948D7E" r={0} />
    </Paper>

    {/* floor: rubber tiles with flecks and a painted lane */}
    <Slab x={-20} y={FY} w={1120} h={500} color="#3B4046" r={0} />
    <Sv>
      {[-5, -3, -1, 1, 3, 5].map((c) => <line key={c} x1={540 + c * 100} y1={FY} x2={540 + c * 250} y2={1920} stroke="rgba(0,0,0,0.22)" strokeWidth={3} />)}
      <polygon points={`-40,${FY + 250} 1120,${FY + 250} 1120,${FY + 276} -40,${FY + 276}`} fill={GOLD} opacity={0.85} />
      {[[120, 1500], [330, 1560], [610, 1510], [880, 1590], [210, 1790], [520, 1830], [770, 1770], [980, 1850], [420, 1640], [700, 1660]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill={[CORAL, TEAL, GOLD][i % 3]} opacity={0.7} />
      ))}
    </Sv>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 0, top: FY + 96 + i * 130, width: 1080, height: 3, background: 'rgba(0,0,0,0.2)'}} />)}
    <div style={{position: 'absolute', left: 0, top: FY, width: 1080, height: 480, background: 'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0) 100px)'}} />
    <Slab x={-20} y={FY - 14} w={1120} h={18} color="#7E786A" r={0} />

    {/* left: dumbbell rack, three shelves */}
    <Paper lift={9}>
      {[18, 262].map((x) => <Slab key={x} x={x} y={1010} w={20} h={FY - 1010 - 8} color={IRON} hi={IRONHI} hiH={0.03} r={4} />)}
      {[1106, 1226, 1346].map((y) => <Slab key={y} x={-20} y={y} w={320} h={20} color={IRONHI} shade={IRON} shadeH={0.4} r={4} rot={0} />)}
    </Paper>
    <Paper lift={6}>
      <Dumbbell x={46} y={1064} s={0.92} color={CORAL} />
      <Dumbbell x={158} y={1064} s={0.92} color={CORAL} />
      <Dumbbell x={40} y={1180} color={TEAL} />
      <Dumbbell x={154} y={1180} color={TEAL} />
      <Dumbbell x={34} y={1296} s={1.1} />
      <Dumbbell x={156} y={1296} s={1.1} />
    </Paper>
    {/* kettlebell on the floor */}
    <Paper lift={8}>
      <Sv><path d="M330 1420 C318 1372 336 1350 366 1350 C396 1350 414 1372 402 1420" stroke={IRON} strokeWidth={16} fill="none" strokeLinecap="round" /></Sv>
      <Disc x={366} y={1460} d={104} color={IRON} shade={IRONLO} />
      <Slab x={336} y={1444} w={60} h={26} color={GOLD} r={6} />
    </Paper>

    {/* right: punching bag on a chain */}
    <Paper lift={10}>
      <Slab x={880} y={250} w={190} h={22} color={IRON} r={6} />
      <Sv>
        <g stroke={STEELLO} strokeWidth={6} strokeLinecap="round"><line x1={972} y1={270} x2={932} y2={470} /><line x1={972} y1={270} x2={1012} y2={470} /><line x1={972} y1={270} x2={972} y2={470} /></g>
      </Sv>
      <Slab x={904} y={456} w={136} h={470} color={CORAL} hi={CORALHI} hiH={0.03} shade={CORALLO} shadeH={0.07} r="26px 26px 44px 44px">
        <div style={{position: 'absolute', left: 0, top: 70, width: 136, height: 22, background: '#F6EBD0'}} />
        <div style={{position: 'absolute', left: 0, top: 360, width: 136, height: 22, background: '#F6EBD0'}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 26, height: 470, background: 'rgba(255,255,255,0.14)'}} />
        <div style={{position: 'absolute', right: 0, top: 0, width: 30, height: 470, background: 'rgba(0,0,0,0.14)'}} />
      </Slab>
      <Slab x={896} y={444} w={152} h={26} color={IRON} hi={IRONHI} hiH={0.3} r={10} />
    </Paper>

    {/* right: flat bench with a towel and a bottle */}
    <Paper lift={9}>
      {[800, 1040].map((x) => <Slab key={x} x={x} y={1356} w={18} h={FY - 1356 + 2} color={IRON} r={3} />)}
      <Slab x={780} y={1436} w={60} h={14} color={IRON} r={5} />
      <Slab x={1020} y={1436} w={60} h={14} color={IRON} r={5} />
      <Slab x={760} y={1310} w={340} h={50} color="#2B2F36" hi={IRONHI} hiH={0.2} shade={IRONLO} shadeH={0.24} r={16} />
      <Slab x={960} y={1284} w={140} h={32} color="#F6EBD0" shade="#D9CBA8" shadeH={0.3} r={8} />
      <Slab x={972} y={1290} w={120} h={8} color={TEAL} r={4} />
      <Slab x={800} y={1230} w={44} h={82} color={TEAL} hi="#62B8B2" hiH={0.14} shade="#2C7873" shadeH={0.16} r="8px 8px 6px 6px" />
      <Slab x={810} y={1210} w={24} h={24} color="#F6EBD0" r={5} />
    </Paper>

    <AbsoluteFill style={{background: 'radial-gradient(ellipse 800px 700px at 12% 10%, rgba(255,246,214,0.34), rgba(255,246,214,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 56%, rgba(90,50,20,0.13) 100%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.35}} />
  </AbsoluteFill>
);
