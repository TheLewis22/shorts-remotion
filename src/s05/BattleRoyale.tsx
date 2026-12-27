// Short 05 (vertical): ¿Y si despertaras en un battle royale? (género genérico, sin marcas)
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, FONT, FPS, INK, LOOKS, Person, pop } from "../v03/kit";
import type { Look } from "../v03/kit";
import { Banner, Bubble, CommentChip, Hud, Lids, rnd, shake, ShortShell, timing, VW, VH } from "../shorts/kitV";
import { LINES, TOTAL_FRAMES } from "./timeline";

type S = { f: number };
const { L, at, end } = timing(LINES);
const YOU = LOOKS.tu;
const RIVAL: Look = { skin: "#D99A6C", hair: "#1E1410", shirt: "#3A5A3A", pants: "#2E3545", style: "spiky" };
const PASS: Look[] = [LOOKS.cajero, LOOKS.nina, LOOKS.amigo, LOOKS.senora, LOOKS.cajera, LOOKS.vecino, LOOKS.timido, LOOKS.rico, LOOKS.ladron];
const ZONE = "#9B4DFF";

const Pan: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <g transform={`scale(${s}) rotate(${rot})`}>
    <rect x={-6} y={-90} width={14} height={70} rx={6} fill="#5A3A22" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-120} rx={46} ry={40} fill="#2A2A30" stroke={INK} strokeWidth={5} />
    <ellipse cx={-12} cy={-130} rx={16} ry={10} fill="#5A5A66" />
  </g>
);
const Rifle: React.FC = () => (
  <g transform="rotate(-80)">
    <rect x={-20} y={-12} width={150} height={20} rx={4} fill="#2A2E22" stroke={INK} strokeWidth={4} />
    <rect x={-50} y={-14} width={40} height={30} rx={6} fill="#6A4A2A" stroke={INK} strokeWidth={4} />
  </g>
);

/** Arbusto redondo con ojos opcionales. */
const Bush: React.FC<{ x: number; y: number; s?: number; f: number; eyes?: number; eyes2?: number; look?: number }> = ({ x, y, s = 1, f, eyes = 0, eyes2 = 0, look = 0 }) => (
  <svg style={{ position: "absolute", left: x - 260 * s, top: y - 320 * s, width: 520 * s, height: 330 * s, overflow: "visible" }} viewBox="-260 -320 520 330">
    {[[-150, -110, 120], [150, -110, 120], [-60, -200, 130], [80, -190, 130], [0, -110, 150]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy + Math.sin((f + i * 20) / 30) * 3} r={r} fill={i % 2 ? "#3E9A44" : "#4EB050"} stroke={INK} strokeWidth={6} />
    ))}
    {eyes > 0 ? [-70, -20].map((ex) => <g key={ex} transform={`translate(${ex} -150) scale(1 ${eyes})`}><ellipse rx={20} ry={24} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={look * 8} cy={2} r={10} fill={INK} /></g>) : null}
    {eyes2 > 0 ? [60, 110].map((ex) => <g key={ex} transform={`translate(${ex} -140) scale(1 ${eyes2})`}><ellipse rx={20} ry={24} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={-look * 8} cy={2} r={10} fill={INK} /></g>) : null}
  </svg>
);

const Field: React.FC<{ f: number; children?: React.ReactNode; zone?: number }> = ({ f, children, zone = 0 }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg,#7EC2FF,#CFEAFF 55%,#E8F6D8)" }}>
    {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: ((k * 600 + 200 - f * 0.3) % 1500) - 200, top: 420 + k * 90, width: 260, height: 60, borderRadius: 40, background: "rgba(255,255,255,0.9)" }} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, bottom: 0, background: "linear-gradient(180deg,#8ACB6A,#5A9A44)" }} />
    {Array.from({ length: 22 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: 1030 + rnd(i + 3) * 850, width: 30, height: 16, borderRadius: "50%", background: "rgba(40,90,30,0.35)" }} />)}
    {children}
    {zone > 0 ? (
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 1080 - zone, right: -100, background: `linear-gradient(90deg,${ZONE}EE,${ZONE}99)`, boxShadow: `0 0 120px 60px ${ZONE}88`, borderLeft: `10px solid #E6CCFF` }}>
        {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 20 + rnd(i) * 200, top: ((f * 6 + i * 160) % 1920), width: 6, height: 80, background: "rgba(255,255,255,0.6)" }} />)}
      </div>
    ) : null}
  </AbsoluteFill>
);

