import React, {useEffect, useState} from 'react';
import {
  registerRoot, Composition, AbsoluteFill, Sequence, Audio, staticFile,
  useCurrentFrame, spring, interpolate, Easing, delayRender, continueRender,
} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {
  Search, MapPin, Star, Phone, Building2, Globe, Printer, Layers, Scissors, Megaphone, Monitor, Camera,
  Clock, RefreshCw, MessageCircle, Trophy, Flame, Link2, Calendar, Image as ImageIcon, TrendingUp, Check,
  ArrowDown, Users, ThumbsUp, Reply, AlertTriangle, ArrowDown as Down, BookOpen, Sparkles,
} from 'lucide-react';
import info from './public/info.json';

const FPS = 30;
const C = {
  bg1: '#070B18', bg2: '#10183A', card: '#18214A', card2: '#212C5E', text: '#FFFFFF', mute: '#9AA6CC',
  amber: '#FFB400', green: '#34D27B', blue: '#4C8DFF', red: '#FF5C6C', purple: '#A66BFF',
};
const FONT = "'NSD', sans-serif";

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const dev = 'U+0900-097F,U+200C-200D,U+25CC,U+A8E0-A8FF';
    const lat = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
    const defs = [];
    ['500', '800'].forEach((n) => {
      defs.push(new FontFace('NSD', `url(${staticFile(`noto-sans-devanagari-devanagari-${n}-normal.woff2`)})`, {weight: n, unicodeRange: dev}));
      defs.push(new FontFace('NSD', `url(${staticFile(`noto-sans-devanagari-latin-${n}-normal.woff2`)})`, {weight: n, unicodeRange: lat}));
    });
    Promise.all(defs.map((f) => f.load())).then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); });
  }, [h]);
};

const pop = (f, d = 0, cfg = {damping: 12, stiffness: 130}) => spring({frame: f - d, fps: FPS, config: cfg});
const clamp01 = (x) => Math.max(0, Math.min(1, x));

/* ---------- small building blocks ---------- */
const Glow = ({color, children, size = 150, style}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.3, background: `linear-gradient(145deg, ${color}, ${color}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 60px ${color}88, inset 0 2px 0 rgba(255,255,255,.35)`, ...style}}>
    {children}
  </div>
);

const Card = ({children, style}) => (
  <div style={{background: `linear-gradient(160deg, ${C.card2}, ${C.card})`, borderRadius: 36, padding: 34, border: '2px solid rgba(255,255,255,.07)', boxShadow: '0 24px 60px rgba(0,0,0,.45)', ...style}}>{children}</div>
);

const Pill = ({children, color = C.amber, fg = '#1A1200', style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, background: color, color: fg, fontWeight: 800, borderRadius: 999, padding: '12px 30px', fontSize: 42, ...style}}>{children}</div>
);

const CheckBadge = ({p = 1, size = 46}) => (
  <div style={{width: size, height: size, borderRadius: size, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, opacity: p, boxShadow: `0 0 24px ${C.green}99`, flexShrink: 0}}>
    <Check size={size * 0.65} color="#04140B" strokeWidth={4.5} />
  </div>
);

const Ripple = ({f, color, size = 300, n = 3}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const ph = ((f / 40) + i / n) % 1;
      return <div key={i} style={{position: 'absolute', width: size, height: size, borderRadius: size, border: `5px solid ${color}`, opacity: (1 - ph) * 0.7, transform: `scale(${0.5 + ph * 1.5})`}} />;
    })}
  </>
);

