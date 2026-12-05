#!/usr/bin/env python3
"""Build a papercut HyperFrames project from hf-episode.json + timing.json + scenes/*.html.

usage: python3 build.py <hyperframes project>
reads   hf-episode.json   scenes (id, line, backdrop, banner, camera), cover title, bed     (template: ../template)
        timing.json       word times from tools/vo.py
        scenes/<id>.html  each scene's props (HTML with the kit classes and macros below) and one <script> of GSAP calls
writes  index.html, compositions/<id>.html, compositions/banner.html, compositions/captions.html, cues.json,
        assets/bg (backdrops, grain), assets/fonts
Every cue sits on a spoken word, so after a re-voice you run vo.py and build.py again and the picture follows.

Scene file macros (expanded here, so the output is plain HTML):
  <critter id="s01-crit" x="40" y="780">optional accessory HTML</critter>    arms #id-armL/R, eyes #id-eyes, mouth #id-mouth
  <cert id="s01-c" x="300" y="470" w="420" h="270" color="#D67354" label="KIT BADGE" rot="-4" sub="CERTIFICATE"/>
  <sparkles id="s01-sp" x="550" y="820" n="8"/>                             then sparkle("s01-sp", t, 8) in the script
  <typed id="s07-k" text="PAPER"/>                                          then typeOn("s07-k", t, 5)
  <sfx at="free" occ="1" offset="0.05" type="sparkle"/>                     a sound cue (at = a spoken word or seconds)
Scene script globals: tl, D (scene seconds), WORDS, at(word, occ), and the helpers in ../kit/helpers.js.
"""
import html, json, os, random, re, shutil, sys

LIB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))          # library/hyperframes
PAPERCUT = os.path.join(os.path.dirname(LIB), "papercut")                    # library/papercut
P = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
EP = json.load(open(os.path.join(P, "hf-episode.json")))
T = json.load(open(os.path.join(P, "timing.json")))
LINES = {l["id"]: l for l in T["lines"]}
TOTAL = T["total"]
W, H = EP.get("width", 1080), EP.get("height", 1920)
CUT_LEAD = EP.get("cutLead", 0.08)
SCENES = EP["scenes"]
CSS = open(os.path.join(LIB, "kit", "paper.css")).read()
HELPERS = open(os.path.join(LIB, "kit", "helpers.js")).read()
rng = random.Random(EP.get("seed", 11))
C = dict(cream="#DACEC0", tape="#C3B284", ink="#1C1B17", tag="#C9573C", tagText="#F3E6D3", spark="#F5C542", paper="#EFE6D6")
C.update(EP.get("colors", {}))

# ---------------------------------------------------------------- assets
os.makedirs(os.path.join(P, "assets", "bg"), exist_ok=True)
os.makedirs(os.path.join(P, "assets", "fonts"), exist_ok=True)
os.makedirs(os.path.join(P, "compositions"), exist_ok=True)
FACES = (("PC Archivo", "archivo-black-400", 400), ("PC Fraunces", "fraunces-900", 900), ("PC Inter", "inter-800", 800))
for f in [f"{stem}-{sub}.woff2" for _, stem, _ in FACES for sub in ("latin", "latin-ext")] + ["LICENSES.txt"]:
    shutil.copy(os.path.join(PAPERCUT, "public", "fonts", f), os.path.join(P, "assets", "fonts", f))
shutil.copy(os.path.join(PAPERCUT, "public", "bg", "grain.png"), os.path.join(P, "assets", "bg", "grain.png"))
for s in SCENES:
    dst = os.path.join(P, "assets", "bg", s["backdrop"] + ".jpg")
    src = os.path.join(PAPERCUT, "public", "bg", "backdrops", s["backdrop"] + ".jpg")
    if not os.path.exists(dst):
        if not os.path.exists(src):
            sys.exit(f"backdrop {s['backdrop']!r}: not in assets/bg/ or the library (library/papercut/public/bg/backdrops)")
        shutil.copy(src, dst)

# latin first, then latin-ext limited to its own range, so \u20b9, \u20ac-neighbours and accented capitals don't fall back to a system font
EXT_RANGE = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF"
FONTS = "\n".join(
    f"@font-face {{ font-family: '{fam}'; src: url('assets/fonts/{stem}-latin.woff2') format('woff2'); font-weight: {wt}; }}\n"
    f"@font-face {{ font-family: '{fam}'; src: url('assets/fonts/{stem}-latin-ext.woff2') format('woff2'); font-weight: {wt}; unicode-range: {EXT_RANGE}; }}"
    for fam, stem, wt in FACES)