// ======================= ESCENAS =======================
const Hook: React.FC<S> = ({ f }) => {
  const h2 = L("h2").from;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#3A4050,#22262F)", overflow: "hidden" }}>
      {/* ventanillas */}
      {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: 90 + k * 330, top: 560, width: 220, height: 160, borderRadius: 60, background: "linear-gradient(180deg,#7EC2FF,#DFF3FF)", border: `8px solid #8A90A0`, overflow: "hidden" }}><div style={{ position: "absolute", left: ((f * 4 + k * 90) % 400) - 150, top: 60, width: 120, height: 40, borderRadius: 20, background: "#fff" }} /></div>)}
      {/* pasajeros en dos filas */}
      {[0, 1].map((row) =>
        Array.from({ length: 5 }).map((_, i) => {
          const k = row * 5 + i;
          if (row === 1 && i === 2) return null;
          return <Person key={k} x={120 + i * 210} ground={1150 + row * 300} h={260 + row * 40} look={PASS[k % PASS.length]} f={f + k * 13} expr={k % 3 ? "neutral" : "worried"} seed={k + 3} hop={Math.sin(f / 4 + k) * 3} />;
        }),
      )}
      <Person x={540} ground={1460} h={330} look={YOU} f={f} expr={f >= h2 ? "shock" : at("h1", 0.2) < f ? "worried" : "neutral"} pose={f >= h2 ? "cry" : "idle"} seed={1} hop={Math.sin(f / 4) * 3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, bottom: 0, background: "#1A1D24" }} />
      {f >= at("h2", 0.4) ? <div style={{ position: "absolute", left: 640, top: 1240, width: 140, height: 170, background: "#7A6A3A", border: `6px solid ${INK}`, borderRadius: 20, transform: `scale(${pop(f, at("h2", 0.4))})`, fontFamily: FONT, fontSize: 70, textAlign: "center", lineHeight: "160px" }}>🎒</div> : null}
      <Banner f={f} start={at("h1", 0.45)} endF={at("h1", 0.75)} text="100 PERSONAS" y={640} size={110} color="#fff" />
      <Banner f={f} start={at("h1", 0.75)} endF={h2 + 2} text="SOLO 1 GANA 🏆" y={640} size={100} color="#FFE27A" rot={3} />
      <Banner f={f} start={at("h2", 0.45)} text="¿PARACAÍDAS? 🪂❓" y={640} size={90} color="#9BE3FF" />
      <Hud f={f} start={L("h1").from + 20} text="👤 100" color="#fff" />
    </AbsoluteFill>
  );
};

