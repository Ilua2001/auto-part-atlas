import { useEffect, useRef, useState, type ReactNode } from "react";
import { PART_LABEL } from "@/lib/parts";

type View = "side" | "front" | "top" | "rear";
type Side = "l" | "r";

interface PartsSelectorProps {
  selected: string[];
  onToggle: (id: string) => void;
  onApplyPreset?: (parts: string[]) => void;
  onResetAll?: () => void;
}

const VIEWS: [View, string][] = [
  ["side", "Сбоку"],
  ["front", "Спереди"],
  ["top", "Сверху"],
  ["rear", "Сзади"],
];

/** Which part ids each view shows — used for the per-tab counters. */
const VIEW_PARTS: Record<View, string[]> = {
  side: [
    "fender_front_l",
    "door_front_l",
    "door_rear_l",
    "fender_rear_l",
    "mirror_l",
    "a_pillar_l",
    "sill_l",
    "fender_front_r",
    "door_front_r",
    "door_rear_r",
    "fender_rear_r",
    "mirror_r",
    "a_pillar_r",
    "sill_r",
    "door_jambs",
    "door_cups",
  ],
  front: ["bumper_front", "headlight_l", "headlight_r", "fog_lights", "hood_full"],
  top: ["hood_full", "hood_strip", "roof_full", "roof_strip", "sunroof", "trunk_lid"],
  rear: ["bumper_rear", "trunk_lid", "spoiler", "cargo_zone"],
};

const LINE = "rgba(176,206,240,0.42)";
const LINE_DIM = "rgba(176,206,240,0.18)";
const GLASS = "rgba(120,160,210,0.07)";

interface ZoneProps {
  id: string;
  d: string;
  on: boolean;
  onTap: (id: string) => void;
  /** Extra invisible tap margin for thin parts. */
  hit?: number;
}

function Zone({ id, d, on, onTap, hit }: ZoneProps) {
  return (
    <g
      role="button"
      aria-label={PART_LABEL[id] ?? id}
      aria-pressed={on}
      tabIndex={0}
      onClick={() => onTap(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTap(id);
        }
      }}
      className="zone cursor-pointer outline-hidden"
      data-on={on || undefined}
    >
      {hit ? (
        <path
          d={d}
          fill="transparent"
          stroke="transparent"
          strokeWidth={hit}
          strokeLinejoin="round"
        />
      ) : null}
      <path
        d={d}
        className="zone-shape"
        fill={on ? "rgba(255,92,20,0.32)" : "rgba(176,206,240,0.035)"}
        stroke={on ? "#FF7A33" : LINE}
        strokeWidth={on ? 2 : 1.1}
        strokeLinejoin="round"
        filter={on ? "url(#neon)" : undefined}
      />
    </g>
  );
}

function Deco({
  d,
  fill = "none",
  stroke = LINE_DIM,
  w = 1,
}: {
  d: string;
  fill?: string;
  stroke?: string;
  w?: number;
}) {
  return (
    <path
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={w}
      strokeLinejoin="round"
      strokeLinecap="round"
      pointerEvents="none"
    />
  );
}

function Light({ d, color, w = 3 }: { d: string; color: "white" | "red"; w?: number }) {
  const c = color === "white" ? "#E8F4FF" : "#FF3B4E";
  return (
    <g pointerEvents="none">
      <path
        d={d}
        stroke={c}
        strokeWidth={w + 5}
        strokeLinecap="round"
        fill="none"
        opacity="0.18"
        filter="url(#soft)"
      />
      <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />
    </g>
  );
}

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g pointerEvents="none">
      <circle cx={cx} cy={cy} r="25" fill="#07090D" stroke={LINE} strokeWidth="1.1" />
      <circle cx={cx} cy={cy} r="16" fill="none" stroke={LINE_DIM} strokeWidth="1" />
      {[0, 72, 144, 216, 288].map((a) => {
        const r = (a * Math.PI) / 180;
        return (
          <line
            key={a}
            x1={cx + Math.cos(r) * 5}
            y1={cy + Math.sin(r) * 5}
            x2={cx + Math.cos(r) * 15}
            y2={cy + Math.sin(r) * 15}
            stroke={LINE_DIM}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        );
      })}
      <circle cx={cx} cy={cy} r="3.5" fill={LINE_DIM} />
    </g>
  );
}