const PointTitle = ({n, title, Ico, color, f}) => {
  const p = pop(f, 0);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 30, opacity: p, transform: `translateX(${(1 - p) * -100}px)`}}>
      <div style={{width: 112, height: 112, borderRadius: 32, background: C.amber, color: '#1A1200', fontSize: 80, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 50px ${C.amber}66`}}>{n}</div>
      <div style={{fontSize: 66, fontWeight: 800, lineHeight: 1.2, flex: 1}}>{title}</div>
      <Glow color={color} size={104}><Ico size={58} color="#fff" strokeWidth={2.6} /></Glow>
    </div>
  );
};

/* ---------- scenes (each fits ~940 x 800) ---------- */
const S0 = ({f}) => {
  const q = 'printing shop near me';
  const typed = q.slice(0, Math.floor(clamp01((f - 8) / 40) * q.length));
  const rows = ['Competitor A', 'Competitor B', 'Competitor C'];
  const you = pop(f, 95);
  const six = pop(f, 120, {damping: 8, stiffness: 150});
  const shake = f > 100 && f < 118 ? Math.sin(f * 2) * 6 : 0;
  return (
    <div>
      <div style={{fontSize: 86, fontWeight: 800, textAlign: 'center', lineHeight: 1.2, marginBottom: 26, opacity: pop(f, 0), transform: `scale(${0.8 + 0.2 * pop(f, 0)})`}}>
        Listing <span style={{color: C.amber}}>रैंक नहीं हो रही?</span>
      </div>
      <Card style={{padding: 26, opacity: pop(f, 4)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, background: '#0C1230', borderRadius: 60, padding: '20px 30px', fontSize: 44}}>
          <Search size={46} color={C.blue} strokeWidth={3} />
          <span>{typed}<span style={{opacity: Math.floor(f / 8) % 2, color: C.blue}}>|</span></span>
        </div>
        {rows.map((r, i) => {
          const p = pop(f, 50 + i * 10);
          return (
            <div key={r} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 20, opacity: p, transform: `translateX(${(1 - p) * 140}px)`}}>
              <div style={{width: 62, height: 62, borderRadius: 18, background: C.card2, fontWeight: 800, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
              <div style={{flex: 1}}><div style={{fontSize: 40, fontWeight: 800}}>{r}</div>
                <div style={{display: 'flex', gap: 4}}>{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={26} color={C.amber} fill={C.amber} />)}</div></div>
              <MapPin size={40} color={C.mute} />
            </div>
          );
        })}
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 26, padding: 18, borderRadius: 26, background: 'rgba(255,92,108,.16)', border: `3px solid ${C.red}`, opacity: you, transform: `translateX(${shake}px) scale(${0.85 + 0.15 * you})`}}>
          <div style={{width: 62, height: 62, borderRadius: 18, background: C.red, fontWeight: 800, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>9</div>
          <div style={{flex: 1, fontSize: 42, fontWeight: 800}}>Your Business</div>
          <AlertTriangle size={46} color={C.red} />
        </div>
      </Card>
      <div style={{marginTop: 26, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${six})`, opacity: six}}><Pill color={C.green} fg="#03130A" style={{fontSize: 46}}><Sparkles size={44} />6 बड़ी भूलें · 90% लोग करते हैं</Pill></div>
      </div>
    </div>
  );
};

const S1 = ({f}) => {
  const opts = ['Restaurant', 'Digital Marketing Agency', 'Print Shop'];
  const sel = pop(f, 70);
  const badge = pop(f, 95, {damping: 9, stiffness: 150});
  return (
    <div>
      <PointTitle n="1" title="प्राइमरी कैटेगरी" Ico={MapPin} color={C.blue} f={f} />
      <div style={{position: 'relative', height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Ripple f={f} color={C.blue} size={250} />
        <div style={{transform: `translateY(${Math.sin(f / 8) * 8}px) scale(${pop(f, 6)})`}}><MapPin size={190} color={C.red} fill={C.red} strokeWidth={1.5} /></div>
      </div>
      <Card style={{padding: 26}}>
        {opts.map((o, i) => {
          const p = pop(f, 14 + i * 8); const isSel = i === 2 && sel > 0.5;
          return (
            <div key={o} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '22px 28px', marginBottom: i < 2 ? 14 : 0, borderRadius: 24, background: isSel ? 'rgba(52,210,123,.2)' : '#0C1230', border: `4px solid ${isSel ? C.green : 'transparent'}`, fontSize: 48, fontWeight: isSel ? 800 : 500, color: isSel ? '#fff' : C.mute, opacity: p, transform: `translateX(${(1 - p) * 140}px) scale(${isSel ? 1 + 0.03 * Math.sin(f / 6) : 1})`}}>
              <span>{o}</span>{isSel && <CheckBadge p={sel} />}
            </div>
          );
        })}
      </Card>
      <div style={{marginTop: 26, display: 'flex', justifyContent: 'center', transform: `scale(${badge})`, opacity: badge}}>
        <Pill color={C.red} fg="#fff"><Trophy size={44} />#1 Ranking Factor<Flame size={44} /></Pill>
      </div>
    </div>
  );
};