const Salto: React.FC<S> = ({ f }) => {
  const s1 = L("s1").from;
  const chute = at("s1", 0.25);
  const fall = ease(f, s1, end("s1"), 0, 1);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#4A90E2,#9BD0FF 50%,#DFF3FF)", overflow: "hidden" }}>
      {/* mapa abajo */}
      <div style={{ position: "absolute", left: -200, right: -200, top: 1200 - fall * 300, height: 1400, background: "#7CC46A", borderRadius: "50% 50% 0 0 / 10% 10% 0 0", transform: `scale(${1 + fall * 0.6})`, transformOrigin: "50% 0" }}>
        <div style={{ position: "absolute", left: 420, top: 80, width: 520, height: 260, background: "#9A9AA8", border: `6px solid ${INK}`, borderRadius: 20 }}>
          {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 20 + (i % 6) * 82, top: 20 + Math.floor(i / 6) * 120, width: 64, height: 100, background: "#C9C9D4", border: `3px solid ${INK}` }} />)}
          <div style={{ position: "absolute", left: 120, top: -70, fontFamily: FONT, fontSize: 44, color: "#fff", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill" }}>CIUDAD GRANDE</div>
        </div>
        <div style={{ position: "absolute", left: 1080, top: 300, width: 90, height: 80, background: "#E8B860", border: `5px solid ${INK}` }}><div style={{ position: "absolute", left: -10, top: -50, width: 110, height: 50, background: "#B5553A", clipPath: "polygon(50% 0,100% 100%,0 100%)" }} /></div>
      </div>
      {/* los demás caen a la ciudad */}
      {Array.from({ length: 14 }).map((_, i) => {
        const t = ease(f, s1 + i * 3, s1 + 120 + i * 3, 0, 1);
        return <div key={i} style={{ position: "absolute", left: 300 + rnd(i) * 600 - t * 200, top: 300 + rnd(i + 5) * 300 + t * 900, fontSize: 40, opacity: 1 - t * 0.6 }}>🪂</div>;
      })}
      {/* tú */}
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${ease(f, s1, end("s1"), 0, 320)}px,${ease(f, s1, end("s1"), 0, 200)}px) rotate(${f < chute ? Math.sin(f / 3) * 25 : Math.sin(f / 12) * 6}deg)`, transformOrigin: "540px 900px" }}>
        {f >= chute ? <div style={{ position: "absolute", left: 540 - 220, top: 520, width: 440, height: 200, borderRadius: "220px 220px 30px 30px", background: "repeating-linear-gradient(90deg,#FF7A59 0 88px,#FFE27A 88px 176px)", border: `7px solid ${INK}`, transform: `scaleY(${pop(f, chute, 9)})`, transformOrigin: "50% 100%" }} /> : null}
        {f >= chute ? <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1200 }}><path d="M330 715 L520 820 M750 715 L560 820" stroke={INK} strokeWidth={4} /></svg> : null}
        <Person x={540} ground={1080} h={300} look={YOU} f={f} expr={f < chute ? "shock" : "worried"} pose={f < chute ? "open" : "sign"} seed={1} shadow={false} />
      </div>
      <Banner f={f} start={at("s1", 0.18)} endF={at("s1", 0.6)} text="TODOS ➜ CIUDAD" y={640} size={90} color="#fff" />
      <Banner f={f} start={at("s1", 0.6)} text={"TÚ ➜ CASITA\nEN LA NADA 🏚️"} y={620} size={86} color="#FFE27A" rot={3} />
      <Hud f={f} start={0} text="👤 100" color="#fff" />
    </AbsoluteFill>
  );
};

const Casa: React.FC<S> = ({ f }) => {
  const open = at("s2", 0.3), pan = at("s2", 0.32), aid = at("s2", 0.72);
  const glow = (start: number, color: string) => (f >= start ? <div style={{ position: "absolute", left: 340, top: 760, width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle,${color}AA,transparent 65%)`, transform: `scale(${pop(f, start)})` }} /> : null);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#C9A27A,#9A7450)", overflow: "hidden" }}>
      {Array.from({ length: 10 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 140, height: 6, background: "rgba(60,30,10,0.25)" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1400, bottom: 0, background: "linear-gradient(180deg,#7A5A3A,#5A3A22)" }} />
      {glow(pan, f < aid ? "#FFD23F" : "#9BE3FF")}
      {/* cofre */}
      <div style={{ position: "absolute", left: 380, top: 1220, width: 320, height: 180, background: "linear-gradient(180deg,#B07A3A,#8A5A2A)", border: `7px solid ${INK}`, borderRadius: 14 }}><div style={{ position: "absolute", left: 130, top: 50, width: 50, height: 50, background: "#FFD23F", border: `5px solid ${INK}`, borderRadius: 8 }} /></div>
      <div style={{ position: "absolute", left: 380, top: 1140, width: 320, height: 90, background: "linear-gradient(180deg,#C98A4A,#A06A30)", border: `7px solid ${INK}`, borderRadius: "40px 40px 6px 6px", transformOrigin: "0 100%", transform: `rotate(${f >= open ? -ease(f, open, open + 10, 0, 70) : 0}deg)` }} />
      {f >= pan ? <svg style={{ position: "absolute", left: 540, top: 1150 - ease(f, pan, pan + 20, 0, 160), width: 10, height: 10, overflow: "visible" }}><Pan s={2} rot={Math.sin(f / 10) * 10} /></svg> : null}
      {f >= aid ? <div style={{ position: "absolute", left: 720, top: 880, fontSize: 110, transform: `scale(${pop(f, aid)}) rotate(20deg)` }}>🩹</div> : null}
      <Person x={180} ground={1500} h={460} look={YOU} f={f} expr={f >= pan ? "shock" : "talk"} pose={f >= pan ? "open" : "idle"} seed={1} />
      <Banner f={f} start={pan + 6} endF={aid - 2} text="SARTÉN ⭐⭐⭐" y={640} size={100} color="#FFE27A" />
      <Banner f={f} start={aid} text={"Y UNA\nCURITA 🩹"} y={620} size={100} color="#9BE3FF" rot={3} />
      <Hud f={f} start={0} text="👤 100" color="#fff" />
    </AbsoluteFill>
  );
};

