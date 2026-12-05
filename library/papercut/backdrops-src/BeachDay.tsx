// Backdrop beach-day: sunny beach in layered paper. Pale sky with a sun and two small clouds, three wavy sea bands with a
// foam edge, sand floor. Striped parasol and towel at the left edge, leaning palm and a sandcastle at the right edge,
// beach ball on the sand. floorY 1440.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GRAIN, Paper, Slab, Disc} from '../lib/paper/kit';

// floorY 1440: where a critter's feet stand on the sand
const RED = '#D9534A', REDLO = '#AE3A33', CREAM = '#F6EBD0';
const SAND = '#EBD3A0', SANDLO = '#D2B278', WET = '#D9BE8C';

// a wavy-topped band from y to the bottom of the frame
const wave = (y: number, amp: number, len: number, phase = 0) => {
  let d = `M-40 ${y}`;
  for (let x = -40, i = 0; x < 1120; x += len / 2, i++) d += ` Q${x + len / 4} ${y + ((i + phase) % 2 ? amp : -amp)} ${x + len / 2} ${y}`;
  return d + ' L1120 1990 L-40 1990 Z';
};

const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <>
    <Slab x={x} y={y + 34 * s} w={230 * s} h={54 * s} r={27 * s} color="#FBFBF4" shade="#E3EDED" shadeH={0.3} />
    <Disc x={x + 78 * s} y={y + 36 * s} d={84 * s} color="#FBFBF4" />
    <Disc x={x + 146 * s} y={y + 44 * s} d={64 * s} color="#FBFBF4" />
  </>
);

// parasol canopy: a dome clipped from stripes that fan out from the apex, with a scalloped hem. (cx, cy) is the hem's centre.
const Canopy: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => {
  const n = 7, h = r * 0.62, seg = (2 * r) / n;
  return (
    <>
      <clipPath id="canopy"><path d={`M${cx - r} ${cy} A${r} ${h} 0 0 1 ${cx + r} ${cy} Z`} /></clipPath>
      <g clipPath="url(#canopy)">
        {Array.from({length: n}).map((_, i) => (
          <polygon key={i} points={`${cx},${cy - h - 40} ${cx - r + i * seg - (i - n / 2) * 30},${cy + 4} ${cx - r + (i + 1) * seg - (i + 1 - n / 2) * 30},${cy + 4}`} fill={i % 2 ? CREAM : RED} />
        ))}
        <path d={`M${cx - r} ${cy} A${r} ${h} 0 0 1 ${cx + r} ${cy} L${cx + r} ${cy - 26} A${r} ${h} 0 0 0 ${cx - r} ${cy - 26} Z`} fill="rgba(120,30,20,0.16)" />
      </g>
      {Array.from({length: n}).map((_, i) => <circle key={i} cx={cx - r + (i + 0.5) * seg} cy={cy - 2} r={seg / 2} fill={i % 2 ? CREAM : RED} clipPath="url(#hem)" />)}
      <clipPath id="hem"><rect x={cx - r - 10} y={cy - 2} width={2 * r + 20} height={seg} /></clipPath>
    </>
  );
};