const S2 = ({f}) => {
  const rows = [[Building2, 'Name', 'Amir Digital Studio'], [MapPin, 'Address', 'Aligarh, UP 202001'], [Phone, 'Phone', '79XXX XXXXX']];
  const src = [[Globe, 'Website'], [BookOpen, 'Justdial'], [Users, 'Facebook']];
  return (
    <div>
      <PointTitle n="2" title="नाम · एड्रेस · फोन" Ico={Phone} color={C.green} f={f} />
      <Card style={{padding: 28}}>
        {rows.map(([I, k, v], i) => {
          const p = pop(f, 10 + i * 8);
          return (
            <div key={k} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 4px', borderBottom: i < 2 ? '2px solid rgba(255,255,255,.08)' : 'none', opacity: p, transform: `translateY(${(1 - p) * 40}px)`}}>
              <I size={50} color={C.blue} strokeWidth={2.6} />
              <span style={{fontSize: 40, color: C.mute, width: 170}}>{k}</span>
              <span style={{fontSize: 46, fontWeight: 800, flex: 1, textAlign: 'right'}}>{v}</span>
            </div>
          );
        })}
      </Card>
      <svg width="940" height="110" style={{display: 'block'}}>
        {[0, 1, 2].map((i) => {
          const x = 170 + i * 300; const len = clamp01((f - 70 - i * 18) / 16);
          return <line key={i} x1="470" y1="0" x2={470 + (x - 470) * len} y2={110 * len} stroke={C.green} strokeWidth="6" strokeDasharray="12 10" strokeLinecap="round" />;
        })}
      </svg>
      <div style={{display: 'flex', gap: 20, justifyContent: 'center'}}>
        {src.map(([I, s], i) => {
          const p = pop(f, 86 + i * 18);
          return (
            <div key={s} style={{background: C.card2, borderRadius: 28, padding: '22px 22px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 38, fontWeight: 800, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, border: `3px solid ${C.green}`}}>
              <I size={40} color="#fff" />{s}<CheckBadge p={p} size={38} />
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 26, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.green, opacity: pop(f, 150)}}>हर जगह एक जैसा ✓</div>
    </div>
  );
};

const S3 = ({f}) => {
  const rev = [['बहुत अच्छी ', 'visiting card', ' सर्विस'], ['Best ', 'printing shop', ' in Aligarh'], ['तुरंत ', 'delivery', ', great quality']];
  const rep = pop(f, 160);
  return (
    <div>
      <PointTitle n="3" title="रिव्यू" Ico={ThumbsUp} color={C.amber} f={f} />
      <Card style={{padding: 26, textAlign: 'center'}}>
        <div style={{display: 'flex', justifyContent: 'center', gap: 10}}>
          {[0, 1, 2, 3, 4].map((i) => { const p = pop(f, 8 + i * 7); return <Star key={i} size={96} color={C.amber} fill={C.amber} style={{transform: `scale(${p}) rotate(${(1 - p) * 120}deg)`, filter: `drop-shadow(0 0 16px ${C.amber}aa)`}} />; })}
        </div>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 24}}>
          <div style={{fontSize: 130, fontWeight: 800, color: C.amber, lineHeight: 1.15}}>{(4.8 * clamp01(f / 50)).toFixed(1)}</div>
          <div style={{fontSize: 46, color: C.mute}}>{Math.round(120 * clamp01(f / 60))}+ reviews</div>
        </div>
      </Card>
      {rev.map((r, i) => {
        const p = pop(f, 60 + i * 24);
        return (
          <div key={i} style={{marginTop: 16, background: C.card2, borderRadius: 26, padding: '16px 26px', fontSize: 40, display: 'flex', alignItems: 'center', gap: 18, opacity: p, transform: `translateX(${(i % 2 ? 1 : -1) * (1 - p) * 160}px)`}}>
            <ThumbsUp size={38} color={C.amber} />
            <span>{r[0]}<span style={{background: C.amber, color: '#1A1200', padding: '0 10px', borderRadius: 10, fontWeight: 800}}>{r[1]}</span>{r[2]}</span>
          </div>
        );
      })}
      <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 16, fontSize: 42, fontWeight: 800, color: C.green, opacity: rep, transform: `translateY(${(1 - rep) * 40}px)`}}>
        <Reply size={46} />Owner reply: धन्यवाद! <CheckBadge p={rep} size={40} />
      </div>
    </div>
  );
};

