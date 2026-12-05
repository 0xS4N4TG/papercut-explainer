// Backdrop newsroom: cool TV studio in navy and ice blue. Dark map panel and the end of a curved anchor desk with a mic
// at the left edge, studio camera on a tripod and a hanging stage light at the right edge, glossy dark floor. floorY 1440.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GRAIN, Paper, Slab, Disc} from '../lib/paper/kit';

const FY = 1440;
const NAVY = '#22395C', NAVYLO = '#172945', NAVYHI = '#34527F';
const ICE = '#DCE8EE', RED = '#D9483B', STEELLO = '#7F8C92', DARK = '#1B2230';
const Sv: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1240} height={2060} viewBox="-80 -60 1240 2060" style={{position: 'absolute', left: -80, top: -60}}>{children}</svg>
);

export const Newsroom: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{backgroundColor: '#C9DAE3'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.6}} />
    {/* tall wall panels with thin seams, lighter in the calm centre */}
    {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 108 + i * 216, top: 0, width: 4, height: 1110, background: 'rgba(40,70,100,0.14)'}} />)}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 620px 620px at 50% 42%, rgba(255,255,255,0.30), rgba(255,255,255,0) 74%)'}} />

    {/* navy dado with a light strip */}
    <Paper lift={3}>
      <Slab x={-10} y={1110} w={1100} h={FY - 1110 + 4} color={NAVY} shade={NAVYLO} shadeH={0.1} r={0} />
      <Slab x={-10} y={1096} w={1100} h={20} color="#8FD3E8" hi="#C7ECF6" hiH={0.4} r={0} />
    </Paper>
    <div style={{position: 'absolute', left: 0, top: 1070, width: 1080, height: 70, background: 'linear-gradient(rgba(143,211,232,0), rgba(143,211,232,0.28), rgba(143,211,232,0))'}} />

    {/* left: map panel (blank continents) */}
    <Paper lift={7}>
      <Slab x={-20} y={540} w={330} h={380} color={DARK} r={14} />
      <Slab x={-20} y={558} w={312} h={344} color={NAVY} hi={NAVYHI} hiH={0.05} r={8} />
      <Sv>
        <g fill="#8FD3E8">
          <path d="M-10 640 C30 610 90 620 110 650 C130 690 90 700 80 740 C70 780 40 800 20 770 C0 740 -20 700 -10 640 Z" />
          <path d="M60 790 C90 780 110 800 104 840 C98 870 76 884 64 860 C54 836 50 806 60 790 Z" />
          <path d="M150 620 C190 600 250 610 268 640 C282 668 250 690 222 690 C200 700 196 730 174 724 C150 716 140 660 150 620 Z" />
          <path d="M186 744 C214 734 244 752 240 792 C236 830 206 842 192 812 C182 790 176 760 186 744 Z" />
        </g>
        {[[58, 690], [206, 656], [214, 790]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={8} fill={RED} />)}
        <g stroke="rgba(255,255,255,0.12)" strokeWidth={3}>{[610, 690, 770, 850].map((y) => <line key={y} x1={-20} y1={y} x2={292} y2={y} />)}</g>
      </Sv>
    </Paper>

    {/* floor: glossy dark blue with soft reflections */}
    <Slab x={-20} y={FY} w={1120} h={500} color="#1E2B44" r={0} />
    <div style={{position: 'absolute', left: 0, top: FY, width: 1080, height: 480, background: 'linear-gradient(rgba(143,211,232,0.30), rgba(143,211,232,0) 140px)'}} />
    {[180, 470, 760].map((x, i) => <div key={x} style={{position: 'absolute', left: x, top: FY + 40, width: 150, height: 420, background: 'linear-gradient(rgba(220,232,238,0.10), rgba(220,232,238,0))', transform: `skewX(${-12 + i * 12}deg)`}} />)}
    <Slab x={-20} y={FY - 14} w={1120} h={18} color={NAVYLO} r={0} />

    {/* left: end of the anchor desk, mic, papers */}
    <Paper lift={9}>
      <Slab x={-40} y={1206} w={330} h={FY - 1206 - 6} color={NAVY} hi={NAVYHI} hiH={0.04} shade={NAVYLO} shadeH={0.1} r="0 40px 8px 0">
        <div style={{position: 'absolute', left: 0, top: 70, width: 330, height: 16, background: '#8FD3E8'}} />
        <div style={{position: 'absolute', left: 0, top: 96, width: 330, height: 6, background: 'rgba(143,211,232,0.5)'}} />
      </Slab>
      <Slab x={-40} y={1176} w={350} h={34} color={ICE} hi="#F4F9FB" hiH={0.3} shade="#AFC3CD" shadeH={0.3} r="0 17px 17px 0" />
      <Slab x={40} y={1152} w={120} h={26} color="#F6F0E2" shade="#D9CFB8" shadeH={0.2} r={3} rot={-4} />
      <Slab x={54} y={1146} w={120} h={26} color="#FBF7EC" r={3} rot={3} />
      {/* desk mic on a gooseneck */}
      <Slab x={210} y={1160} w={56} h={18} color={DARK} r={6} />
      <Sv><path d="M238 1162 C238 1100 250 1070 270 1050" stroke={DARK} strokeWidth={8} fill="none" strokeLinecap="round" /></Sv>
      <Slab x={254} y={1010} w={36} h={56} color="#3A4458" shade={DARK} shadeH={0.3} r={18} rot={32} />
    </Paper>

    {/* right: hanging stage light */}
    <Paper lift={6}>
      <Slab x={966} y={-10} w={10} h={330} color={DARK} r={3} />
      <Slab x={916} y={316} w={110} h={20} color={STEELLO} r={6} />
      <Slab x={900} y={330} w={140} h={150} color={DARK} hi="#2C3648" hiH={0.2} r="12px 12px 30px 30px" rot={-10} />
      <Slab x={890} y={452} w={150} h={34} color="#F5E7A8" hi="#FFF8D6" hiH={0.4} r={10} rot={-10} />
      <Slab x={860} y={356} w={50} h={90} color={DARK} r={4} rot={-28} />
    </Paper>
    <div style={{position: 'absolute', left: 520, top: 470, width: 560, height: 700, background: 'linear-gradient(200deg, rgba(255,246,200,0.20), rgba(255,246,200,0) 62%)', clipPath: 'polygon(72% 0, 100% 2%, 70% 100%, 0 100%)'}} />

    {/* right: studio camera on a tripod, blank red tally light */}
    <Paper lift={9}>
      <Sv>
        <g stroke={DARK} strokeWidth={14} strokeLinecap="round">
          <line x1={930} y1={1120} x2={850} y2={1446} /><line x1={930} y1={1120} x2={1020} y2={1446} /><line x1={930} y1={1120} x2={936} y2={1446} />
        </g>
        <line x1={872} y1={1340} x2={1000} y2={1340} stroke={STEELLO} strokeWidth={8} />
      </Sv>
      <Slab x={894} y={1092} w={74} h={34} color={STEELLO} r={8} />
      <Slab x={820} y={930} w={250} h={170} color={DARK} hi="#2C3648" hiH={0.14} shade="#121722" shadeH={0.14} r={14} />
      <Slab x={770} y={966} w={60} h={98} color="#2C3648" shade="#121722" shadeH={0.2} r="10px 0 0 10px" />
      <Disc x={772} y={1015} d={96} color="#121722" />
      <Disc x={772} y={1015} d={64} color="#5E7FA6" shade="#3D5A80" />
      <Disc x={760} y={1003} d={18} color="#DCE8EE" />
      <Slab x={1000} y={890} w={90} h={50} color="#2C3648" r={8} />
      <Disc x={1040} y={960} d={26} color={RED} shade="#A8322A" />
      <Slab x={850} y={1060} w={120} h={12} color={STEELLO} r={6} />
    </Paper>
    <div style={{position: 'absolute', left: 990, top: 910, width: 100, height: 100, background: 'radial-gradient(circle, rgba(240,80,60,0.5), rgba(240,80,60,0) 66%)'}} />

    <AbsoluteFill style={{background: 'radial-gradient(ellipse 800px 700px at 12% 10%, rgba(235,250,255,0.30), rgba(235,250,255,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,25,50,0.18) 100%)'}} />
    <AbsoluteFill style={{backgroundImage: `url(${GRAIN})`, backgroundSize: '520px', mixBlendMode: 'multiply', opacity: 0.35}} />
  </AbsoluteFill>
);
