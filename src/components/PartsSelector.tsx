import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { PART_LABEL } from '@/lib/parts';
import { haptic } from '@/hooks/use-count-up';

/** Front-to-back order for the preset wave. */
const WAVE = ['bumper_front','headlight_l','headlight_r','fog_lights','fender_front_l','fender_front_r','hood_strip','hood_full','mirror_l','mirror_r','mirror_bottoms','a_pillar_l','a_pillar_r','door_front_l','door_front_r','door_cups','door_jambs','sill_l','sill_r','roof_strip','roof_full','sunroof','door_rear_l','door_rear_r','fender_rear_l','fender_rear_r','spoiler','trunk_lid','cargo_zone','rear_lights','bumper_rear','interior_gloss'];

interface PartsSelectorProps {
  selected: string[];
  onToggle: (id: string) => void;
}

const LIME = '#B8FF00';
const METAL = '#1E2025';
const EDGE = 'rgba(220,226,235,0.55)';

/** Small parts shown as a compact row under the blueprint. */
const SMALL_PARTS = ['door_cups', 'fog_lights', 'interior_gloss', 'rear_lights', 'mirror_bottoms'];

function Zone({
  id,
  d,
  on,
  onTap,
}: {
  id: string;
  d: string;
  on: boolean;
  onTap: (id: string) => void;
}) {
  const fx = useFx(id);
  return (
    <g
      key={fx.press}
      className={`cursor-pointer outline-hidden ${fx.press ? 'zone-spring' : ''}`}
      role="button"
      aria-label={PART_LABEL[id] ?? id}
      aria-pressed={on}
      tabIndex={0}
      onClick={() => onTap(id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTap(id);
        }
      }}
    >
      {/* outer line of the double contour */}
      <path
        d={d}
        fill={on ? 'rgba(184,255,0,0.35)' : METAL}
        fillOpacity={on ? 1 : 0.85}
        stroke={on ? LIME : 'rgba(220,226,235,0.16)'}
        strokeWidth={on ? 2 : 4}
        strokeLinejoin="round"
        style={{ transition: 'fill .35s ease-out, stroke .35s', transitionDelay: `${fx.delay}ms` }}
      />
      {on && (
        <>
          <path d={d} fill="none" stroke={LIME} strokeWidth={2.5} filter="url(#glow)" pathLength={1}
            strokeDasharray="1 1" className="film-pour" style={{ animationDelay: `${fx.delay}ms` }} pointerEvents="none" />
          <path d={d} fill="url(#sheen)" className="film-sheen" style={{ animationDelay: `${fx.delay + 150}ms` }} pointerEvents="none" />
        </>
      )}
      {/* inner line */}
      <path
        d={d}
        fill="none"
        stroke={on ? LIME : EDGE}
        strokeWidth={on ? 1 : 1.5}
        strokeLinejoin="round"
        pointerEvents="none"
      />
    </g>
  );
}

type Fx = { press: Record<string, number>; delay: Record<string, number> };
const FxCtx = createContext<Fx>({ press: {}, delay: {} });
function useFx(id: string) {
  const f = useContext(FxCtx);
  return { press: f.press[id] ?? 0, delay: f.delay[id] ?? 0 };
}

function Deco({ d, dash, fill = 'none' }: { d: string; dash?: boolean; fill?: string }) {
  return (
    <path
      d={d}
      fill={fill}
      stroke="rgba(220,226,235,0.22)"
      strokeWidth={1}
      strokeDasharray={dash ? '3 3' : undefined}
      strokeLinecap="round"
      pointerEvents="none"
    />
  );
}