# ---------------------------------------------------------------- scene slots: cut just before each line's first sound
slots = {}
for i, s in enumerate(SCENES):
    st = 0.0 if i == 0 else round(LINES[s["line"]]["start"] - CUT_LEAD, 3)
    en = TOTAL if i == len(SCENES) - 1 else round(LINES[SCENES[i + 1]["line"]]["start"] - CUT_LEAD, 3)
    if en - st < 1.2:
        print(f"NOTE scene {s['id']} is {en - st:.2f}s; under 1.2 s reads as a flash (add a gap after its line in hf-episode.json)")
    slots[s["id"]] = (st, round(en - st, 3))

CUES = []


def word_at(line, needle, occ=1):
    n = 0
    for w in LINES[line]["words"]:
        if needle.lower() in w["w"].lower():
            n += 1
            if n == occ:
                return w["s"]
    sys.exit(f"'{needle}' #{occ} is not spoken in line {line}")


def attrs(s):
    return {k: html.unescape(v) for k, v in re.findall(r'([\w-]+)="([^"]*)"', s)}


def critter(a, inner):
    i, x, y = a["id"], a.get("x", "0"), a.get("y", "0")
    style = f"left:{x}px; top:{y}px;" + (f" --hero:{a['color']};" if "color" in a else "") + (f" --heroLo:{a['shade']};" if "shade" in a else "")
    return (f'<div id="{i}" class="crit" style="{style}" data-layout-ignore>'
            f'<div id="{i}-armL" class="pp arm" style="left:-22px"></div><div id="{i}-armR" class="pp arm" style="left:192px"></div>'
            f'<div class="pp leg" style="left:38px"></div><div class="pp leg" style="left:126px"></div>'
            f'<div class="pp body"><div class="shade"></div><div id="{i}-eyes" class="eyes"><div class="eye" style="left:56px"></div>'
            f'<div class="eye" style="left:122px"></div></div><div id="{i}-mouth" class="mouth"></div></div>{inner}</div>')


def cert(a):
    i, x, y, w, h = a["id"], int(a["x"]), int(a["y"]), int(a.get("w", 420)), int(a.get("h", 270))
    col, label, rot, sub = a.get("color", "#D67354"), a.get("label", ""), a.get("rot", "0"), a.get("sub", "CERTIFICATE")
    return (f'<div id="{i}" class="pp cert" style="left:{x}px; top:{y}px; width:{w}px; height:{h}px; transform: rotate({rot}deg);" data-layout-ignore>'
            f'<div class="frame" style="border-color:{col}"></div>'
            f'<div class="t-inter abs" style="left:0; width:{w}px; top:{int(h * .2)}px; text-align:center; font-size:{max(14, int(w * .07))}px; letter-spacing:.12em; color:{col}">{sub}</div>'
            f'<div class="t-arch abs" style="left:0; width:{w}px; top:{int(h * .42)}px; text-align:center; font-size:{max(18, int(w * .11))}px;">{label}</div>'
            f'<div class="seal" style="left:{int(w * .72)}px; top:{int(h * .62)}px; width:{int(w * .18)}px; height:{int(w * .18)}px; background:{col}"></div>'
            f'<div class="lines abs" style="left:{int(w * .12)}px; top:{int(h * .66)}px; width:{int(w * .45)}px"><i></i></div></div>')


def sparkles(a):
    cols = [C["spark"], "#F4A7B9", "#FFFFFF"]
    x, y = int(a["x"]), int(a["y"])
    return "".join(f'<div id="{a["id"]}-{k}" class="star" style="left:{x - 17}px; top:{y - 17}px; background:{cols[k % 3]}"></div>' for k in range(int(a.get("n", 6))))


def typed(a):
    return "".join(f'<span id="{a["id"]}-{k}" style="opacity:0">{html.escape(ch)}</span>' for k, ch in enumerate(a["text"]))