const S4 = ({f}) => {
  const items = [[Printer, 'Card Printing', C.blue], [Layers, 'Die-cut Cards', C.purple], [Scissors, 'Custom Cut', C.red], [Megaphone, 'Marketing', C.amber], [Monitor, 'Website', C.green], [Camera, 'Photography', '#FF8A5B']];
  const prog = interpolate(f, [14, 170], [0.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const R = 70, Cc = 2 * Math.PI * R;
  return (
    <div>
      <PointTitle n="4" title="सर्विसेज़ पूरी भरो" Ico={Layers} color={C.purple} f={f} />
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20}}>
        {items.map(([I, t, col], i) => {
          const p = pop(f, 10 + i * 22);
          return (
            <div key={t} style={{position: 'relative', background: C.card, borderRadius: 30, padding: '26px 10px', textAlign: 'center', border: `3px solid ${p > 0.6 ? col : 'rgba(255,255,255,.08)'}`, opacity: Math.max(0.3, p), transform: `scale(${0.7 + 0.3 * p})`}}>
              <I size={78} color={col} strokeWidth={2.2} />
              <div style={{fontSize: 34, fontWeight: 800, marginTop: 12}}>{t}</div>
              <div style={{position: 'absolute', top: -14, right: -10}}><CheckBadge p={clamp01((p - 0.5) * 2)} size={44} /></div>
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 34, display: 'flex', alignItems: 'center', gap: 34, justifyContent: 'center'}}>
        <svg width="180" height="180" viewBox="0 0 180 180">
          <circle cx="90" cy="90" r={R} stroke={C.card2} strokeWidth="18" fill="none" />
          <circle cx="90" cy="90" r={R} stroke={C.green} strokeWidth="18" fill="none" strokeLinecap="round" strokeDasharray={Cc} strokeDashoffset={Cc * (1 - prog)} transform="rotate(-90 90 90)" />
          <text x="90" y="104" textAnchor="middle" fontSize="44" fontWeight="800" fill="#fff" fontFamily={FONT}>{Math.round(prog * 100)}%</text>
        </svg>
        <div style={{fontSize: 46, fontWeight: 800, lineHeight: 1.3}}>Profile<br /><span style={{color: C.green}}>Complete</span></div>
      </div>
    </div>
  );
};

const S5 = ({f}) => {
  const cols = [C.blue, '#FF8A5B', C.green, C.purple];
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const post = pop(f, 100);
  const bars = [30, 45, 40, 70, 90, 120];
  return (
    <div>
      <PointTitle n="5" title="फोटो + पोस्ट, हर हफ़्ते" Ico={Camera} color={'#FF8A5B'} f={f} />
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16}}>
        {cols.map((c, i) => {
          const p = pop(f, 8 + i * 9);
          return (
            <div key={i} style={{height: 170, borderRadius: 26, background: `linear-gradient(135deg, ${c}, ${C.card2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.5 + 0.5 * p}) rotate(${(1 - p) * -12}deg)`}}>
              <ImageIcon size={64} color="#fff" strokeWidth={2.2} />
            </div>
          );
        })}
      </div>
      <Card style={{marginTop: 22, padding: 22}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 38, color: C.mute, marginBottom: 14}}><Calendar size={40} color={C.blue} />हर हफ़्ते</div>
        <div style={{display: 'flex', justifyContent: 'space-between'}}>
          {days.map((d, i) => {
            const on = f > 50 + i * 8; const p = pop(f, 50 + i * 8);
            return <div key={i} style={{width: 100, height: 100, borderRadius: 28, background: on ? C.green : '#0C1230', color: on ? '#03130A' : C.mute, fontSize: 46, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.9 + 0.1 * p : 1})`}}>{d}</div>;
          })}
        </div>
      </Card>
      <div style={{marginTop: 22, display: 'flex', gap: 22, opacity: post, transform: `translateY(${(1 - post) * 60}px)`}}>
        <Card style={{flex: 1.2, padding: 24, display: 'flex', alignItems: 'center', gap: 18, background: C.card2}}>
          <Megaphone size={60} color={C.amber} /><div style={{fontSize: 42, fontWeight: 800, lineHeight: 1.25}}>Google Post<br /><span style={{color: C.green, fontSize: 36}}>Published ✓</span></div>
        </Card>
        <Card style={{flex: 1, padding: 24}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 34, color: C.green, fontWeight: 800}}><TrendingUp size={38} />Views</div>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: 120, marginTop: 8}}>
            {bars.map((b, i) => <div key={i} style={{flex: 1, height: b * clamp01((f - 110 - i * 5) / 20), background: C.green, borderRadius: 8}} />)}
          </div>
        </Card>
      </div>
    </div>
  );
};

const S6 = ({f}) => {
  const a = pop(f, 6), b = pop(f, 40), c = pop(f, 70);
  const ang = f * 6;
  return (
    <div>
      <PointTitle n="6" title="टाइमिंग + वेबसाइट" Ico={Clock} color={C.blue} f={f} />
      <Card style={{display: 'flex', alignItems: 'center', gap: 34, opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
        <svg width="190" height="190" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="#0C1230" stroke={C.blue} strokeWidth="5" />
          <line x1="50" y1="50" x2="50" y2="20" stroke="#fff" strokeWidth="5" strokeLinecap="round" transform={`rotate(${ang / 12} 50 50)`} />
          <line x1="50" y1="50" x2="50" y2="12" stroke={C.amber} strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${ang} 50 50)`} />
          <circle cx="50" cy="50" r="4" fill="#fff" />
        </svg>
        <div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 800, color: C.green}}>
            <div style={{width: 30, height: 30, borderRadius: 20, background: C.green, boxShadow: `0 0 ${12 + 16 * Math.sin(f / 5) ** 2}px ${C.green}`}} />Open now
          </div>
          <div style={{fontSize: 46, marginTop: 10}}>सोम–शनि · 10–8</div>
        </div>
      </Card>
      <Card style={{marginTop: 24, display: 'flex', alignItems: 'center', gap: 24, background: C.card2, opacity: b, transform: `translateY(${(1 - b) * 60}px)`}}>
        <Globe size={70} color={C.blue} />
        <div><div style={{fontSize: 34, color: C.mute}}>Website</div><div style={{fontSize: 48, fontWeight: 800, color: C.blue}}>yourbusiness.com</div></div>
        <Link2 size={52} color={C.blue} style={{marginLeft: 'auto'}} />
      </Card>
      <div style={{marginTop: 30, display: 'flex', alignItems: 'center', gap: 22, justifyContent: 'center', opacity: c, transform: `scale(${0.8 + 0.2 * c})`}}>
        <RefreshCw size={64} color={C.green} strokeWidth={3} style={{transform: `rotate(${f * 8}deg)`}} />
        <span style={{fontSize: 58, fontWeight: 800}}>हमेशा <span style={{color: C.green}}>अपडेट</span> रखो</span>
      </div>
    </div>
  );
};

