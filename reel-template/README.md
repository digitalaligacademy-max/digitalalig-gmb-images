# Reel template (Remotion, 1080x1920, 30fps, Hindi)
index.jsx = working v3 composition (Google Listing topic). Scenes S0-S7 are topic-specific: for a new topic rewrite the scenes
and CUES, keep Fonts loader, Bg (NO blur filter!), Header, Captions, Avatar (sprite avatar of Amir, audio-driven mouth + blink; sprites in public/avatar/, copy that folder too), SceneWrap.
info.example.json = timeline format: scenes[{start,frames,words[{w,s,e}],text,voice}], scenes must be contiguous (no gaps).
Fonts: npm i @fontsource/noto-sans-devanagari ; copy devanagari+latin 500/800 woff2 to public/.
Render: npx remotion render index.jsx Video out.mp4 --browser-executable=<chrome> ; scan for corrupt/blank frames before publishing.

Avatar: public/avatar/av_<closed|slight|aa|oo>_<o|b>.png (AI cartoon of Amir, transparent bg). Do NOT replace with the old SVG avatar. Composition id is 'gbp'.
