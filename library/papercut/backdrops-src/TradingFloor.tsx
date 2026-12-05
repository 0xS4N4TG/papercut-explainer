// Backdrop trading-floor: night desk in deep green-navy. Ticker band of blank up/down blocks across the top of the wall,
// stack of three chart monitors on a desk at the left edge, wall board with a rising line and a second desk at the right
// edge, dark carpet. floorY 1440.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GRAIN, Paper, Slab} from '../lib/paper/kit';

const FY = 1440;
const UP = '#3CC98A', DOWN = '#E5594A', GOLD = '#F5C542', DARK = '#0F1820', FRAME = '#33424F';
const WOOD = '#6B5140', WOODLO = '#4A372B';
const Sv: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>{children}</svg>
);

// candlesticks from a fixed list: [open, close, high, low] in 0..100 (higher = up the screen)
const CANDLES = [[30, 44, 50, 26], [44, 38, 48, 32], [38, 56, 60, 36], [56, 52, 64, 46], [52, 70, 76, 50], [70, 62, 74, 56], [62, 82, 88, 60]];
const Screen: React.FC<{x: number; y: number; w: number; h: number; rot?: number; shift?: number}> = ({x, y, w, h, rot = 0, shift = 0}) => (
  <Slab x={x} y={y} w={w} h={h} color={FRAME} r={10} rot={rot}>
    <div style={{position: 'absolute', left: 10, top: 10, width: w - 20, height: h - 20, borderRadius: 5, background: DARK, overflow: 'hidden'}}>
      {[0.25, 0.5, 0.75].map((p) => <div key={p} style={{position: 'absolute', left: 0, top: (h - 20) * p, width: '100%', height: 2, background: 'rgba(120,160,180,0.14)'}} />)}
      {CANDLES.map((c0, i) => {
        const c = CANDLES[(i + shift) % CANDLES.length];
        const H = h - 44, up = c[1] >= c[0], col = up ? UP : DOWN, cw = (w - 44) / CANDLES.length;
        const top = (v: number) => 12 + H * (1 - v / 100);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: 12 + i * cw + cw * 0.36, top: top(c[2]), width: 3, height: top(c[3]) - top(c[2]), background: col}} />
            <div style={{position: 'absolute', left: 12 + i * cw + cw * 0.12, top: top(Math.max(c[0], c[1])), width: cw * 0.56, height: Math.max(6, Math.abs(top(c[0]) - top(c[1]))), borderRadius: 2, background: col}} />
          </React.Fragment>
        );
      })}
    </div>
  </Slab>
);

