// Backdrop campsite-night: outdoor night in deep blue and pine green. Crescent moon and stars, three layers of mountains,
// pines at both edges, orange tent at the right, campfire with logs at the left, dark grass ground. floorY 1440.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GRAIN, Paper, Slab, Disc} from '../lib/paper/kit';

const TENT = '#E8843C', TENTLO = '#B85F22', TENTHI = '#F4A562';
const Sv: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>{children}</svg>
);

// a pine: stacked triangles on a trunk. (x, y) is the base centre.
const Pine: React.FC<{x: number; y: number; h: number; c1: string; c2: string}> = ({x, y, h, c1, c2}) => {
  const tiers = 5, w = h * 0.42;
  return (
    <>
      <rect x={x - h * 0.03} y={y - h * 0.16} width={h * 0.06} height={h * 0.18} fill="#4A3526" />
      {Array.from({length: tiers}).map((_, i) => {
        const k = i / tiers, ty = y - h * 0.12 - k * h * 0.74, tw = w * (1 - k * 0.72), th = h * 0.3;
        return <path key={i} d={`M${x} ${ty - th} L${x + tw / 2} ${ty} L${x - tw / 2} ${ty} Z`} fill={i % 2 ? c2 : c1} />;
      })}
    </>
  );
};

// fixed star field (x, y, radius)
const STARS = [[90, 380, 5], [250, 470, 4], [420, 350, 6], [560, 520, 4], [700, 400, 5], [840, 330, 4], [980, 470, 6], [330, 640, 4], [640, 690, 5], [800, 600, 4], [500, 800, 4], [930, 760, 5], [60, 700, 4], [740, 860, 4], [380, 920, 4]];

export const CampsiteNight: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(#141C3A 0%, #1E2C55 42%, #2C4A6E 62%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.6}} />

    {/* stars and a crescent moon */}
    <Sv>{STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#F6EFCB" opacity={0.55 + (i % 3) * 0.15} />)}</Sv>
    <div style={{position: 'absolute', left: 30, top: 440, width: 300, height: 300, background: 'radial-gradient(circle, rgba(246,239,203,0.22), rgba(246,239,203,0) 66%)'}} />
    <Paper lift={3}>
      <Sv><path d="M214 520 A74 74 0 1 0 214 668 A58 58 0 1 1 214 520 Z" fill="#F6EFCB" /></Sv>
    </Paper>

    {/* mountains: three cut layers, far to near */}
    <Paper lift={4}><Sv><path d="M-60 1120 L120 900 L260 1020 L430 830 L600 1010 L760 880 L940 1040 L1140 900 L1140 1500 L-60 1500 Z" fill="#35517A" /><path d="M430 830 L470 876 L440 890 L410 870 Z M120 900 L150 934 L120 946 L96 930 Z M760 880 L792 916 L764 928 L738 906 Z" fill="#DCE6EE" /></Sv></Paper>
    <Paper lift={5}><Sv><path d="M-60 1230 L80 1090 L240 1190 L400 1060 L560 1200 L720 1100 L900 1210 L1140 1080 L1140 1500 L-60 1500 Z" fill="#274063" /></Sv></Paper>
    <Paper lift={5}><Sv><path d="M-60 1330 C120 1250 260 1290 420 1300 C600 1310 760 1250 900 1270 C1010 1286 1080 1300 1140 1290 L1140 1500 L-60 1500 Z" fill="#1D3350" /></Sv></Paper>

    {/* ground */}
    <Paper lift={5}><Sv><path d="M-60 1440 C200 1420 420 1436 620 1428 C820 1420 980 1438 1140 1430 L1140 2000 L-60 2000 Z" fill="#1F3B36" /></Sv></Paper>
    <Sv>
      {[[140, 1560, 160], [500, 1620, 220], [820, 1700, 180], [300, 1800, 240], [720, 1840, 160]].map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height={8} rx={4} fill="rgba(0,0,0,0.2)" />)}
      {[[90, 1500], [130, 1506], [560, 1486], [600, 1492], [940, 1560], [420, 1700], [460, 1706]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l8 -26 l8 26 Z`} fill="#2E5A50" />)}
    </Sv>

    {/* pines at both edges */}
    <Paper lift={8}>
      <Sv>
        <Pine x={40} y={1470} h={760} c1="#1E4A40" c2="#235549" />
        <Pine x={170} y={1456} h={520} c1="#27604F" c2="#2D6C59" />
        <Pine x={1046} y={1474} h={840} c1="#1E4A40" c2="#235549" />
        <Pine x={930} y={1300} h={300} c1="#22524A" c2="#285D52" />
      </Sv>
    </Paper>

    {/* right: tent */}
    <Paper lift={9}>
      <Sv>
        <path d="M640 1456 L800 1180 L990 1456 Z" fill={TENT} />
        <path d="M800 1180 L990 1456 L900 1456 Z" fill={TENTLO} />
        <path d="M800 1180 L716 1456 L640 1456 Z" fill={TENTHI} />
        <path d="M800 1250 L860 1456 L740 1456 Z" fill="#3A2416" />
        <path d="M800 1250 L812 1456 L740 1456 Z" fill="#5A3A22" />
        <g stroke="#D9CBA8" strokeWidth={4} strokeLinecap="round"><line x1={800} y1={1180} x2={610} y2={1470} /><line x1={800} y1={1180} x2={1020} y2={1470} /></g>
        <rect x={604} y={1462} width={10} height={22} rx={3} fill="#8F6238" /><rect x={1016} y={1462} width={10} height={22} rx={3} fill="#8F6238" />
      </Sv>
    </Paper>

    {/* left: campfire, logs, a stump */}
    <div style={{position: 'absolute', left: 150, top: 1180, width: 520, height: 460, background: 'radial-gradient(ellipse at 50% 60%, rgba(255,170,70,0.42), rgba(255,170,70,0) 66%)'}} />
    <Paper lift={7}>
      <Slab x={300} y={1466} w={170} h={30} color="#6B4A30" shade="#4A3220" shadeH={0.4} r={14} rot={10} />
      <Slab x={340} y={1466} w={170} h={30} color="#7A5638" shade="#4A3220" shadeH={0.4} r={14} rot={-10} />
      <Sv>
        <path d="M352 1470 C330 1410 372 1380 384 1320 C410 1366 462 1396 448 1470 Z" fill="#F0892B" />
        <path d="M372 1470 C358 1430 392 1410 400 1370 C420 1404 440 1428 432 1470 Z" fill="#F7C64A" />
        <path d="M390 1470 C384 1448 402 1436 404 1418 C416 1436 422 1452 418 1470 Z" fill="#FFF0B8" />
        {[[330, 1300, 5], [450, 1270, 4], [404, 1240, 4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#F7C64A" />)}
      </Sv>
      {[[278, 1490], [316, 1506], [470, 1506], [508, 1490]].map(([x, y]) => <Disc key={x} x={x} y={y} d={30} color="#7C8590" shade="#5A626C" />)}
    </Paper>
    <Paper lift={7}>
      <Slab x={150} y={1500} w={96} h={70} color="#6B4A30" shade="#4A3220" shadeH={0.3} r={8} />
      <Slab x={142} y={1488} w={112} h={26} color="#C9A06A" shade="#A9824F" shadeH={0.4} r={13} />
    </Paper>

    {/* cool moonlight from the top-left, vignette, grain */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 760px 660px at 14% 22%, rgba(190,210,255,0.16), rgba(190,210,255,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(4,8,24,0.36) 100%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.35}} />
  </AbsoluteFill>
);