const Zona: React.FC<S> = ({ f }) => {
  const z1 = L("z1").from, z2 = L("z2").from;
  const zone = ease(f, at("z1", 0.4), end("z2") + 20, 0, 420);
  const running = f >= z2;
  const shoe = at("z2", 0.35);
  const left = Math.round(ease(f, at("z2", 0.65), at("z2", 0.85), 100, 50));
  return (
    <AbsoluteFill>
      <Field f={f + (running ? f * 3 : 0)} zone={zone}>
        <Person x={running ? 300 : 420} ground={1500} h={420} look={YOU} f={f} expr={f >= at("z1", 0.4) ? "shock" : "neutral"} pose={running ? (Math.floor(f / 6) % 2 ? "hugL" : "hugR") : "idle"} flip={running} seed={1} hop={running ? Math.abs(Math.sin(f / 4)) * 30 : 0} lean={running ? -10 : 0} />
        {f >= shoe ? <div style={{ position: "absolute", left: 360 + (f - shoe) * 6, top: 1460 - Math.sin(Math.min(1, (f - shoe) / 40) * Math.PI) * 220 + Math.min(40, (f - shoe)) * 1.5, fontSize: 70, transform: `rotate(${(f - shoe) * 12}deg)` }}>👟</div> : null}
      </Field>
      {f >= z1 && f < at("z1", 0.45) ? (
        <div style={{ position: "absolute", left: 90, right: 90, top: 640, transform: `scale(${pop(f, z1)})`, background: "rgba(14,10,24,0.9)", border: `6px solid ${ZONE}`, borderRadius: 24, padding: "20px 0", textAlign: "center", fontFamily: FONT, fontSize: 54, color: "#E6CCFF" }}>⚠️ LA ZONA SE ESTÁ CERRANDO</div>
      ) : null}
      <Banner f={f} start={at("z1", 0.5)} endF={z2 - 2} text={"PARED MORADA\n➜ HACIA TI"} y={620} size={86} color="#E6CCFF" />
      <Banner f={f} start={shoe + 4} endF={at("z2", 0.65)} text="ADIÓS ZAPATO 👟" y={640} size={90} color="#FFE27A" />
      <Hud f={f} start={0} text={`👤 ${left}`} color={left < 100 ? "#FFE27A" : "#fff"} />
    </AbsoluteFill>
  );
};