export const TradingFloor: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{backgroundColor: '#1C2B33'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.6}} />
    {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: 90 + i * 180, top: 520, width: 3, height: 600, background: 'rgba(0,0,0,0.16)'}} />)}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 560px 600px at 50% 43%, rgba(90,140,150,0.20), rgba(90,140,150,0) 76%)'}} />

    {/* ticker band: blank blocks with up and down marks */}
    <Paper lift={5}>
      <Slab x={-10} y={436} w={1100} h={74} color={DARK} r={0} />
      <Slab x={-10} y={430} w={1100} h={10} color={FRAME} r={0} />
      <Slab x={-10} y={506} w={1100} h={10} color={FRAME} r={0} />
      <Sv>
        {Array.from({length: 9}).map((_, i) => {
          const x = 16 + i * 122, up = [1, 1, 0, 1, 0, 1, 1, 0, 1][i] === 1, c = up ? UP : DOWN;
          return (
            <g key={i}>
              <rect x={x} y={462} width={52} height={12} rx={6} fill="#C9D6DC" opacity={0.85} />
              <rect x={x} y={482} width={34} height={8} rx={4} fill="#6F8590" />
              <path d={up ? `M${x + 66} 486 l14 -24 l14 24 Z` : `M${x + 66} 462 l14 24 l14 -24 Z`} fill={c} />
            </g>
          );
        })}
      </Sv>
    </Paper>
    <div style={{position: 'absolute', left: 0, top: 510, width: 1080, height: 110, background: 'linear-gradient(rgba(60,201,138,0.10), rgba(60,201,138,0))'}} />

    {/* dado */}
    <Paper lift={3}>
      <Slab x={-10} y={1120} w={1100} h={FY - 1120 + 4} color="#14212A" shade="#0E181F" shadeH={0.1} r={0} />
      <Slab x={-10} y={1110} w={1100} h={14} color={FRAME} r={0} />
    </Paper>

    {/* floor: dark carpet with a faint grid */}
    <Slab x={-20} y={FY} w={1120} h={500} color="#22333B" r={0} />
    <Sv>
      {[-5, -3, -1, 1, 3, 5].map((c) => <line key={c} x1={540 + c * 100} y1={FY} x2={540 + c * 250} y2={1920} stroke="rgba(0,0,0,0.2)" strokeWidth={3} />)}
    </Sv>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 0, top: FY + 96 + i * 130, width: 1080, height: 3, background: 'rgba(0,0,0,0.18)'}} />)}
    <div style={{position: 'absolute', left: 0, top: FY, width: 1080, height: 480, background: 'linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0) 110px)'}} />
    <Slab x={-20} y={FY - 14} w={1120} h={18} color="#0E181F" r={0} />

    {/* left: desk with three stacked monitors, keyboard, mug */}
    <div style={{position: 'absolute', left: -60, top: 600, width: 460, height: 620, background: 'radial-gradient(ellipse at 40% 50%, rgba(60,201,138,0.22), rgba(60,201,138,0) 66%)'}} />
    <Paper lift={9}>
      <Slab x={-20} y={1214} w={300} h={FY - 1214 - 8} color={WOODLO} shade="#35271E" shadeH={0.1} r={4} />
      <Slab x={-20} y={1182} w={330} h={34} color={WOOD} hi="#84685A" hiH={0.3} shade={WOODLO} shadeH={0.3} r={6} />
      <Slab x={120} y={1100} w={18} h={86} color={FRAME} r={4} />
      <Slab x={84} y={1170} w={90} h={14} color={FRAME} r={7} />
      <Slab x={182} y={1160} w={116} h={22} color="#2A3944" r={5}>
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: 8 + i * 17, top: 6, width: 12, height: 9, borderRadius: 2, background: '#6F8590'}} />)}
      </Slab>
    </Paper>
    <Paper lift={8}>
      <Screen x={-30} y={880} w={290} h={230} />
      <Screen x={-20} y={650} w={250} h={210} rot={-3} shift={3} />
      <Screen x={168} y={700} w={150} h={170} rot={6} shift={5} />
    </Paper>

    {/* right: wall board with a rising line, second desk with a phone */}
    <div style={{position: 'absolute', left: 700, top: 500, width: 460, height: 520, background: 'radial-gradient(ellipse at 60% 50%, rgba(245,197,66,0.16), rgba(245,197,66,0) 66%)'}} />
    <Paper lift={8}>
      <Slab x={770} y={560} w={330} h={380} color={FRAME} r={12} />
      <Slab x={784} y={574} w={316} h={352} color={DARK} r={6}>
        {[0.25, 0.5, 0.75].map((p) => <div key={p} style={{position: 'absolute', left: 0, top: 352 * p, width: '100%', height: 2, background: 'rgba(120,160,180,0.14)'}} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: 22 + i * 46, bottom: 14, width: 28, height: 24 + [20, 34, 26, 48, 40, 64][i], borderRadius: 3, background: i === 2 ? DOWN : 'rgba(60,201,138,0.5)'}} />)}
      </Slab>
      <Sv>
        <path d="M800 850 L850 800 L890 824 L940 730 L984 760 L1040 650 L1090 620" stroke={GOLD} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={1040} cy={650} r={11} fill={GOLD} />
      </Sv>
    </Paper>
    <Paper lift={9}>
      <Slab x={820} y={1250} w={280} h={FY - 1250 - 8} color={WOODLO} shade="#35271E" shadeH={0.1} r={4} />
      <Slab x={790} y={1218} w={310} h={34} color={WOOD} hi="#84685A" hiH={0.3} shade={WOODLO} shadeH={0.3} r={6} />
      <Slab x={842} y={1176} w={110} h={44} color="#2A3944" shade="#1B2A36" shadeH={0.3} r={8} />
      <Slab x={834} y={1160} w={126} h={22} color="#3D4F5C" r={11} />
      <Slab x={990} y={1150} w={46} h={70} color="#E9E3D2" shade="#C9C1AC" shadeH={0.2} r="4px 4px 10px 10px" />
      <Slab x={1030} y={1166} w={20} h={34} color="#E9E3D2" r={10} />
    </Paper>

    <AbsoluteFill style={{background: 'radial-gradient(ellipse 700px 620px at 12% 12%, rgba(160,230,200,0.14), rgba(160,230,200,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.36) 100%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.35}} />
  </AbsoluteFill>
);
