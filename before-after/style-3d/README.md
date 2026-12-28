# 3D "one object, 6 prompts" reel style (approved 29 Dec 2026)
Finished example: ../PHOTO/reel.mp4. One 3D object goes from plastic/bad to premium, one prompt word per step.

Setup in a NEW working folder: copy these files, `npm i three@0.170.0 esbuild@0.24.0`, make folders v/ and st/.
1. v/00.wav ... v/19.wav = trimmed voice lines (hook, result, wrong prompt, "6 words", then name+benefit for 6 steps, 2 rule lines, 2 CTA lines).
2. tl.py -> tl.js/tl.json (all timing comes from the voice lengths; edit the captions dict C).
3. main.js = 3D scene (three.js: object, floors, lights, post effects; p1..p6 = progress of the six steps). ui.js + index.html = titles, captions, callouts, rule card, Follow/comment/DM card.
   Build: `node_modules/.bin/esbuild main.js --bundle --format=iife --outfile=app.js`
4. Stills: `Q="?ms=4&rs=0.75" python3 film2.py still 0.6 12.5` (into st/). Film in two halves in the background: `film2.py film 0 700 partA.mp4` and `film2.py film 700 <END*30> partB.mp4` (about 1.3 s per frame each, ~15 min), then ffmpeg concat -c copy.
5. snd2.py -> music.wav, sfx.wav. mix.py shows the calm voice mix (paths inside are from the first build: adapt).
Change the object, set, colours, camera and steps for every topic; do not ship the perfume bottle again.