const Arbusto: React.FC<S> = ({ f }) => {
  const c1 = L("c1").from, c2 = L("c2").from;
  const mins = Math.round(ease(f, at("c1", 0.2), at("c1", 0.6), 0, 20));
  const left = Math.round(ease(f, at("c1", 0.65), at("c1", 0.9), 50, 10));
  const look = f >= at("c2", 0.45) ? 1 : 0;
  return (
    <AbsoluteFill>
      <Field f={f} zone={300}>
        <Bush x={500} y={1500} s={1.5} f={f} eyes={1} eyes2={f >= c2 + 10 ? ease(f, c2 + 10, c2 + 20, 0, 1) : 0} look={look} />
        {f >= c2 && f < c2 + 12 ? <div style={{ position: "absolute", left: 640, top: 1150, fontSize: 80 }}>🍃</div> : null}
      </Field>
      {f >= at("c1", 0.2) && f < c2 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", transform: `scale(${pop(f, at("c1", 0.2))})` }}>
          <div style={{ background: "rgba(14,10,24,0.9)", border: "6px solid #fff", borderRadius: 30, padding: "14px 40px", fontFamily: FONT, fontSize: 90, color: "#fff" }}>⏱️ {mins} min</div>
        </div>
      ) : null}
      <Banner f={f} start={at("c2", 0.45)} text="... 👀 ..." y={640} size={130} color="#fff" />
      <Hud f={f} start={0} text={`👤 ${f < c1 ? 50 : left}`} color="#FFE27A" />
    </AbsoluteFill>
  );
};

const Final: React.FC<S> = ({ f }) => {
  const f2 = L("f2").from, f3 = L("f3").from;
  if (f < f3 - 8) {
    const click = at("f2", 0.3), hit = at("f2", 0.55);
    const fallT = ease(f, hit, hit + 16, 0, 1);
    return (
      <AbsoluteFill style={{ transform: `translate(${shake(f, hit, 30, 18)}px,0)` }}>
        <Field f={f} zone={240}>
          <Person x={300} ground={1500} h={460} look={YOU} f={f} expr={f >= hit ? "happy" : f >= f2 ? "worried" : "shock"} pose={f >= hit - 6 && f < hit + 10 ? "point" : f >= hit + 30 ? "open" : "hold"} seed={1}>
            <Pan s={0.7} rot={f >= hit - 6 && f < hit + 10 ? 70 : 0} />
          </Person>
          <div style={{ position: "absolute", left: 720, top: 1500, transformOrigin: "50% 100%", transform: `rotate(${fallT * 85}deg)` }}>
            <Person x={0} ground={0} h={460} look={RIVAL} f={f} expr={fallT > 0 ? "shock" : f >= click ? "worried" : "neutral"} pose="hold" flip seed={8}><Rifle /></Person>
          </div>
          {f >= hit && f < hit + 40 ? <div style={{ position: "absolute", left: 560, top: 1000, fontSize: 120, transform: `scale(${pop(f, hit, 8)})` }}>💥</div> : null}
        </Field>
        <Banner f={f} start={at("f1", 0.3)} endF={f2 - 2} text={"🔫  VS  🍳"} y={640} size={130} color="#fff" />
        <Bubble f={f} start={click} endF={hit - 2} x={760} y={1000} text="click... click" size={56} />
        <Banner f={f} start={hit + 4} text="¡GANASTE! 🏆" y={620} size={120} color="#FFE27A" rot={-3} />
        <Hud f={f} start={0} text={`👤 ${f >= hit ? 1 : 2}`} color="#FFE27A" />
      </AbsoluteFill>
    );
  }
  // despertar
  const ring = Math.floor(f / 6) % 2;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#F7E4C9,#E7C49C)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 600, top: 520, width: 340, height: 340, background: "linear-gradient(160deg,#FFE7B8,#FFB870)", border: "14px solid #FFF8EE" }} />
      <div style={{ position: "absolute", left: 60, top: 1180, width: 960, height: 280, background: "linear-gradient(180deg,#6A8FD8,#4A6FB8)", border: `7px solid ${INK}`, borderRadius: 40 }} />
      <div style={{ position: "absolute", left: 90, top: 1110, width: 260, height: 120, background: "#fff", border: `6px solid ${INK}`, borderRadius: 50 }} />
      <Person x={260} ground={1260} h={300} look={YOU} f={f} expr="shock" pose="cry" seed={1} shadow={false} />
      <div style={{ position: "absolute", left: 720, top: 1000, transform: `rotate(${ring ? 8 : -8}deg)`, background: "#FF5A5A", border: `7px solid ${INK}`, borderRadius: 30, padding: "10px 24px", fontFamily: FONT, fontSize: 64, color: "#fff" }}>⏰ 07:00</div>
      <Banner f={f} start={at("f3", 0.3)} endF={at("f3", 0.66)} text="ERA UN SUEÑO 😴" y={640} size={90} color="#fff" />
      <Banner f={f} start={at("f3", 0.68)} text="HOY: EXAMEN 📝" y={640} size={100} color="#FF7A59" rot={3} />
    </AbsoluteFill>
  );
};

