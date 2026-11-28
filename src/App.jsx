import { useEffect, useRef, useState } from "react";

const THEMES = {
  midnight: {
    name: "Midnight",
    bg: "from-slate-950 via-[#0b1020] to-black",
    caseOuter: ["#e5e7eb", "#6b7280", "#1f2937"],
    dial: ["#1e293b", "#0b1120"],
    accent: "#38bdf8",
    hands: "#f1f5f9",
    marks: "#cbd5e1",
    text: "#94a3b8",
    sub: "#0f172a",
  },
  royal: {
    name: "Royal Gold",
    bg: "from-[#1a1206] via-[#0d0a05] to-black",
    caseOuter: ["#fde68a", "#b45309", "#451a03"],
    dial: ["#1c1917", "#0c0a09"],
    accent: "#f59e0b",
    hands: "#fcd34d",
    marks: "#fbbf24",
    text: "#d6a756",
    sub: "#171310",
  },
  ocean: {
    name: "Ocean Diver",
    bg: "from-[#022c3a] via-[#03141f] to-black",
    caseOuter: ["#f8fafc", "#64748b", "#0f172a"],
    dial: ["#0e4a6b", "#03203a"],
    accent: "#f97316",
    hands: "#ffffff",
    marks: "#e0f2fe",
    text: "#7dd3fc",
    sub: "#052e45",
  },
  emerald: {
    name: "Emerald",
    bg: "from-[#03201a] via-[#020f0c] to-black",
    caseOuter: ["#e2e8f0", "#71717a", "#18181b"],
    dial: ["#065f46", "#022c22"],
    accent: "#facc15",
    hands: "#f8fafc",
    marks: "#d1fae5",
    text: "#6ee7b7",
    sub: "#033d30",
  },
};