function Canvas({ viewBox, children }: { viewBox: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} className="block h-auto w-full select-none" role="group">
      <defs>
        <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="soft" x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(150,190,240,0.10)" />
          <stop offset="1" stopColor="rgba(150,190,240,0.02)" />
        </linearGradient>
      </defs>
      {children}
    </svg>
  );
}

/* ---------- Side (left side, nose to the left; right side mirrors it) ---------- */
function SideView({
  side,
  z,
  tap,
}: {
  side: Side;
  z: (id: string) => boolean;
  tap: (id: string) => void;
}) {
  const s = (base: string) => `${base}_${side}`;
  const body =
    "M30 160 L24 150 L20 128 Q20 116 30 112 L122 99 L168 58 Q172 55 178 55 L330 54 Q338 54 344 58 L370 76 Q376 82 378 92 L382 148 Q382 160 372 160 L342 160 A32 32 0 0 0 278 160 L120 160 A32 32 0 0 0 56 160 Z";
  return (
    <Canvas viewBox="0 0 400 200">
      <g transform={side === "r" ? "translate(400 0) scale(-1 1)" : undefined}>
        <path
          d={body}
          fill="url(#body)"
          stroke={LINE}
          strokeWidth="1.3"
          strokeLinejoin="round"
          pointerEvents="none"
        />
        {/* glass */}
        <Deco d="M138 98 L174 62 L216 62 L216 98 Z" fill={GLASS} />
        <Deco d="M230 62 L294 62 L294 98 L230 98 Z" fill={GLASS} />
        <Deco d="M308 62 L336 62 L360 80 L362 98 L308 98 Z" fill={GLASS} />
        {/* roof rail */}
        <Deco d="M182 50 L334 49" stroke={LINE} w={1.6} />
        <Zone
          id={s("fender_front")}
          d="M34 112 L124 100 L128 104 L128 152 L120 160 A32 32 0 0 0 56 160 L36 160 Q30 136 34 112 Z"
          on={z(s("fender_front"))}
          onTap={tap}
        />
        <Zone
          id={s("door_front")}
          d="M132 102 L220 102 L220 150 Q220 152 218 152 L134 152 Q132 152 132 150 Z"
          on={z(s("door_front"))}
          onTap={tap}
        />
        <Zone
          id={s("door_rear")}
          d="M228 102 L296 102 L296 124 Q282 130 278 150 L230 152 Q228 152 228 150 Z"
          on={z(s("door_rear"))}
          onTap={tap}
        />
        <Zone
          id={s("fender_rear")}
          d="M304 102 L368 100 Q376 102 378 112 L380 146 Q380 158 370 158 L344 158 A34 34 0 0 0 284 140 Q292 128 304 124 Z"
          on={z(s("fender_rear"))}
          onTap={tap}
        />
        <Zone
          id={s("sill")}
          d="M124 155 L276 155 L276 162 L124 162 Z"
          on={z(s("sill"))}
          onTap={tap}
          hit={10}
        />
        <Zone
          id={s("a_pillar")}
          d="M124 99 L134 99 L176 59 L168 58 Z"
          on={z(s("a_pillar"))}
          onTap={tap}
          hit={10}
        />
        <Zone
          id="door_jambs"
          d="M218 60 L228 60 L228 99 L218 99 Z M296 60 L306 60 L306 99 L296 99 Z"
          on={z("door_jambs")}
          onTap={tap}
          hit={8}
        />
        <Zone
          id={s("mirror")}
          d="M136 98 L140 86 Q142 82 150 82 L160 83 Q164 85 162 90 L158 98 Z"
          on={z(s("mirror"))}
          onTap={tap}
          hit={8}
        />
        <Zone
          id="door_cups"
          d="M190 112 h20 a4 4 0 0 1 0 8 h-20 a4 4 0 0 1 0 -8 Z M262 112 h20 a4 4 0 0 1 0 8 h-20 a4 4 0 0 1 0 -8 Z"
          on={z("door_cups")}
          onTap={tap}
          hit={10}
        />
        {/* LED strip front, mono-lamp rear */}
        <Light d="M30 114 L74 108" color="white" w={2.5} />
        <Light d="M362 88 L376 92" color="red" w={3} />
        <Wheel cx={88} cy={160} />
        <Wheel cx={310} cy={160} />
        <Deco d="M10 186 L390 186" stroke={LINE_DIM} />
      </g>
      <text
        x={side === "l" ? 14 : 386}
        y="22"
        textAnchor={side === "l" ? "start" : "end"}
        fontSize="10"
        fontWeight="700"
        letterSpacing="1.5"
        fill={LINE}
      >
        ◀ ПЕРЕД
      </text>
    </Canvas>
  );
}