const Cierre: React.FC<S> = ({ f }) => {
  const a = L("y1").from;
  const close = ease(f, end("y1") + 30, TOTAL_FRAMES - 6, 0, 1);
  return (
    <AbsoluteFill>
      <Field f={f}>
        <div style={{ position: "absolute", left: 340, top: 1300, width: 400, height: 200, background: "linear-gradient(180deg,#FFCB3D,#E0A82A)", border: `8px solid ${INK}`, borderRadius: 10, fontFamily: FONT, fontSize: 110, color: INK, textAlign: "center", lineHeight: "190px" }}>#1</div>
        <Person x={540} ground={1310} h={420} look={YOU} f={f} expr="happy" pose="hold" seed={1}><Pan s={0.7} rot={Math.sin(f / 10) * 20 - 20} /></Person>
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: ((f - a) * (3 + rnd(i + 2) * 4) + rnd(i + 5) * 1900) % 1900, width: 16, height: 26, background: ["#FFE27A", "#FF7A59", ZONE, "#5BD66A"][i % 4], transform: `rotate(${f * 6 + i * 40}deg)` }} />
        ))}
      </Field>
      <Banner f={f} start={a + 4} text={"¿CON QUÉ ARMA\nGANARÍAS TÚ?"} y={620} size={92} color="#FFE27A" />
      <CommentChip f={f} start={at("y1", 0.5)} text="💬 Con ___" y={900} />
      <Lids t={close} />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<S>> = { hook: Hook, salto: Salto, casa: Casa, zona: Zona, arbusto: Arbusto, final: Final, cierre: Cierre };
const ORDER = ["hook", "salto", "casa", "zona", "arbusto", "final", "cierre"];

const SFX: [number, string, number][] = [
  [0, "drone.wav", 0.4],
  [200, "drone.wav", 0.4],
  [at("h1", 0.45), "@plop.wav", 0.4],
  [at("h1", 0.75), "@beep.wav", 0.35],
  [at("h2", 0.4), "@bonk.wav", 0.35],
  [L("s1").from, "wind.wav", 0.6],
  [at("s1", 0.25), "@whoosh.wav", 0.6],
  [at("s2", 0.3), "@plop.wav", 0.5],
  [at("s2", 0.32), "clang.wav", 0.5],
  [at("s2", 0.72), "@plop.wav", 0.5],
  [L("z1").from, "warn.wav", 0.6],
  [at("z1", 0.4), "hum.wav", 0.6],
  [L("z2").from, "patter.wav", 0.7],
  [L("z2").from + 90, "patter.wav", 0.7],
  [at("z2", 0.35), "@bonk.wav", 0.4],
  [at("c1", 0.2), "@beep.wav", 0.3],
  [L("c2").from, "@whoosh.wav", 0.3],
  [L("f1").from, "hum.wav", 0.4],
  [at("f2", 0.3), "click.wav", 0.9],
  [at("f2", 0.3) + 18, "click.wav", 0.9],
  [at("f2", 0.55), "clang.wav", 1.0],
  [at("f2", 0.6), "crowd.wav", 0.6],
  [L("f3").from, "alarm.wav", 0.6],
  [L("f3").from + 100, "alarm.wav", 0.5],
  [at("y1", 0.5), "@plop.wav", 0.5],
];

export const BattleShort: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ShortShell
      f={f} S="s05" lines={LINES} scenes={SCENES} order={ORDER} sfx={SFX} shrinkAt={at("h1", 0.4)}
      musicVol={(fr) => (fr >= L("c2").from && fr < at("f2", 0.55) ? 0.06 : 0.14)}
      title={<>¿Y si despertaras en un <span style={{ color: "#FFD23F" }}>battle royale</span>?</>}
    />
  );
};

export const BattleComposition = () => <Composition id="ShortBattle" component={BattleShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={VW} height={VH} />;