const S7 = ({f}) => {
  const a = pop(f, 0), b = pop(f, 20, {damping: 9, stiffness: 150});
  return (
    <div style={{textAlign: 'center'}}>
      <div style={{position: 'relative', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Ripple f={f} color={C.amber} size={240} />
        <Glow color={C.amber} size={190} style={{transform: `scale(${a})`}}><MessageCircle size={110} color="#1A1200" strokeWidth={2.4} fill="#1A1200" /></Glow>
      </div>
      <div style={{fontSize: 78, fontWeight: 800, lineHeight: 1.3, opacity: a}}>पूरी चेकलिस्ट चाहिए?</div>
      <div style={{fontSize: 66, fontWeight: 800, marginTop: 14, opacity: a, color: C.mute}}>कमेंट करो</div>
      <div style={{marginTop: 30, transform: `scale(${b * (1 + 0.05 * Math.sin(f / 5))})`}}><Pill style={{fontSize: 120, padding: '24px 70px', letterSpacing: 6}}>LISTING</Pill></div>
    </div>
  );
};

const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7];
// extra sound cues per scene: [frame-in-scene, file]
const CUES = [
  [[50, 'pop'], [60, 'pop'], [70, 'pop'], [95, 'pop'], [120, 'ding']],
  [[70, 'ding'], [95, 'pop']],
  [[86, 'ding'], [104, 'ding'], [122, 'ding']],
  [[10, 'pop'], [60, 'pop'], [84, 'pop'], [108, 'pop'], [160, 'ding']],
  [[10, 'pop'], [32, 'pop'], [54, 'pop'], [76, 'pop'], [98, 'pop'], [120, 'pop'], [170, 'ding']],
  [[50, 'pop'], [100, 'pop']],
  [[40, 'pop'], [70, 'ding']],
  [[20, 'pop']],
];

/* ---------- captions ---------- */
const Captions = ({scene, f}) => {
  const t = f / FPS; const words = scene.words; const CH = 3;
  let cur = 0; words.forEach((w, i) => { if (t >= w.s - 0.05) cur = i; });
  const ci = Math.floor(cur / CH); const chunk = words.slice(ci * CH, ci * CH + CH);
  return (
    <div style={{display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 20px', padding: '0 50px'}}>
      {chunk.map((w, i) => {
        const idx = ci * CH + i; const active = idx === cur;
        return <span key={idx} style={{fontSize: 88, fontWeight: 800, lineHeight: 1.35, color: active ? C.amber : '#fff', transform: `scale(${active ? 1.07 : 1})`, textShadow: '0 6px 26px rgba(0,0,0,.85), 0 0 4px rgba(0,0,0,.9)'}}>{w.w}</span>;
      })}
    </div>
  );
};

/* ---------- avatar ---------- */
const Avatar = ({frame, open}) => {
  const bob = Math.sin(frame / 9) * 5;
  const tilt = Math.sin(frame / 23) * 2.2;
  const blinkPhase = frame % 95;
  const blink = blinkPhase < 4 ? 0.1 : 1;
  const mo = 5 + open * 30;
  const look = Math.sin(frame / 40) * 3;
  return (
    <svg width="620" height="690" viewBox="0 0 520 580" style={{transform: `translateY(${bob}px) rotate(${tilt}deg)`, transformOrigin: '260px 560px', overflow: 'visible'}}>
      <defs>
        <linearGradient id="shirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4C8DFF" /><stop offset="1" stopColor="#2A55C9" /></linearGradient>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EDB98C" /><stop offset="1" stopColor="#DFA073" /></linearGradient>
      </defs>
      <path d="M20 600 C20 470 120 425 260 425 C400 425 500 470 500 600 Z" fill="url(#shirt)" />
      <rect x="222" y="352" width="76" height="90" rx="30" fill="#CC9264" />
      <path d="M205 428 L260 500 L315 428 L292 418 L260 458 L228 418 Z" fill="#fff" />
      <path d="M232 430 L260 475 L288 430" fill="#CC9264" opacity=".0" />
      <ellipse cx="160" cy="258" rx="22" ry="30" fill="#DFA073" /><ellipse cx="360" cy="258" rx="22" ry="30" fill="#DFA073" />
      <ellipse cx="260" cy="248" rx="104" ry="124" fill="url(#skin)" />
      <path d="M156 236 C146 112 232 86 262 86 C300 86 378 112 364 236 C352 186 322 156 262 154 C204 156 170 186 156 236 Z" fill="#17171F" />
      <path d="M160 268 C165 352 216 388 260 388 C304 388 355 352 360 268 C340 312 306 326 260 326 C214 326 180 312 160 268 Z" fill="#2A2330" opacity=".92" />
      <path d="M190 200 Q220 184 246 198" stroke="#17171F" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M274 198 Q300 184 330 200" stroke="#17171F" strokeWidth="9" fill="none" strokeLinecap="round" />
      <ellipse cx="222" cy="236" rx="19" ry={15 * blink} fill="#fff" /><ellipse cx="298" cy="236" rx="19" ry={15 * blink} fill="#fff" />
      <circle cx={222 + look} cy="237" r={8 * blink + 0.1} fill="#241712" /><circle cx={298 + look} cy="237" r={8 * blink + 0.1} fill="#241712" />
      <rect x="192" y="212" width="60" height="50" rx="16" fill="none" stroke="#FFB400" strokeWidth="6" />
      <rect x="268" y="212" width="60" height="50" rx="16" fill="none" stroke="#FFB400" strokeWidth="6" />
      <line x1="252" y1="232" x2="268" y2="232" stroke="#FFB400" strokeWidth="6" />
      <path d="M262 250 Q246 290 262 298 Q276 300 284 294" stroke="#B9774C" strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx="260" cy={337} rx="34" ry={mo} fill="#4A1020" />
      <rect x="228" y={337 - mo + 1} width="64" height={Math.min(10, mo)} rx="4" fill="#fff" />
      <ellipse cx="260" cy={337 + mo * 0.55} rx="18" ry={Math.max(1, mo * 0.4)} fill="#C2475B" />
    </svg>
  );
};

const Bg = ({frame}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    {[[C.blue, 200, 300, 0.0], [C.purple, 880, 500, 1.7], [C.green, 300, 1500, 3.2], [C.amber, 900, 1700, 4.9]].map(([col, x, y, ph], i) => (
      <div key={i} style={{position: 'absolute', left: x + Math.sin(frame / 60 + ph) * 80 - 300, top: y + Math.cos(frame / 70 + ph) * 80 - 300, width: 600, height: 600, background: `radial-gradient(circle, ${col}33 0%, ${col}00 70%)`}} />
    ))}
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,.08) 2px, transparent 2px)', backgroundSize: '60px 60px', backgroundPosition: `0 ${(frame * 0.6) % 60}px`}} />
  </AbsoluteFill>
);

const Header = ({idx, f}) => {
  const target = idx === 7 ? 6 : idx;
  const from = Math.max(0, target - 1); const v = target === 0 ? 0 : interpolate(f, [0, 40], [from / 6, target / 6], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top: 70, left: 70, right: 70}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 36, fontWeight: 800, color: C.mute, letterSpacing: 2}}>
        <span style={{display: 'flex', alignItems: 'center', gap: 12}}><MapPin size={36} color={C.red} />LISTING RANKING SCORE</span><span style={{color: C.green}}>{Math.round(v * 100)}%</span>
      </div>
      <div style={{height: 18, background: C.card2, borderRadius: 12, marginTop: 14, overflow: 'hidden'}}>
        <div style={{width: `${v * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.blue}, ${C.green})`, borderRadius: 12, boxShadow: `0 0 20px ${C.green}`}} />
      </div>
    </div>
  );
};

