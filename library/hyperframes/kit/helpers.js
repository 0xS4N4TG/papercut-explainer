// Papercut motion helpers for HyperFrames scenes (GSAP). build.py puts this inside every scene's script, after
// `const tl = gsap.timeline({paused: true})`, `const D` (scene seconds) and `const WORDS` (this scene's words, scene time).
// Timings follow style-guide section 9: pops 6-9 frames with overshoot, everything on ones, no CSS animation.
// Every helper uses fromTo or relative tweens on transforms, so seeking backwards is safe.

// at("free") -> scene time of the first word containing "free" (case-insensitive); at("free", 2) for the 2nd one.
const at = (needle, occ = 1) => {
  let n = 0;
  for (const w of WORDS) if (w.w.toLowerCase().includes(String(needle).toLowerCase()) && ++n === occ) return w.s;
  console.error(`at(): "${needle}" #${occ} is not spoken in this scene`);
  return 0;
};
// prop pop-in: scale 0 -> 1 with overshoot, a small rotation settling to 0
const pop = (sel, t, r = 6, d = .28) => tl.fromTo(sel, {scale: 0, rotation: r}, {scale: 1, rotation: 0, duration: d, ease: "back.out(2.6)"}, t);
// drop in from above and land at rotation r
const drop = (sel, t, dy = -260, r = 0) => tl.fromTo(sel, {y: dy, opacity: 0, rotation: r - 8}, {y: 0, opacity: 1, rotation: r, duration: .32, ease: "back.out(1.8)"}, t);
// slide in from (dx, dy) with a 4-8% overshoot
const slide = (sel, t, dx = 600, dy = 0, d = .32) => tl.fromTo(sel, {x: dx, y: dy}, {x: 0, y: 0, duration: d, ease: "back.out(1.4)"}, t);
// idle bob between t0 and t1
const bob = (sel, t0, t1, amp = 5, per = .55) => { const n = Math.max(1, Math.floor((t1 - t0) / per)); tl.fromTo(sel, {y: 0}, {y: -amp, duration: per / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1}, t0); };
const hop = (sel, t, h = 26) => { tl.to(sel, {y: -h, duration: .14, ease: "power2.out"}, t); tl.to(sel, {y: 0, duration: .16, ease: "bounce.out"}, t + .14); };
const shake = (sel, t, a = 10) => { tl.to(sel, {x: a, duration: .04}, t); tl.to(sel, {x: -a * .7, duration: .05}, t + .04); tl.to(sel, {x: a * .4, duration: .05}, t + .09); tl.to(sel, {x: 0, duration: .06}, t + .14); };
// wiggle (struggle, typing, waving) from t0 to t1
const wiggle = (sel, t0, t1, prop = "rotation", amt = 8, per = .18) => { const n = Math.max(1, Math.floor((t1 - t0) / per)); tl.fromTo(sel, {[prop]: 0}, {[prop]: amt, duration: per / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1}, t0); };
// ink stamp: slams in from 1.6x
const stamp = (sel, t, op = .92) => tl.fromTo(sel, {scale: 1.6, opacity: 0}, {scale: 1, opacity: op, duration: .1, ease: "power3.in"}, t);
// critter expressions (ids from the <critter> macro)
const alert = (id, t) => { tl.to(`#${id}-eyes`, {scale: 1.4, duration: .1, ease: "back.out(3)"}, t); tl.set(`#${id}-mouth`, {opacity: 1, width: 26, height: 26, left: 87, top: 100, borderRadius: "50%"}, t); };
const smile = (id, t) => tl.set(`#${id}-mouth`, {opacity: 1, width: 40, height: 10, left: 80, top: 104, borderRadius: "0 0 20px 20px"}, t);
// sparkle burst for a <sparkles> macro: stars fly out, spin and vanish
const sparkle = (id, t, n = 6, dist = 110) => {
  for (let k = 0; k < n; k++) {
    const a = k / n * 6.283 + .4;
    tl.fromTo(`#${id}-${k}`, {x: 0, y: 0, scale: 0, rotation: 0}, {x: Math.round(Math.cos(a) * dist), y: Math.round(Math.sin(a) * dist), scale: 1.2, rotation: 90, duration: .22, ease: "power2.out"}, t);
    tl.to(`#${id}-${k}`, {scale: 0, duration: .14, ease: "power1.in"}, t + .22);
  }
};
// letter-by-letter typing for <span>s with ids `${id}-0..n-1` (about 2 frames a character)
const typeOn = (id, t, n, per = .07) => { for (let k = 0; k < n; k++) tl.set(`#${id}-${k}`, {opacity: 1}, t + k * per); };

// ---------- the 12 principles, in cut paper (skills/papercut-explainer/references/motion-principles.md) ----------
// Paper is rigid: it never squashes. These helpers give you anticipation, follow-through, arcs, overlap and one
// exaggerated beat with transforms only. Times are scene seconds; every helper is safe to seek backwards.