const C = 200;
const polar = (angle, r) => {
  const a = ((angle - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

function SubDial({ cx, cy, r, value, max, label, theme, ticks = 12, accent }) {
  const angle = (value / max) * 360;
  const a = ((angle - 90) * Math.PI) / 180;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={theme.sub} stroke={theme.marks} strokeOpacity="0.25" strokeWidth="1" />
      {Array.from({ length: ticks * 5 }).map((_, i) => {
        const ang = ((i / (ticks * 5)) * 360 - 90) * (Math.PI / 180);
        const major = i % 5 === 0;
        const r1 = r - (major ? 7 : 3);
        return (
          <line key={i}
            x1={cx + r1 * Math.cos(ang)} y1={cy + r1 * Math.sin(ang)}
            x2={cx + (r - 1.5) * Math.cos(ang)} y2={cy + (r - 1.5) * Math.sin(ang)}
            stroke={theme.marks} strokeOpacity={major ? 0.8 : 0.35} strokeWidth={major ? 1.2 : 0.6} />
        );
      })}
      <text x={cx} y={cy + r * 0.45} textAnchor="middle" fontSize="6" letterSpacing="1" fill={theme.text} fontFamily="sans-serif">{label}</text>
      <line x1={cx - (r * 0.2) * Math.cos(a)} y1={cy - (r * 0.2) * Math.sin(a)}
        x2={cx + (r - 5) * Math.cos(a)} y2={cy + (r - 5) * Math.sin(a)}
        stroke={accent || theme.hands} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="2.5" fill={accent || theme.hands} />
    </g>
  );
}

export default function AnalogWatch() {
  const [now, setNow] = useState(new Date());
  const [themeKey, setThemeKey] = useState("midnight");
  const [sweep, setSweep] = useState(true);
  const [chrono, setChrono] = useState({ running: false, start: 0, acc: 0 });
  const raf = useRef();

  useEffect(() => {
    const tick = () => { setNow(new Date()); raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const theme = THEMES[themeKey];
  const ms = now.getMilliseconds();
  const s = now.getSeconds() + (sweep ? ms / 1000 : 0);
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;

  const elapsed = chrono.acc + (chrono.running ? now.getTime() - chrono.start : 0);
  const chronoSec = (elapsed / 1000) % 60;
  const chronoMin = (elapsed / 60000) % 30;
  const chronoHr = (elapsed / 3600000) % 12;

  const toggleChrono = () =>
    setChrono((c) => c.running
      ? { running: false, start: 0, acc: c.acc + (Date.now() - c.start) }
      : { ...c, running: true, start: Date.now() });
  const resetChrono = () => setChrono({ running: false, start: 0, acc: 0 });

  const fmtChrono = () => {
    const t = Math.floor(elapsed);
    const hh = String(Math.floor(t / 3600000)).padStart(2, "0");
    const mm = String(Math.floor((t / 60000) % 60)).padStart(2, "0");
    const ss = String(Math.floor((t / 1000) % 60)).padStart(2, "0");
    const cs = String(Math.floor((t % 1000) / 10)).padStart(2, "0");
    return `${hh}:${mm}:${ss}.${cs}`;
  };

  const day = now.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
  const date = now.getDate();
  const numerals = ["XII", "", "", "III", "", "", "VI", "", "", "IX", "", ""];

  return (
    <main className={`min-h-screen bg-gradient-to-br ${theme.bg} flex flex-col items-center justify-center px-4 py-8 text-slate-100 transition-colors duration-700`}>
      <header className="mb-6 text-center">
        <p className="text-[11px] tracking-[0.5em] text-slate-500">MAISON</p>
        <h1 className="text-3xl font-light tracking-[0.3em]" style={{ color: theme.marks }}>CHRONOS</h1>
        <p className="mt-1 text-xs tracking-[0.3em]" style={{ color: theme.text }}>{theme.name.toUpperCase()} EDITION</p>
      </header>

      <div className="relative w-full max-w-[460px]">
        <div className="absolute inset-8 rounded-full blur-3xl opacity-30" style={{ background: theme.accent }} />
        <svg viewBox="0 0 400 400" className="relative w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.7)]">
          <defs>
            <linearGradient id="caseGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={theme.caseOuter[0]} />
              <stop offset="50%" stopColor={theme.caseOuter[1]} />
              <stop offset="100%" stopColor={theme.caseOuter[2]} />
            </linearGradient>
            <linearGradient id="caseInner" x1="1" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={theme.caseOuter[0]} />
              <stop offset="100%" stopColor={theme.caseOuter[2]} />
            </linearGradient>
            <radialGradient id="dialGrad" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor={theme.dial[0]} />
              <stop offset="100%" stopColor={theme.dial[1]} />
            </radialGradient>
            <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="white" stopOpacity="0.18" />
              <stop offset="45%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <filter id="handShadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="3" stdDeviation="2" floodOpacity="0.6" />
            </filter>
            <pattern id="sunburst" width="400" height="400" patternUnits="userSpaceOnUse">
              {Array.from({ length: 120 }).map((_, i) => {
                const [x, y] = polar(i * 3, 170);
                return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke="white" strokeOpacity="0.025" strokeWidth="1.5" />;
              })}
            </pattern>
          </defs>

          {/* Crown & pushers */}
          <rect x="378" y="186" width="16" height="28" rx="4" fill="url(#caseGrad)" />
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={i} x1="380" x2="392" y1={189 + i * 4.5} y2={189 + i * 4.5} stroke="black" strokeOpacity="0.3" />
          ))}
          <g onClick={toggleChrono} className="cursor-pointer">
            <rect x="350" y="70" width="14" height="22" rx="3" fill="url(#caseGrad)" transform="rotate(45 357 81)" />
          </g>
          <g onClick={resetChrono} className="cursor-pointer">
            <rect x="350" y="308" width="14" height="22" rx="3" fill="url(#caseGrad)" transform="rotate(-45 357 319)" />
          </g>

          {/* Case */}
          <circle cx={C} cy={C} r="190" fill="url(#caseGrad)" />
          <circle cx={C} cy={C} r="181" fill="url(#caseInner)" />

          {/* Bezel */}
          <circle cx={C} cy={C} r="176" fill="#0a0a0a" />
          {Array.from({ length: 12 }).map((_, i) => {
            const [x, y] = polar(i * 30, 166);
            return i === 0 ? (
              <polygon key={i} points={`${C},${C - 172} ${C - 6},${C - 160} ${C + 6},${C - 160}`} fill={theme.accent} />
            ) : (
              <text key={i} x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fill={theme.marks} fillOpacity="0.85"
                fontFamily="sans-serif" transform={`rotate(${i * 30} ${x} ${y})`}>{i * 5}</text>
            );
          })}

          {/* Dial */}
          <circle cx={C} cy={C} r="155" fill="url(#dialGrad)" />
          <circle cx={C} cy={C} r="155" fill="url(#sunburst)" />

          {/* Minute track */}
          {Array.from({ length: 60 }).map((_, i) => {
            const major = i % 5 === 0;
            const [x1, y1] = polar(i * 6, major ? 132 : 143);
            const [x2, y2] = polar(i * 6, 150);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={theme.marks}
              strokeWidth={major ? 4 : 1} strokeOpacity={major ? 0.95 : 0.5} strokeLinecap="round" />;
          })}
          {/* Lume dots */}
          {Array.from({ length: 12 }).map((_, i) => {
            if (i % 3 === 0) return null;
            const [x, y] = polar(i * 30, 122);
            return <circle key={i} cx={x} cy={y} r="3.5" fill={theme.accent} fillOpacity="0.85" />;
          })}
          {numerals.map((n, i) => {
            if (!n) return null;
            const [x, y] = polar(i * 30, 112);
            return <text key={i} x={x} y={y + 7} textAnchor="middle" fontSize="20" fontFamily="Georgia, serif" fill={theme.marks}>{n}</text>;
          })}

          {/* Branding */}
          <text x={C} y="128" textAnchor="middle" fontSize="13" letterSpacing="4" fontFamily="Georgia, serif" fill={theme.marks}>CHRONOS</text>
          <text x={C} y="140" textAnchor="middle" fontSize="5.5" letterSpacing="2.5" fill={theme.text} fontFamily="sans-serif">AUTOMATIC · CHRONOGRAPH</text>

          {/* Subdials */}
          <SubDial cx={135} cy={C} r={30} value={s % 60} max={60} label="SEC" theme={theme} />
          <SubDial cx={265} cy={C} r={30} value={chronoMin} max={30} label="MIN" theme={theme} ticks={6} accent={theme.accent} />
          <SubDial cx={C} cy={268} r={30} value={chronoHr} max={12} label="HR" theme={theme} accent={theme.accent} />

          {/* Date window */}
          <rect x="228" y="250" width="34" height="16" rx="2" fill="#f8fafc" stroke={theme.caseOuter[1]} strokeWidth="1.5" transform="rotate(-30 245 258)" />
          <text x="245" y="262" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#111" fontFamily="sans-serif" transform="rotate(-30 245 258)">{date}</text>
          <rect x="182" y="150" width="36" height="14" rx="2" fill="#f8fafc" fillOpacity="0.95" />
          <text x={C} y="160.5" textAnchor="middle" fontSize="8" fontWeight="bold" letterSpacing="1.5" fill="#111" fontFamily="sans-serif">{day}</text>

          {/* Hour hand */}
          <g transform={`rotate(${h * 30} ${C} ${C})`} filter="url(#handShadow)">
            <path d={`M${C - 6},${C + 18} L${C - 7},${C - 60} L${C},${C - 88} L${C + 7},${C - 60} L${C + 6},${C + 18} Z`} fill={theme.hands} />
            <path d={`M${C - 3},${C - 20} L${C - 3.5},${C - 60} L${C},${C - 78} L${C + 3.5},${C - 60} L${C + 3},${C - 20} Z`} fill={theme.accent} fillOpacity="0.55" />
          </g>
          {/* Minute hand */}
          <g transform={`rotate(${m * 6} ${C} ${C})`} filter="url(#handShadow)">
            <path d={`M${C - 5},${C + 22} L${C - 5},${C - 100} L${C},${C - 130} L${C + 5},${C - 100} L${C + 5},${C + 22} Z`} fill={theme.hands} />
            <path d={`M${C - 2.2},${C - 25} L${C - 2.2},${C - 100} L${C},${C - 120} L${C + 2.2},${C - 100} L${C + 2.2},${C - 25} Z`} fill={theme.accent} fillOpacity="0.55" />
          </g>
          {/* Central chronograph seconds hand */}
          <g transform={`rotate(${chronoSec * 6} ${C} ${C})`} filter="url(#handShadow)">
            <line x1={C} y1={C + 35} x2={C} y2={C - 148} stroke={theme.accent} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx={C} cy={C + 32} r="5" fill="none" stroke={theme.accent} strokeWidth="2" />
            <polygon points={`${C},${C - 150} ${C - 3},${C - 138} ${C + 3},${C - 138}`} fill={theme.accent} />
          </g>
          <circle cx={C} cy={C} r="8" fill={theme.hands} />
          <circle cx={C} cy={C} r="4.5" fill={theme.accent} />
          <circle cx={C} cy={C} r="1.8" fill="#111" />

          {/* Glass reflection */}
          <circle cx={C} cy={C} r="176" fill="url(#glass)" pointerEvents="none" />
          <path d={`M ${C - 140} ${C - 70} A 155 155 0 0 1 ${C + 90} ${C - 150}`} stroke="white" strokeOpacity="0.12" strokeWidth="10" fill="none" strokeLinecap="round" pointerEvents="none" />
        </svg>
      </div>

      <section className="mt-6 grid w-full max-w-[460px] grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur">
          <p className="text-[10px] tracking-[0.3em] text-slate-500">LOCAL TIME</p>
          <p className="mt-1 font-mono text-2xl tabular-nums" style={{ color: theme.marks }}>
            {now.toLocaleTimeString("en-US", { hour12: false })}
          </p>
          <p className="text-xs text-slate-500">{now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur">
          <p className="text-[10px] tracking-[0.3em] text-slate-500">CHRONOGRAPH</p>
          <p className="mt-1 font-mono text-2xl tabular-nums" style={{ color: theme.accent }}>{fmtChrono()}</p>
          <div className="mt-2 flex gap-2">
            <button onClick={toggleChrono} className="flex-1 rounded-lg py-1.5 text-xs font-semibold tracking-wider text-black transition hover:brightness-110" style={{ background: theme.accent }}>
              {chrono.running ? "STOP" : "START"}
            </button>
            <button onClick={resetChrono} className="flex-1 rounded-lg border border-white/15 py-1.5 text-xs tracking-wider text-slate-300 transition hover:bg-white/10">
              RESET
            </button>
          </div>
        </div>
      </section>

      <section className="mt-3 w-full max-w-[460px] rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between">
          <p className="text-[10px] tracking-[0.3em] text-slate-500">EDITION</p>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-400">
            <span>{sweep ? "Smooth sweep" : "Quartz tick"}</span>
            <button onClick={() => setSweep(!sweep)} className="relative h-5 w-9 rounded-full transition" style={{ background: sweep ? theme.accent : "#334155" }}>
              <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${sweep ? "left-[18px]" : "left-0.5"}`} />
            </button>
          </label>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {Object.entries(THEMES).map(([key, t]) => (
            <button key={key} onClick={() => setThemeKey(key)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition ${themeKey === key ? "border-white/40 bg-white/10" : "border-white/5 hover:bg-white/5"}`}>
              <span className="h-7 w-7 rounded-full ring-2" style={{ background: `radial-gradient(circle, ${t.dial[0]}, ${t.dial[1]})`, boxShadow: `0 0 0 2px ${t.caseOuter[1]}, inset 0 0 0 3px ${t.accent}55` }} />
              <span className="text-[10px] text-slate-400">{t.name}</span>
            </button>
          ))}
        </div>
      </section>

      <p className="mt-5 text-[11px] tracking-wider text-slate-600">Tip: the pushers on the case also start / reset the chronograph</p>
    </main>
  );
}