def expand(sid, line, src):
    start = slots[sid][0]

    def sfx(m):
        a = attrs(m.group(1))
        t0 = float(a["at"]) if re.fullmatch(r"-?[\d.]+", a["at"]) else word_at(line, a["at"], int(a.get("occ", 1))) - start
        CUES.append({"t": round(max(0.0, start + t0 + float(a.get("offset", 0))), 3), "type": a["type"]})
        return ""
    src = re.sub(r"<sfx\b([^>]*?)/?>(?:</sfx>)?", sfx, src)
    src = re.sub(r"<critter\b([^>]*)>(.*?)</critter>", lambda m: critter(attrs(m.group(1)), m.group(2)), src, flags=re.S)
    src = re.sub(r"<critter\b([^>]*?)/>", lambda m: critter(attrs(m.group(1)), ""), src)
    src = re.sub(r"<cert\b([^>]*?)/?>(?:</cert>)?", lambda m: cert(attrs(m.group(1))), src)
    src = re.sub(r"<sparkles\b([^>]*?)/?>(?:</sparkles>)?", lambda m: sparkles(attrs(m.group(1))), src)
    src = re.sub(r"<typed\b([^>]*?)/?>(?:</typed>)?", lambda m: typed(attrs(m.group(1))), src)
    return src


# ---------------------------------------------------------------- scenes
for i, s in enumerate(SCENES):
    sid, line = s["id"], s["line"]
    start, dur = slots[sid]
    path = os.path.join(P, "scenes", f"{sid}.html")
    src = open(path).read() if os.path.exists(path) else f"<!-- {sid}: write the props here, then a <script> -->\n<script></script>\n"
    src = re.sub(r"<!--.*?-->", "", src, flags=re.S)   # comments are notes for authors: never macros or scripts
    m = re.search(r"<script>(.*?)</script>", src, flags=re.S)
    js = m.group(1) if m else ""
    props = expand(sid, line, src[:m.start()] + src[m.end():] if m else src)
    words = [{"w": w["w"], "s": round(w["s"] - start, 3), "e": round(w["e"] - start, 3)} for w in LINES[line]["words"]]
    cam = {"from": 1.0, "to": 1.07, "origin": "50% 45%", "pushOut": 0, "slideIn": 0}
    cam.update(s.get("camera", {}))
    push_out = float(cam["pushOut"])
    cam_js = f'tl.fromTo("#{sid}-cam", {{scale: {cam["from"]}}}, {{scale: {cam["to"]}, duration: D - {push_out}, ease: "sine.inOut"}}, 0);'
    if push_out:   # accelerating push out of the scene (the hook's exit, papercut-hook)
        cam_js += f'\n    tl.to("#{sid}-cam", {{scale: {cam["to"] + 0.15}, duration: {push_out}, ease: "power3.in"}}, D - {push_out});'
    if cam["slideIn"]:  # slide-push into the set (the CTA)
        cam_js += f'\n    tl.fromTo("#{sid}-cam", {{x: {cam["slideIn"]}}}, {{x: 0, duration: .26, ease: "power3.out"}}, 0);'
    scope = f'[data-composition-id="{sid}"]'
    out = f"""<template>
  <style>
{FONTS}
#root {{ position: absolute; inset: 0; overflow: hidden; background: {"transparent" if cam["slideIn"] else "#1a1714"}; }}
{CSS.replace("SCOPE", scope).replace("SID", sid)}
{s.get("css", "")}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="{W}" data-height="{H}" data-layout-allow-overflow data-layout-allow-overlap>
    <svg width="0" height="0" style="position:absolute"><defs><filter id="{sid}-rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="{7 * (i + 1)}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>
    <div id="{sid}-cam" class="cam" style="transform-origin: {cam['origin']};">
      <img id="{sid}-bg" class="bg" src="assets/bg/{s['backdrop']}.jpg" alt="" />
{props}
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    const D = {dur};
    const WORDS = {json.dumps(words)};
{HELPERS}
    {cam_js}
{js}
    window.__timelines["{sid}"] = tl;
  </script>
</template>
"""
    open(os.path.join(P, "compositions", f"{sid}.html"), "w").write(out)