const SceneWrap = ({idx}) => {
  const f = useCurrentFrame(); const sc = info.scenes[idx]; const Comp = SCENES[idx];
  const inn = pop(f, 0, {damping: 16, stiffness: 120}); const out = interpolate(f, [sc.frames - 8, sc.frames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Header idx={idx} f={f} />
      <div style={{position: 'absolute', top: 200, left: 70, width: 940, height: 840, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: (1 - out) * clamp01(inn * 1.5), transform: `translateX(${(1 - inn) * 220 - out * 160}px) scale(${0.96 + 0.04 * inn})`}}>
        <Comp f={f} />
      </div>
      <div style={{position: 'absolute', top: 1040, left: 0, right: 0, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Captions scene={sc} f={f} />
      </div>
      <Audio src={staticFile('whoosh.mp3')} volume={0.35} />
      {CUES[idx].map(([d, n], i) => <Sequence key={i} from={d}><Audio src={staticFile(`${n}.mp3`)} volume={0.3} /></Sequence>)}
    </AbsoluteFill>
  );
};

const Video = () => {
  useFonts();
  const frame = useCurrentFrame();
  const audioData = useAudioData(staticFile('voice.mp3'));
  let open = 0;
  if (audioData) {
    const v = visualizeAudio({fps: FPS, frame, audioData, numberOfSamples: 32, optimizeFor: 'speed'});
    const amp = v.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
    open = clamp01(amp * 14);
  }
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 15%, ${C.bg2}, ${C.bg1} 70%)`, fontFamily: FONT, color: C.text}}>
      <Bg frame={frame} />
      <Audio src={staticFile('voice.mp3')} />
      {info.scenes.map((s, i) => <Sequence key={i} from={s.start} durationInFrames={s.frames}><SceneWrap idx={i} /></Sequence>)}
      <div style={{position: 'absolute', bottom: -30, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Avatar frame={frame} open={open} />
      </div>
    </AbsoluteFill>
  );
};

registerRoot(() => <Composition id="gbp" component={Video} durationInFrames={info.total} fps={FPS} width={1080} height={1920} />);