/* ---------- Front ---------- */
function FrontView({ z, tap }: { z: (id: string) => boolean; tap: (id: string) => void }) {
  return (
    <Canvas viewBox="0 0 400 260">
      <rect
        x="70"
        y="212"
        width="40"
        height="34"
        rx="7"
        fill="#07090D"
        stroke={LINE_DIM}
        pointerEvents="none"
      />
      <rect
        x="290"
        y="212"
        width="40"
        height="34"
        rx="7"
        fill="#07090D"
        stroke={LINE_DIM}
        pointerEvents="none"
      />
      <path
        d="M128 40 Q200 34 272 40 L306 102 L346 110 Q358 114 358 130 L354 206 Q352 222 336 222 L64 222 Q48 222 46 206 L42 130 Q42 114 54 110 L94 102 Z"
        fill="url(#body)"
        stroke={LINE}
        strokeWidth="1.3"
        strokeLinejoin="round"
        pointerEvents="none"
      />
      <Deco d="M134 48 Q200 43 266 48 L294 100 L106 100 Z" fill={GLASS} />
      {/* mirrors */}
      <Deco d="M94 102 L66 96 Q58 96 58 104 L62 110 L92 108" stroke={LINE} />
      <Deco d="M306 102 L334 96 Q342 96 342 104 L338 110 L308 108" stroke={LINE} />
      <Zone
        id="hood_full"
        d="M102 106 L298 106 L330 132 L70 132 Z"
        on={z("hood_full")}
        onTap={tap}
      />
      {/* car's right light is on the viewer's left */}
      <Zone
        id="headlight_r"
        d="M60 140 L136 140 L128 156 L66 158 Q58 150 60 140 Z"
        on={z("headlight_r")}
        onTap={tap}
      />
      <Zone
        id="headlight_l"
        d="M340 140 L264 140 L272 156 L334 158 Q342 150 340 140 Z"
        on={z("headlight_l")}
        onTap={tap}
      />
      <Zone
        id="fog_lights"
        d="M146 146 L254 146 L246 178 Q244 182 240 182 L160 182 Q156 182 154 178 Z"
        on={z("fog_lights")}
        onTap={tap}
      />
      <Zone
        id="bumper_front"
        d="M54 166 L136 166 L150 190 L250 190 L264 166 L346 166 L344 206 Q342 216 330 216 L70 216 Q58 216 56 206 Z"
        on={z("bumper_front")}
        onTap={tap}
      />
      <Light d="M64 136 L336 136" color="white" w={2.5} />
      <text
        x="98"
        y="174"
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill={LINE}
        pointerEvents="none"
      >
        П
      </text>
      <text
        x="302"
        y="174"
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill={LINE}
        pointerEvents="none"
      >
        Л
      </text>
    </Canvas>
  );
}