/** One side panel column (left side; the right one is mirrored). Front of the car is at the top. */
function SideColumn({ s, sel, tap }: { s: 'l' | 'r'; sel: Set<string>; tap: (id: string) => void }) {
  const z = (id: string, d: string) => <Zone key={id} id={id} d={d} on={sel.has(id)} onTap={tap} />;
  return (
    <g>
      {z(`fender_front_${s}`,
        'M40 52 Q60 40 96 46 L100 150 L40 152 L40 140 Q22 128 22 100 Q22 72 40 62 Z')}
      {z(`mirror_${s}`, 'M22 168 Q4 160 6 178 Q8 196 26 190 Q34 186 34 176 Q32 168 22 168 Z')}
      {z(`a_pillar_${s}`, 'M90 156 L101 156 L103 214 L92 214 Z')}
      {z(`door_front_${s}`, 'M44 158 L86 158 L88 284 L44 284 Z')}
      {z('door_jambs', 'M44 288 L92 288 L92 298 L44 298 Z')}
      {z(`door_rear_${s}`, 'M44 302 L92 302 L94 400 Q70 410 44 404 Z')}
      {z(`sill_${s}`, 'M26 160 L38 160 L38 406 L26 400 Z')}
      {z(`fender_rear_${s}`,
        'M44 410 Q72 414 96 406 L100 498 Q70 510 42 502 L40 490 Q22 478 22 450 Q22 424 40 418 Z')}
      {/* wheel arches + window hints */}
      <Deco d="M40 64 Q28 100 40 140" dash />
      <Deco d="M40 420 Q28 450 40 488" dash />
      <Deco d="M62 168 L82 168 L84 276 L62 276 Z" />
      <Deco d="M62 308 L86 308 L88 390 L62 392 Z" />
      <Deco d="M50 240 L58 240" />
      <Deco d="M50 360 L58 360" />
    </g>
  );
}

