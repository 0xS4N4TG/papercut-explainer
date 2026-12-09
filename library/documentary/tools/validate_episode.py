#!/usr/bin/env python3
"""Validate scene timing and asset provenance in a documentary episode manifest."""
from pathlib import Path
import json, sys

def fail(message):
    print("[error] " + message, file=sys.stderr)
    raise SystemExit(1)

path=Path(sys.argv[1] if len(sys.argv)>1 else "episode.json").resolve()
if not path.is_file(): fail("episode file not found: "+str(path))
episode=json.loads(path.read_text(encoding="utf-8"))
project=path.parent
fps=episode.get("fps",30)
if not isinstance(fps,int) or fps<=0: fail("fps must be a positive integer")
width,height=episode.get("width",1920),episode.get("height",1080)
if not all(isinstance(x,int) and x>0 for x in (width,height)): fail("width and height must be positive integers")
scenes=episode.get("scenes")
if not isinstance(scenes,list) or not scenes: fail("scenes must be a non-empty array")
kinds={"archival-image","archival-video","reconstruction","reenactment","artifact","map","graphic"}
labels={"archival","reconstruction","reenactment","illustration"}
seen=set(); end=0
for i,s in enumerate(scenes):
    sid=s.get("id","scene-"+str(i))
    if not s.get("id") or sid in seen: fail(sid+": missing or duplicate id")
    seen.add(sid)
    if s.get("kind") not in kinds: fail(sid+": unsupported kind")
    if s.get("provenance") not in labels: fail(sid+": missing/invalid provenance")
    start,duration=s.get("from"),s.get("durationInFrames")
    if not isinstance(start,int) or start<0 or not isinstance(duration,int) or duration<=0: fail(sid+": invalid frame range")
    if start<end: fail(sid+": overlaps previous scene")
    end=start+duration
    asset=s.get("asset")
    if s.get("kind") in {"archival-image","archival-video"} and not asset: fail(sid+": archival media requires asset path")
    if asset:
        public=(project/"public").resolve(); target=(public/asset).resolve()
        if not target.is_relative_to(public): fail(sid+": asset path escapes public/")
        if not target.is_file(): fail(sid+": missing asset "+asset)
    if s.get("kind") in {"reconstruction","reenactment"} and s.get("provenance")=="archival": fail(sid+": cannot label reconstruction/reenactment as archival")
    if s.get("provenance")=="reenactment" and "DRAMATIZED" not in s.get("sourceLabel","").upper():
        print("[warn] "+sid+": add explicit DRAMATIZED REENACTMENT label")
if end>episode.get("durationInFrames",end): fail("durationInFrames shorter than final scene")
manifest=project/"public"/"asset-manifest.json"
if manifest.is_file():
    for item in json.loads(manifest.read_text(encoding="utf-8")).get("assets",[]):
        for key in ("id","path","rights"):
            if not item.get(key): fail("asset manifest record missing "+key)
        if str(item.get("rights","")).lower().startswith("replace"): print("[warn] "+str(item.get("id"))+": rights still placeholder")
print("[ok] "+str(len(scenes))+" scenes, "+str(width)+"x"+str(height)+", "+str(fps)+" fps, "+str(end)+" frames")