export const BeachDay: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(#A9DCEE 0%, #C9EAF1 45%, #EAF5E6 54%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.6}} />

    {/* sun with a paper halo, small clouds near the edges */}
    <Paper lift={3}>
      <Disc x={892} y={520} d={236} color="#FBE7A6" />
      <Disc x={892} y={520} d={160} color="#F7C64A" shade="#E9A92C" />
    </Paper>
    <Paper lift={4}>
      <Cloud x={-50} y={600} />
      <Cloud x={690} y={742} s={0.8} />
    </Paper>

    {/* sea: three bands, each a cut sheet, then foam and wet sand */}
    <Paper lift={4}><svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}><path d={wave(1010, 9, 180)} fill="#6CC0D2" /></svg></Paper>
    <Paper lift={5}><svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}><path d={wave(1090, 12, 220, 1)} fill="#44A6BF" /></svg></Paper>
    <Paper lift={5}><svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}><path d={wave(1180, 14, 260)} fill="#2F8CAA" /></svg></Paper>
    <Paper lift={3}><svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}><path d={wave(1262, 12, 200, 1)} fill="#F6FBF6" /></svg></Paper>
    <Paper lift={2}><svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}><path d={wave(1284, 12, 200, 1)} fill={WET} /></svg></Paper>
    <Paper lift={4}><svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}><path d={wave(1350, 10, 420)} fill={SAND} /></svg></Paper>
    <AbsoluteFill style={{top: 1340, backgroundImage: `url(${GRAIN})`, backgroundSize: '380px', mixBlendMode: 'multiply', opacity: 0.5}} />
    {/* sand ripples and a few shells */}
    {[[150, 1490, 150], [520, 1530, 210], [820, 1640, 170], [330, 1790, 240], [760, 1830, 150]].map(([x, y, w]) => (
      <div key={`${x}`} style={{position: 'absolute', left: x, top: y, width: w, height: 8, borderRadius: 4, background: 'rgba(170,130,70,0.28)'}} />
    ))}

    {/* left: parasol, towel, bucket */}
    <Paper lift={6}>
      <Slab x={40} y={1560} w={300} h={150} color="#58BFC9" shade="#3D98A3" shadeH={0.08} r={10} rot={-4}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 30 + i * 70, top: 0, width: 30, height: 150, background: CREAM}} />)}
      </Slab>
    </Paper>
    <Paper lift={9}>
      <Slab x={150} y={880} w={14} h={660} color="#EFE2C4" shade="#C9B78E" shadeH={0.1} r={6} />
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <g transform="rotate(-7 157 900)"><Canopy cx={157} cy={900} r={290} /></g>
      </svg>
      <Disc x={136} y={716} d={26} color={REDLO} />
    </Paper>
    <Paper lift={6}>
      <Slab x={356} y={1500} w={84} h={80} color="#F7C64A" hi="#FBDD85" hiH={0.16} shade="#D99F22" shadeH={0.22} r="6px 6px 16px 16px" />
      <Slab x={348} y={1492} w={100} h={16} color="#D99F22" r={8} />
      <Slab x={452} y={1470} w={10} h={96} color={RED} shade={REDLO} shadeH={0.3} r={5} rot={18} />
      <Slab x={456} y={1548} w={34} h={42} color={RED} shade={REDLO} shadeH={0.3} r="6px 6px 16px 16px" rot={18} />
    </Paper>

    {/* right: leaning palm */}
    <Paper lift={9}>
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <path d="M1010 1470 C1030 1240 1000 980 918 790 L960 778 C1050 980 1084 1240 1072 1470 Z" fill="#B98554" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${1012 - i * 9} ${1400 - i * 78} q34 -16 62 6`} stroke="#8F6238" strokeWidth={7} fill="none" strokeLinecap="round" />)}
        {[[-158, '#3F9B6A'], [-118, '#57B27C'], [-78, '#3F9B6A'], [-38, '#2F8459'], [8, '#57B27C'], [44, '#2F8459']].map(([a, c]) => (
          <g key={a as number} transform={`translate(938 786) rotate(${a})`}>
            <path d="M0 0 C70 -64 210 -66 300 6 C210 -6 90 10 0 0 Z" fill={c as string} />
            <path d="M6 -2 C90 -34 200 -34 286 4" stroke="rgba(20,70,45,0.35)" strokeWidth={4} fill="none" />
          </g>
        ))}
        <circle cx={952} cy={800} r={24} fill="#8F6238" /><circle cx={916} cy={808} r={21} fill="#A6744A" />
      </svg>
    </Paper>
    {/* sandcastle */}
    <Paper lift={7}>
      <Slab x={770} y={1380} w={220} h={86} color={SANDLO} hi="#E2C58E" hiH={0.14} shade="#B7965C" shadeH={0.18} r={6} />
      <Slab x={780} y={1300} w={66} h={96} color={SANDLO} hi="#E2C58E" hiH={0.12} r={5} />
      <Slab x={914} y={1300} w={66} h={96} color={SANDLO} hi="#E2C58E" hiH={0.12} r={5} />
      <Slab x={842} y={1250} w={76} h={140} color="#DDBF86" hi="#EBD3A0" hiH={0.1} r={5} />
      {[780, 806, 832, 914, 940, 966].map((x) => <Slab key={x} x={x} y={1286} w={16} h={18} color={SANDLO} r={3} />)}
      {[842, 872, 902].map((x) => <Slab key={x} x={x} y={1236} w={16} h={18} color="#DDBF86" r={3} />)}
      <Slab x={862} y={1330} w={36} h={62} color="#9C7B45" r="18px 18px 0 0" />
      <Slab x={878} y={1160} w={6} h={80} color="#8F6238" r={3} />
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}><path d="M884 1164 L940 1182 L884 1202 Z" fill={RED} /></svg>
    </Paper>
    {/* beach ball */}
    <Paper lift={7}>
      <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>
        <circle cx={610} cy={1700} r={70} fill="#F6FBF6" />
        <path d="M610 1630 C570 1660 570 1740 610 1770 C590 1740 590 1660 610 1630 Z" fill="#44A6BF" />
        <path d="M610 1630 A70 70 0 0 1 680 1700 C650 1672 630 1650 610 1630 Z" fill={RED} />
        <path d="M610 1770 A70 70 0 0 0 680 1700 C652 1722 632 1748 610 1770 Z" fill="#F7C64A" />
        <path d="M610 1630 A70 70 0 0 0 540 1700 C566 1672 588 1650 610 1630 Z" fill="#F7C64A" />
        <path d="M546 1728 A70 70 0 0 0 674 1728 A90 90 0 0 1 546 1728 Z" fill="rgba(0,40,60,0.14)" />
      </svg>
    </Paper>

    {/* sunlight from the top-left, grain */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 800px 700px at 14% 10%, rgba(255,250,220,0.36), rgba(255,250,220,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(20,70,90,0.10) 100%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.32}} />
  </AbsoluteFill>
);