// 2 anticipation + 7 arc: dip for 3 frames, then hop on a sine arc and land with a small settle (a hop with intent)
const hopA = (sel, t, h = 34) => {
  tl.to(sel, {y: 8, duration: .1, ease: "power1.out"}, t - .1);
  tl.to(sel, {y: -h, duration: .16, ease: "power2.out"}, t);
  tl.to(sel, {y: 0, duration: .16, ease: "power2.in"}, t + .16);
  tl.to(sel, {y: 4, duration: .04}, t + .32); tl.to(sel, {y: 0, duration: .06}, t + .36);
};
// 2 anticipation + 10 exaggeration: a visible prop lifts for 4 frames, slams down on t and shakes (a stamp, a gavel, a "no")
const slam = (sel, t, lift = 18) => {
  tl.to(sel, {y: -lift, scale: 1.08, duration: .13, ease: "power2.out"}, t - .13);
  tl.to(sel, {y: 0, scale: 1, duration: .05, ease: "power4.in"}, t);
  shake(sel, t + .05, 8);
};
// 2 anticipation for a slide or exit: pull back `back` px against the move for 3-4 frames, then go to (dx, dy)
const dart = (sel, t, dx = 0, dy = 0, d = .28, back = .08) => {
  tl.to(sel, {x: -dx * back, y: -dy * back, duration: .12, ease: "power1.out"}, t - .12);
  tl.to(sel, {x: dx, y: dy, duration: d, ease: "power3.in"}, t);
};
// 5 follow-through: a hung or just-landed prop swings like a pendulum and comes to rest (set transform-origin on the element)
const swing = (sel, t, amp = 9, per = .22) => {
  [amp, -amp * .6, amp * .35, -amp * .18, 0].forEach((r, k) => tl.to(sel, {rotation: r, duration: per, ease: "sine.inOut"}, t + k * per));
};
// 5 overlapping action: run one helper over several parts, each starting `lag` s after the last (3 cards, 5 coins, limbs)
const trail = (sels, t, fn, lag = .066) => sels.forEach((s, k) => fn(s, t + k * lag, k));
// 7 arcs: a prop flies in from (dx, dy) along a curve that peaks `h` px above its landing spot, with a quarter turn
const toss = (sel, t, dx = -500, dy = 200, h = 160, d = .42) => {
  tl.fromTo(sel, {opacity: 0}, {opacity: 1, duration: .04}, t);
  tl.fromTo(sel, {x: dx, rotation: -40}, {x: 0, rotation: 0, duration: d, ease: "none"}, t);
  tl.fromTo(sel, {y: dy}, {y: -h, duration: d * .5, ease: "power2.out"}, t);
  tl.to(sel, {y: 0, duration: d * .5, ease: "power2.in"}, t + d * .5);
};
// 10 exaggeration: the one beat that matters punches to `s` in 4 frames and settles (a number landing, a price, a result)
const punch = (sel, t, s = 1.22) => {
  tl.to(sel, {scale: s, duration: .13, ease: "power3.out"}, t);
  tl.to(sel, {scale: 1, duration: .3, ease: "back.out(2.2)"}, t + .13);
};
// 6 slow in and out for anything custom: move a prop to (x, y) with ease on both ends
const glide = (sel, t, x = 0, y = 0, d = .5) => tl.to(sel, {x, y, duration: d, ease: "power2.inOut"}, t);
// 8 secondary action: the critter blinks (3 frames), and blinks on a fixed rhythm between t0 and t1
const blink = (id, t) => { tl.to(`#${id}-eyes`, {scaleY: .1, duration: .05}, t); tl.to(`#${id}-eyes`, {scaleY: 1, duration: .05}, t + .08); };
const blinks = (id, t0, t1, every = 1.9) => { for (let t = t0 + every * .6; t < t1 - .2; t += every) blink(id, t); };
// 8 secondary action: slow ambient drift between t0 and t1 (a cloud, a floating badge); quieter than any event
const drift = (sel, t0, t1, dx = 14, dy = 0) => tl.fromTo(sel, {x: 0, y: 0}, {x: dx, y: dy, duration: Math.max(.2, t1 - t0), ease: "sine.inOut"}, t0);
// 12 appeal: the critter looks toward a point (eyes shift a few px), then back with look(id, t, 0, 0)
const look = (id, t, dx = 8, dy = 0) => tl.to(`#${id}-eyes`, {x: dx, y: dy, duration: .12, ease: "power2.out"}, t);
// critter reaction with anticipation: crouch, jump, arms up, smile (the payoff beat)
const cheer = (id, t) => {
  hopA(`#${id}`, t, 40);
  tl.to(`#${id}-armL`, {rotation: 150, duration: .18, ease: "back.out(2)"}, t);
  tl.to(`#${id}-armR`, {rotation: -150, duration: .18, ease: "back.out(2)"}, t + .066);
  smile(id, t);
};