# ---------------------------------------------------------------- banner + frame-0 cover title
cover = EP.get("cover")
first = SCENES[0]["id"]
cover_end = cover.get("hold", slots[first][1]) if cover else 0.0
ban_spans, ban_js = [], []
for s in SCENES:
    txt = s.get("banner")
    if not txt:
        continue
    st, du = slots[s["id"]]
    end = st + du
    st = max(st, cover_end)
    if st >= end - 0.3:
        print(f"NOTE banner of {s['id']} never shows: the cover title holds until {cover_end:.2f}s (set it to null, or cover.hold)")
        continue
    size = min(60, int(620 / (0.66 * len(txt))))
    ban_spans.append(f'<div id="ban-{s["id"]}" class="ban-txt" style="font-size:{size}px; opacity:0">{html.escape(txt)}</div>')
    ban_js.append(f'tl.set("#ban-{s["id"]}", {{opacity: 1}}, {st:.3f}); tl.set("#ban-{s["id"]}", {{opacity: 0}}, {end - 0.001:.3f});')
    ban_js.append(f'tl.fromTo("#ban-{s["id"]}", {{scale: .9}}, {{scale: 1, duration: .16, ease: "back.out(3)"}}, {st:.3f});')
first_banner = min((max(slots[s["id"]][0], cover_end) for s in SCENES if s.get("banner") and max(slots[s["id"]][0], cover_end) < sum(slots[s["id"]]) - 0.3), default=None)
boil, t = [], 0.0
while t < TOTAL:   # banner boils on twos: hold 2 frames, jump 1-2 px (style-guide section 8B)
    boil.append(f'tl.set("#ban-strip", {{x: {rng.uniform(-1.6, 1.6):.2f}, y: {rng.uniform(-1.6, 1.6):.2f}, rotation: {-1 + rng.uniform(-.2, .2):.2f}}}, {t:.3f});')
    t += 2 / 30
cov_html, cov_js = "", ""
if cover:
    hot = set(cover.get("hot", []))
    for li, ln in enumerate(cover["lines"]):
        tags = "".join(f'<span class="tag cov" style="transform: rotate({rng.uniform(-4, 4):.1f}deg);{" background:" + C["spark"] + "; color:" + C["ink"] + ";" if w in hot else ""}">{html.escape(w)}</span>' for w in ln)
        cov_html += f'<div class="cov-line">{tags}</div>'
    cov_js = (f'tl.fromTo("#cover", {{y: 0, opacity: 1}}, {{y: -40, opacity: 0, duration: .25, ease: "power2.in"}}, {cover_end - 0.25:.3f});\n'
              f'    tl.set("#cover", {{visibility: "hidden"}}, {cover_end:.3f});')
strip_js = ""
if first_banner is not None:
    strip_js = (f'tl.set("#ban-strip", {{opacity: 1}}, {first_banner:.3f});\n'
                f'    tl.fromTo("#ban-strip", {{scaleX: .2}}, {{scaleX: 1, duration: .2, ease: "back.out(2)"}}, {first_banner:.3f});')