/* ---------- Top (nose to the left) ---------- */
function TopView({ z, tap }: { z: (id: string) => boolean; tap: (id: string) => void }) {
  return (
    <Canvas viewBox="0 0 440 220">
      <path
        d="M64 36 L384 34 Q414 36 418 70 L420 150 Q414 184 384 186 L64 184 Q28 180 22 144 L22 76 Q28 40 64 36 Z"
        fill="url(#body)"
        stroke={LINE}
        strokeWidth="1.3"
        pointerEvents="none"
      />
      {/* mirrors */}
      <Deco d="M150 36 L146 22 Q146 18 152 18 L164 20 L166 36" stroke={LINE} />
      <Deco d="M150 184 L146 198 Q146 202 152 202 L164 200 L166 184" stroke={LINE} />
      <Zone
        id="hood_full"
        d="M64 44 L128 48 Q138 110 128 172 L64 176 Q34 172 30 142 L30 78 Q34 48 64 44 Z"
        on={z("hood_full")}
        onTap={tap}
      />
      <Zone
        id="hood_strip"
        d="M64 44 L78 45 Q70 110 78 175 L64 176 Q34 172 30 142 L30 78 Q34 48 64 44 Z"
        on={z("hood_strip")}
        onTap={tap}
      />
      <Deco d="M134 50 L176 58 L176 162 L134 170 Q144 110 134 50 Z" fill={GLASS} />
      <Zone
        id="roof_full"
        d="M182 58 L336 58 Q342 58 342 64 L342 156 Q342 162 336 162 L182 162 Q178 162 178 156 L178 64 Q178 58 182 58 Z"
        on={z("roof_full")}
        onTap={tap}
      />
      <Zone
        id="roof_strip"
        d="M182 58 L204 58 L204 162 L182 162 Q178 162 178 156 L178 64 Q178 58 182 58 Z"
        on={z("roof_strip")}
        onTap={tap}
      />
      <Zone
        id="sunroof"
        d="M222 72 L322 72 Q330 72 330 80 L330 140 Q330 148 322 148 L222 148 Q214 148 214 140 L214 80 Q214 72 222 72 Z"
        on={z("sunroof")}
        onTap={tap}
      />
      <Deco d="M346 60 L366 64 L366 156 L346 160 Z" fill={GLASS} />
      <Zone
        id="trunk_lid"
        d="M370 64 L398 68 Q410 110 398 152 L370 156 Z"
        on={z("trunk_lid")}
        onTap={tap}
      />
      <Deco d="M182 46 L336 46 M182 174 L336 174" stroke={LINE} w={1.6} />
      <Light d="M26 82 L26 138" color="white" w={2.5} />
      <Light d="M416 80 L416 140" color="red" w={2.5} />
      <text x="20" y="14" fontSize="10" fontWeight="700" letterSpacing="1.5" fill={LINE}>
        ◀ ПЕРЕД
      </text>
    </Canvas>
  );
}