export default function PartsSelector({ selected, onToggle }: PartsSelectorProps) {
  const sel = new Set(selected);
  const [toast, setToast] = useState<{ text: string; on: boolean; key: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const [press, setPress] = useState<Record<string, number>>({});
  // Wave: when several parts turn on at once (a preset), stagger them front to back.
  const prev = useRef(selected);
  const [delay, setDelay] = useState<Record<string, number>>({});
  useEffect(() => {
    const added = selected.filter((id) => !prev.current.includes(id));
    prev.current = selected;
    if (added.length > 1) {
      const rank = (id: string) => { const i = WAVE.indexOf(id); return i < 0 ? WAVE.length : i; };
      const sorted = [...added].sort((a, b) => rank(a) - rank(b));
      setDelay(Object.fromEntries(sorted.map((id, i) => [id, i * 40])));
      haptic();
    } else if (added.length === 1) setDelay({});
  }, [selected]);

  const tap = (id: string) => {
    const willBeOn = !sel.has(id);
    onToggle(id);
    haptic();
    setDelay({});
    setPress((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }));
    setToast({ text: PART_LABEL[id] ?? id, on: willBeOn, key: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 1800);
  };
  const z = (id: string, d: string) => <Zone key={id} id={id} d={d} on={sel.has(id)} onTap={tap} />;

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111215]">
        {toast && (
          <div
            key={toast.key}
            className="capsule pointer-events-none absolute left-1/2 top-3 z-10 flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] font-bold shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            style={{
              borderColor: toast.on ? 'rgba(184,255,0,0.45)' : 'rgba(255,255,255,0.15)',
              background: toast.on ? 'rgba(184,255,0,0.12)' : 'rgba(30,32,37,0.55)',
              color: toast.on ? LIME : '#d4d4d8',
            }}
          >
            {toast.on ? <Check size={15} strokeWidth={3} /> : <Minus size={15} strokeWidth={3} />}
            {toast.text}
          </div>
        )}
        <FxCtx.Provider value={{ press, delay }}>
        <svg viewBox="0 0 360 520" className="block h-auto w-full select-none" style={{ WebkitTapHighlightColor: 'transparent' }}>
          <defs>
            <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M12 0H0V12" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
            </pattern>
            <pattern id="grid5" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M60 0H0V60" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            </pattern>
            <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor={LIME} floodOpacity="0.7" />
            </filter>
            <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="360" height="520" fill="url(#grid)" />
          <rect width="360" height="520" fill="url(#grid5)" />
          <line x1="180" y1="4" x2="180" y2="516" stroke="rgba(184,255,0,0.08)" strokeDasharray="6 6" />
          <text x="60" y="30" textAnchor="middle" fontSize="9" fill="#52525b" letterSpacing="2">ЛЕВЫЙ БОРТ</text>
          <text x="300" y="30" textAnchor="middle" fontSize="9" fill="#52525b" letterSpacing="2">ПРАВЫЙ БОРТ</text>

          <SideColumn s="l" sel={sel} tap={tap} />
          <g transform="translate(360 0) scale(-1 1)">
            <SideColumn s="r" sel={sel} tap={tap} />
          </g>

          {/* Center axis: front at top */}
          {z('bumper_front', 'M132 46 Q180 30 228 46 Q240 52 240 66 L240 78 L120 78 L120 66 Q120 52 132 46 Z')}
          <Deco d="M156 50 Q180 44 204 50 L202 60 L158 60 Z" />
          <Deco d="M130 66 L146 66 M214 66 L230 66" />
          {z('headlight_l', 'M114 82 L162 84 L160 92 L116 90 Z')}
          {z('headlight_r', 'M246 82 L198 84 L200 92 L244 90 Z')}
          {z('hood_full', 'M120 96 L240 96 Q244 140 236 186 L124 186 Q116 140 120 96 Z')}
          {z('hood_strip', 'M120 96 L240 96 L241 124 L119 124 Z')}
          <Deco d="M150 130 Q148 158 152 182 M210 130 Q212 158 208 182" />
          {/* windshield — reference only */}
          <Deco d="M126 190 L234 190 Q228 214 222 228 L138 228 Q132 214 126 190 Z" fill="rgba(120,160,210,0.06)" />
          {z('roof_full', 'M138 232 L222 232 Q228 290 222 346 L138 346 Q132 290 138 232 Z')}
          {z('roof_strip', 'M138 232 L222 232 L224 254 L136 254 Z')}
          {z('sunroof', 'M150 264 L210 264 L210 330 L150 330 Z')}
          {/* rear glass — reference only */}
          <Deco d="M138 350 L222 350 L226 374 L134 374 Z" fill="rgba(120,160,210,0.06)" />
          {z('spoiler', 'M130 378 L230 378 L228 390 L132 390 Z')}
          {z('trunk_lid', 'M128 394 L232 394 Q236 420 232 444 L128 444 Q124 420 128 394 Z')}
          {z('cargo_zone', 'M124 448 L236 448 L236 462 L124 462 Z')}
          {z('bumper_rear', 'M120 466 L240 466 L240 478 Q238 496 222 502 Q180 512 138 502 Q122 496 120 478 Z')}
          <text x="180" y="20" textAnchor="middle" fontSize="9" fill="#52525b" letterSpacing="2">ПЕРЕД ▲</text>
        </svg>
        </FxCtx.Provider>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {SMALL_PARTS.map((id) => {
          const on = sel.has(id);
          return (
            <button
              key={`${id}-${press[id] ?? 0}`}
              type="button"
              onClick={() => tap(id)}
              aria-pressed={on}
              className={`${press[id] ? 'zone-spring' : ''} press flex min-h-[58px] items-center justify-center rounded-2xl border px-1 py-2 text-center text-[10px] font-semibold leading-tight transition-all duration-300`}
              style={{
                borderColor: on ? LIME : 'rgba(255,255,255,0.08)',
                background: on ? 'rgba(184,255,0,0.14)' : METAL,
                color: on ? LIME : '#a1a1aa',
                boxShadow: on ? '0 0 14px rgba(184,255,0,0.35)' : undefined,
                transitionDelay: `${delay[id] ?? 0}ms`,
              }}
            >
              {PART_LABEL[id]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