TAG_CLIP = "polygon(0 5%, 10% 0, 35% 4%, 60% 0, 85% 5%, 100% 0, 97% 50%, 100% 96%, 72% 100%, 48% 95%, 22% 100%, 0 96%, 3% 50%)"
banner = f"""<template>
  <style>
{FONTS}
#root {{ position: absolute; inset: 0; pointer-events: none; }}
[data-composition-id="banner"] #ban-strip {{ position: absolute; left: 70px; top: 290px; width: 940px; height: 118px; opacity: 0; }}
[data-composition-id="banner"] .ban-paper {{ position: absolute; inset: 0; background: {C['cream']}; border-radius: 3px; filter: drop-shadow(0 6px 5px rgba(0,0,0,.4));
  clip-path: polygon(0 6%, 4% 0, 12% 4%, 25% 0, 40% 5%, 55% 1%, 70% 5%, 86% 0, 96% 4%, 100% 0, 99% 50%, 100% 96%, 90% 100%, 74% 95%, 58% 100%, 41% 96%, 26% 100%, 12% 95%, 3% 100%, 0 94%, 1% 50%); }}
[data-composition-id="banner"] .ban-grain {{ position: absolute; inset: 0; background: url('assets/bg/grain.png') 0 0 / 512px; mix-blend-mode: multiply; opacity: .2; }}
[data-composition-id="banner"] .tape {{ position: absolute; width: 130px; height: 44px; background: {C['tape']}; opacity: .8; }}
[data-composition-id="banner"] .ban-txt {{ position: absolute; left: 50px; right: 50px; top: 0; height: 118px; display: flex; align-items: center; justify-content: center;
  font-family: 'PC Archivo', sans-serif; color: {C['ink']}; letter-spacing: -.01em; white-space: nowrap; }}
[data-composition-id="banner"] #cover {{ position: absolute; left: 0; top: {cover.get("top", 330) if cover else 330}px; width: {W}px; text-align: center; }}
[data-composition-id="banner"] .cov-line {{ margin-bottom: 18px; }}
[data-composition-id="banner"] .tag {{ display: inline-block; margin: 0 10px; padding: 8px 26px 14px; background: {C['tag']}; color: {C['tagText']};
  font-family: 'PC Fraunces', serif; font-weight: 900; font-size: {cover.get("size", 116) if cover else 116}px; line-height: 1; filter: drop-shadow(0 6px 5px rgba(0,0,0,.4)); clip-path: {TAG_CLIP}; }}
  </style>
  <div id="root" data-composition-id="banner" data-width="{W}" data-height="{H}" data-layout-allow-overlap>
    <div id="cover">{cov_html}</div>
    <div id="ban-strip">
      <div class="ban-paper"><div class="ban-grain"></div></div>
      <div class="tape" style="left:-30px; top:-14px; transform: rotate(-32deg)"></div>
      <div class="tape" style="right:-30px; top:-14px; transform: rotate(34deg)"></div>
      {''.join(ban_spans)}
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {cov_js}
    {strip_js}
    {chr(10).join(ban_js)}
    {chr(10).join(boil)}
    window.__timelines["banner"] = tl;
  </script>
</template>
"""
open(os.path.join(P, "compositions", "banner.html"), "w").write(banner)

# ---------------------------------------------------------------- captions: torn word tags, 1-3 words a page, word-timed
pages = []
for ln in T["lines"]:
    cur = []
    for w in ln["words"]:
        cur.append(w)
        if re.search(r"[.,?!:;]$", w["w"]) or len(cur) == 3 or sum(len(x["w"]) for x in cur) > 13:
            pages.append(cur); cur = []
    if cur:
        pages.append(cur)
cap_html, cap_js = [], []
clean = lambda s: re.sub(r"[.,?!:;]$", "", s).replace("'", "’")
for pi, pg in enumerate(pages):
    st = max(pg[0]["s"], 0.15) if pi == 0 else pg[0]["s"]
    nxt = pages[pi + 1][0]["s"] if pi + 1 < len(pages) else TOTAL
    end = min(nxt, pg[-1]["e"] + 0.6)
    tags = []
    for wi, w in enumerate(pg):
        tags.append(f'<span id="cw-{pi}-{wi}" class="tag" style="transform: rotate({rng.uniform(-5, 5):.1f}deg) translateY({rng.uniform(-6, 6):.0f}px);">{html.escape(clean(w["w"]))}</span>')
        cap_js.append(f'tl.fromTo("#cw-{pi}-{wi}", {{opacity: 0, scale: .6}}, {{opacity: 1, scale: 1, duration: .12, ease: "back.out(3)"}}, {max(st, w["s"]):.3f});')
    width = sum(len(clean(w["w"])) * 64 * 0.6 + 66 for w in pg)
    size = 64 if width <= 600 else int(64 * 600 / width)   # centred at x 450 and <= 600 wide: clear of TikTok's right rail (x 780 below y 840)
    cap_html.append(f'<div id="cg-{pi}" class="cg" style="font-size:{size}px; opacity:0">{"".join(tags)}</div>')
    cap_js.append(f'tl.set("#cg-{pi}", {{opacity: 1, visibility: "visible"}}, {st:.3f}); tl.set("#cg-{pi}", {{opacity: 0, visibility: "hidden"}}, {end:.3f});')
captions = f"""<template>
  <style>
{FONTS}
#root {{ position: absolute; inset: 0; pointer-events: none; }}
[data-composition-id="captions"] .cg {{ position: absolute; left: 0; top: {EP.get("captionTop", 1118)}px; width: {2 * EP.get("captionCenter", 450)}px; text-align: center; overflow: visible; }}
[data-composition-id="captions"] .tag {{ display: inline-block; margin: 0 7px; padding: 6px 22px 12px; background: {C['tag']}; color: {C['tagText']};
  font-family: 'PC Fraunces', serif; font-weight: 900; line-height: 1; filter: drop-shadow(0 5px 4px rgba(0,0,0,.42)); clip-path: {TAG_CLIP}; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="{W}" data-height="{H}">
    {''.join(cap_html)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join(cap_js)}
    window.__timelines["captions"] = tl;
  </script>
</template>
"""
open(os.path.join(P, "compositions", "captions.html"), "w").write(captions)