/* ---------- Rear ---------- */
function RearView({ z, tap }: { z: (id: string) => boolean; tap: (id: string) => void }) {
  return (
    <Canvas viewBox="0 0 400 260">
      <rect
        x="70"
        y="212"
        width="40"
        height="34"
        rx="7"
        fill="#07090D"
        stroke={LINE_DIM}
        pointerEvents="none"
      />
      <rect
        x="290"
        y="212"
        width="40"
        height="34"
        rx="7"
        fill="#07090D"
        stroke={LINE_DIM}
        pointerEvents="none"
      />
      <path
        d="M118 36 Q200 30 282 36 L304 100 L340 108 Q356 112 356 130 L352 206 Q350 222 336 222 L64 222 Q50 222 48 206 L44 130 Q44 112 60 108 L96 100 Z"
        fill="url(#body)"
        stroke={LINE}
        strokeWidth="1.3"
        strokeLinejoin="round"
        pointerEvents="none"
      />
      <Zone
        id="spoiler"
        d="M120 38 Q200 32 280 38 L282 50 L118 50 Z"
        on={z("spoiler")}
        onTap={tap}
        hit={6}
      />
      <Deco d="M126 56 L274 56 L292 100 L108 100 Z" fill={GLASS} />
      <Zone
        id="trunk_lid"
        d="M102 106 L298 106 L310 166 L90 166 Z"
        on={z("trunk_lid")}
        onTap={tap}
      />
      <Deco d="M172 138 L228 138 L228 156 L172 156 Z" stroke={LINE} />
      <Zone
        id="cargo_zone"
        d="M94 172 L306 172 L304 186 L96 186 Z"
        on={z("cargo_zone")}
        onTap={tap}
        hit={6}
      />
      <Zone
        id="bumper_rear"
        d="M54 168 L88 168 L92 192 L308 192 L312 168 L346 168 L344 206 Q342 216 330 216 L70 216 Q58 216 56 206 Z"
        on={z("bumper_rear")}
        onTap={tap}
      />
      <Light d="M58 122 L342 122" color="red" w={3} />
    </Canvas>
  );
}

export default function PartsSelector({ selected, onToggle }: PartsSelectorProps) {
  const [view, setView] = useState<View>("side");
  const [side, setSide] = useState<Side>("l");
  const [flash, setFlash] = useState<{ id: string; added: boolean; n: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const z = (id: string) => selected.includes(id);
  const tap = (id: string) => {
    const added = !selected.includes(id);
    onToggle(id);
    setFlash((f) => ({ id, added, n: (f?.n ?? 0) + 1 }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFlash(null), 2200);
  };

  const count = (v: View) => VIEW_PARTS[v].filter((id) => selected.includes(id)).length;

  return (
    <div className="-mx-5 overflow-hidden border-y border-white/[0.06] bg-[#05070B] sm:mx-0 sm:rounded-3xl sm:border">
      <div className="grid grid-cols-4 gap-1 border-b border-white/[0.06] p-1.5">
        {VIEWS.map(([v, label]) => {
          const n = count(v);
          return (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`press relative rounded-xl py-2.5 text-[13px] font-bold transition ${
                view === v ? "bg-white/[0.09] text-white" : "text-zinc-500"
              }`}
            >
              {label}
              {n > 0 && (
                <span className="ml-1 rounded-full bg-accent px-1.5 py-px text-[10px] font-extrabold text-white tabular-nums">
                  {n}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="scheme-bg relative px-3 pb-2 pt-4">
        {view === "side" && (
          <div className="mx-auto mb-3 grid w-56 grid-cols-2 gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
            {(
              [
                ["l", "Левый бок"],
                ["r", "Правый бок"],
              ] as [Side, string][]
            ).map(([v, label]) => (
              <button
                key={v}
                type="button"
                onClick={() => setSide(v)}
                className={`rounded-full py-1.5 text-xs font-bold transition ${
                  side === v ? "bg-accent text-white shadow-glow-sm" : "text-zinc-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {view === "side" && <SideView side={side} z={z} tap={tap} />}
        {view === "front" && <FrontView z={z} tap={tap} />}
        {view === "top" && <TopView z={z} tap={tap} />}
        {view === "rear" && <RearView z={z} tap={tap} />}

        <div className="mt-3 flex min-h-[46px] items-center justify-center" aria-live="polite">
          {flash ? (
            <div
              key={flash.n}
              className="flash-pill flex items-center gap-2 rounded-full border border-accent/50 bg-accent/15 px-4 py-2.5 text-sm font-extrabold text-orange-200 shadow-glow-sm"
            >
              <span className="text-base leading-none text-accent">{flash.added ? "+" : "−"}</span>
              {PART_LABEL[flash.id] ?? flash.id}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">Нажмите на деталь — она подсветится</p>
          )}
        </div>
      </div>
    </div>
  );
}
