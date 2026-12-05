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