# ---------------------------------------------------------------- root
hosts = "\n      ".join(
    f'<div id="{s["id"]}" data-composition-id="{s["id"]}" data-composition-src="compositions/{s["id"]}.html" data-start="{slots[s["id"]][0]}" '
    f'data-duration="{slots[s["id"]][1]}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:1"></div>'
    for s in SCENES)
# a scene that slides in uncovers what is under it for a few frames: keep the previous set's backdrop there, not black
SLIDE = 0.3
unders = "\n      ".join(
    f'<img id="{s["id"]}-under" class="clip" src="assets/bg/{SCENES[i - 1]["backdrop"]}.jpg" alt="" data-start="{slots[s["id"]][0]}" '
    f'data-duration="{min(SLIDE, slots[s["id"]][1])}" data-track-index="0" data-layout-ignore style="position:absolute; left:0; top:0; width:{W}px; height:{H}px; z-index:0" />'
    for i, s in enumerate(SCENES) if i and s.get("camera", {}).get("slideIn"))
grain_js, rg, t = [], random.Random(5), 0.0
while t < TOTAL:
    grain_js.append(f'tl.set("#grain-img", {{x: {rg.randint(-200, 0)}, y: {rg.randint(-200, 0)}}}, {t:.3f});')
    t += 2 / 30
audio = ['<audio id="vo" class="clip" src="assets/vo/vo.wav" data-start="0" data-track-index="5" data-volume="1"></audio>']
for k, (name, vol, lane) in enumerate([("music", EP.get("musicVolume", 0.5), 6), ("fx", EP.get("fxVolume", 0.9), 7)]):
    if os.path.exists(os.path.join(P, "assets", "audio", f"{name}.wav")):
        audio.append(f'<audio id="{name}" class="clip" src="assets/audio/{name}.wav" data-start="0" data-track-index="{lane}" data-volume="{vol}"></audio>')
index = f"""<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <title>{html.escape(EP.get("title", "papercut reel"))}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #1a1714; }}
      #root {{ width: 100%; height: 100%; position: relative; }}
      #grain {{ position: absolute; inset: 0; overflow: hidden; z-index: 5; pointer-events: none; }}
      #grain-img {{ position: absolute; left: 0; top: 0; width: {W + 200}px; height: {H + 200}px; opacity: .05; mix-blend-mode: overlay; object-fit: cover; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="{W}" data-height="{H}">
      {unders}
      {hosts}
      <div id="banner" data-composition-id="banner" data-composition-src="compositions/banner.html" data-start="0" data-duration="{TOTAL}"
        data-track-index="2" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:3"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{TOTAL}"
        data-track-index="3" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:4"></div>
      <div id="grain" class="clip" data-start="0" data-duration="{TOTAL}" data-track-index="4" data-layout-ignore><img id="grain-img" src="assets/bg/grain.png" alt="" /></div>
      {chr(10).join("      " + a for a in audio).strip()}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      {chr(10).join(grain_js)}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
open(os.path.join(P, "index.html"), "w").write(index)
CUES.sort(key=lambda c: c["t"])
if EP.get("outro", True):
    CUES.append({"t": round(TOTAL - 1.0, 3), "type": "outro"})
json.dump({"dur": TOTAL, "cues": CUES}, open(os.path.join(P, "cues.json"), "w"), indent=1)
air = sum(c["type"] in ("whoosh", "slide", "whip", "zoom") for c in CUES)
print(f"{len(SCENES)} scenes {', '.join(f'{k} {v[1]:.2f}s' for k, v in slots.items())} | {len(pages)} caption pages | {len(CUES)} sfx cues | {TOTAL}s")
if air > TOTAL / 2.5:
    print(f"NOTE {air} air sounds (whoosh/slide/whip/zoom); the budget is one per 2.5 s")
if not os.path.exists(os.path.join(P, "assets", "audio", "music.wav")):
    print("no assets/audio yet: render it with library/hyperframes/tools/audio.sh, then build again")
