// Escenas del video, una por bloque del guion. Cada una recibe el frame global `f`.
import React from "react";
import {
  Ant, at, Bubble, Building, Bus, C, Car, Char, Counter, Dog, FONT, GROUND, H, House,
  Ladder, lerp, Plane, pop, Room, Ruler, Sky, Stars, Tag, W, BigText, fade,
} from "./parts";

type S = { f: number };
const from = (id: string) => at(id);
/** ¿Estamos en el tramo de la línea a (incluida) hasta la línea b (excluida)? */
const seg = (f: number, a: string, b?: string) => f < (b ? from(b) : Infinity) && (a === "" || f >= from(a));

const Lintel: React.FC<{ x: number; w: number; top: number }> = ({ x, w, top }) => (
  <div style={{ position: "absolute", left: x - 10, top: top - 12, width: w + 20, height: 26, background: "#6B4428", border: `6px solid ${C.ink}` }} />
);
const OpenDoor: React.FC<{ x: number; h: number }> = ({ x, h }) => (
  <div style={{ position: "absolute", left: x, top: GROUND - h, width: h * 0.45, height: h, background: "#3A2A20", border: `10px solid ${C.ink}`, borderBottom: "none" }} />
);
const Label: React.FC<{ f: number; start: number; x: number; y: number; text: string; color?: string }> = ({ f, start, x, y, text, color = C.ink }) =>
  f < start ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${pop(f, start)})`, background: color, color: "#fff", fontFamily: FONT, fontSize: 40, padding: "6px 20px", borderRadius: 14, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
const grow = (f: number, start: number) => (f < start ? 1 : 1 + 0.07 * Math.max(0, 1 - (f - start) / 8));

// ======================= GANCHO =======================
export const Hook: React.FC<S> = ({ f }) => {
  if (seg(f, "", "h2")) {
    const p = at("h1", 0.78);
    return (
      <Sky>
        <Building x={80} w={260} h={420} />
        <Building x={1580} w={260} h={520} color="#9DB3C6" />
        <Char x={960} h={430} expr={f >= p ? "panic" : "smug"} transform={`scaleY(${grow(f, p)})`} />
        <Bubble f={f} start={at("h1", 0.15)} x={1040} y={GROUND - 470} text="¡Ya voy! 📱" tail="left" />
        <Counter f={f} steps={[[0, 1.7], [p, 1.71]]} />
      </Sky>
    );
  }
  if (seg(f, "h2", "h3")) {
    const b = at("h2", 0.45);
    const tilt = f >= b ? Math.max(0, 8 - (f - b) * 0.3) : 0;
    return (
      <Room>
        <OpenDoor x={800} h={660} />
        <Char x={948} h={690} expr={f >= b ? "panic" : "neutral"} transform={`rotate(${-tilt}deg)`} />
        <Lintel x={800} w={297} top={GROUND - 660} />
        <Stars f={f} start={b} x={948} y={GROUND - 720} />
        <Counter f={f} steps={[[0, 2.1]]} />
      </Room>
    );
  }
  if (seg(f, "h3", "h4")) {
    const z = lerp(f, from("h3"), from("h3") + 40, 2.4, 1);
    return (
      <Sky color="#FFB88A" ground="#5E7A66">
        <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: `960px ${GROUND}px` }}>
          {[60, 220, 400, 1280, 1450, 1640].map((x, i) => (
            <Building key={x} x={x} w={140} h={[160, 240, 200, 260, 180, 230][i]} color="#7E8FA8" />
          ))}
          <Char x={960} h={840} dark />
        </div>
        <Counter f={f} steps={[[0, 56.4]]} />
      </Sky>
    );
  }
  const s = 1 + 0.06 * Math.sin((f - from("h4")) / 5);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT, fontSize: 460, color: "#fff", transform: `scale(${s * pop(f, from("h4"))})` }}>?</div>
    </div>
  );
};

// ======================= LA REGLA =======================
export const Rule: React.FC<S> = ({ f }) => {
  if (seg(f, "", "g5")) {
    const t2 = at("g2", 0.8), t3 = at("g3", 0.8), t4 = at("g4", 0.85);
    const lvl = f >= t4 ? 0.72 : f >= t3 ? 0.6 : f >= t2 ? 0.5 : 0.4;
    const last = f >= t4 ? t4 : f >= t3 ? t3 : f >= t2 ? t2 : -99;
    return (
      <Room wall="#FFF4D6">
        <BigText f={f} start={at("g1", 0.1)} text="1 MENTIRA = 1 CM" y={200} x={800} size={100} />
        <Ruler x={180} top={330} bottom={GROUND - 20} level={lvl} />
        <Char x={1300} h={500} expr={f >= t4 ? "panic" : f >= from("g2") ? "smug" : "neutral"} transform={`scaleY(${grow(f, last)})`} />
        <Bubble f={f} start={from("g2")} end={from("g3")} x={1300} y={GROUND - 530} text="«Me encantó tu regalo»" />
        <Bubble f={f} start={from("g3")} end={from("g4")} x={1300} y={GROUND - 530} text="«Ya casi llego»" />
        <Bubble f={f} start={from("g4")} x={1300} y={GROUND - 530} text="«Sí leí los términos»" />
        <Counter f={f} steps={[[0, 1.7], [t2, 1.71], [t3, 1.72], [t4, 1.73]]} />
      </Room>
    );
  }
  const items = ["DÍA 1", "SEMANA 3", "AÑO 1", "AÑO 10"];
  const lineW = lerp(f, from("g5"), at("g5", 0.6), 0, 1500);
  return (
    <Room wall="#FFF4D6">
      <div style={{ position: "absolute", left: 210, top: 520, width: lineW, height: 14, background: C.ink, borderRadius: 7 }} />
      {items.map((t, i) => {
        const st = at("g5", 0.1 + i * 0.18);
        return (
          <div key={t} style={{ position: "absolute", left: 210 + i * 480, top: 527, transform: `translate(-50%,-50%) scale(${pop(f, st)})`, textAlign: "center" }}>
            <div style={{ width: 60, height: 60, borderRadius: 30, background: C.shirt, border: `8px solid ${C.ink}`, margin: "0 auto" }} />
            <div style={{ fontFamily: FONT, fontSize: 54, marginTop: 20, color: C.ink, whiteSpace: "nowrap" }}>{t}</div>
          </div>
        );
      })}
    </Room>
  );
};

// ======================= DÍA 1 =======================
export const Day1: React.FC<S> = ({ f }) => {
  let body: React.ReactNode;
  if (seg(f, "", "d2")) {
    const p = at("d1", 0.88);
    body = (
      <Room>
        <div style={{ position: "absolute", left: 120, top: 520, width: 420, height: 380, background: "#E8E8E8", border: `6px solid ${C.ink}` }} />
        <Char x={760} h={400} hairStyle="long" shirt="#8E6CCF" pants="#444" expr="neutral" />
        <Char x={1300} h={430} expr="smug" transform={`scaleY(${grow(f, p)})`} />
        <Bubble f={f} start={at("d1", 0.25)} x={760} y={GROUND - 430} text="¿Ya desayunaste?" />
        <Bubble f={f} start={at("d1", 0.62)} x={1300} y={GROUND - 460} text="Sí." />
        <Counter f={f} steps={[[0, 1.73], [p, 1.74]]} />
      </Room>
    );
  } else if (seg(f, "d2", "d3")) {
    const p = at("d2", 0.8);
    const dx = (f - from("d2")) * 6;
    body = (
      <Sky>
        <div style={{ position: "absolute", left: 0, right: 0, top: GROUND - 10, height: 30, background: "#555" }} />
        <Car x={-100 + dx} color="#E74C3C" />
        <Car x={220 + dx} color="#3498DB" />
        <Char x={1300} h={430} expr="smug" transform={`scaleY(${grow(f, p)})`} />
        <Bubble f={f} start={at("d2", 0.2)} x={1300} y={GROUND - 460} text="Había mucho tráfico" />
        <Counter f={f} steps={[[0, 1.74], [p, 1.75]]} />
      </Sky>
    );
  } else if (seg(f, "d3", "d4")) {
    const p = at("d3", 0.85);
    body = (
      <Sky color="#D7F5E3">
        <Char x={640} h={410} hairStyle="spiky" hair="#FF3EA5" shirt="#2ECC71" expr="happy" />
        <Char x={1300} h={440} expr="smug" transform={`scaleY(${grow(f, p)})`} />
        <Bubble f={f} start={at("d3", 0.15)} end={at("d3", 0.45)} x={640} y={GROUND - 450} text="¿Qué tal mi corte?" />
        <Bubble f={f} start={at("d3", 0.5)} x={1300} y={GROUND - 470} text="¡Te queda increíble!" />
        <Counter f={f} steps={[[0, 1.75], [p, 1.76]]} />
      </Sky>
    );
  } else if (seg(f, "d4", "d5")) {
    body = (
      <Sky>
        <div style={{ opacity: 0.35 }}>
          <Char x={800} h={430} dark />
        </div>
        <Char x={1120} h={438} expr="neutral" />
        <Label f={f} start={at("d4", 0.1)} x={800} y={GROUND - 520} text="ANTES" color="#777" />
        <Label f={f} start={at("d4", 0.1)} x={1120} y={GROUND - 520} text="AHORA" />
        <BigText f={f} start={at("d4", 0.35)} text="+3 cm" y={240} size={100} />
        <Counter f={f} steps={[[0, 1.76]]} />
      </Sky>
    );
  } else {
    body = (
      <Room wall="#FFE0DC">
        <BigText f={f} start={at("d5", 0.4)} text="¿CUÁNTO MIENTES?" y={480} size={140} bg="#E0392B" color="#fff" />
      </Room>
    );
  }
  return (
    <>
      {body}
      <Tag text="DÍA 1" />
    </>
  );
};

// ======================= SEMANA 3: LA PUERTA =======================
export const DoorScene: React.FC<S> = ({ f }) => {
  let body: React.ReactNode;
  if (seg(f, "", "p2")) {
    body = (
      <Room wall="#E6F4FF">
        <BigText f={f} start={at("p1", 0.15)} text="1,70 m" y={240} x={560} size={110} bg="#fff" />
        <BigText f={f} start={at("p1", 0.5)} text="+ 0,35 m" y={240} x={1340} size={110} bg="#fff" />
        <BigText f={f} start={at("p1", 0.8)} text="= 2,05 m 🚪" y={560} size={140} />
      </Room>
    );
  } else if (seg(f, "p2", "p3")) {
    const a = from("p2"), b = at("p2", 0.9);
    const day = Math.max(1, Math.min(21, Math.round(lerp(f, a, b, 1, 21))));
    const steps: [number, number][] = [];
    for (let d = 1; d <= 21; d++) steps.push([Math.round(a + ((b - a) * (d - 1)) / 20), 1.7 + (0.35 * d) / 21]);
    body = (
      <Room wall="#E6F4FF">
        <div style={{ position: "absolute", left: 660, top: 220, width: 600, height: 560, background: "#fff", border: `10px solid ${C.ink}`, borderRadius: 30, textAlign: "center", fontFamily: FONT }}>
          <div style={{ background: "#E0392B", color: "#fff", fontSize: 70, padding: 16, borderRadius: "18px 18px 0 0" }}>DÍA</div>
          <div style={{ fontSize: 300, color: C.ink, lineHeight: 1.3 }}>{day}</div>
        </div>
        <Counter f={f} steps={steps} />
      </Room>
    );
  } else if (seg(f, "p3", "p4")) {
    const b = at("p3", 0.3), capAt = at("p3", 0.72);
    const x = lerp(f, from("p3"), b, 300, 1247);
    const tilt = f >= b ? Math.max(0, 10 - (f - b) * 0.35) : 0;
    body = (
      <Room>
        <OpenDoor x={1100} h={656} />
        <Char x={x} h={672} expr={f >= b ? "panic" : "neutral"} cap={f >= capAt} transform={`rotate(${-tilt}deg)`} />
        <Lintel x={1100} w={295} top={GROUND - 656} />
        <Stars f={f} start={b} x={x} y={GROUND - 700} />
        <Counter f={f} steps={[[0, 2.08]]} />
      </Room>
    );
  } else {
    const p = at("p5", 0.85);
    const inP5 = f >= from("p5");
    const big = f >= p;
    body = (
      <Room>
        <div style={{ position: "absolute", left: 300, top: 700, width: 640, height: 40, background: "#8A5A35", border: `5px solid ${C.ink}` }} />
        <Char x={420} h={400} hairStyle="long" shirt="#8E6CCF" pants="#444" expr={big ? "panic" : "worried"} />
        <Char x={760} h={430} hairStyle="bald" shirt="#3498DB" expr={big ? "panic" : "worried"} />
        <Char x={1400} h={big ? 860 : 690} expr={big ? "panic" : "worried"} cap transform={`scaleY(${grow(f, p)})`} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, background: "#D9C3A5", borderBottom: `8px solid ${C.ink}` }} />
        {big ? <div style={{ position: "absolute", left: 1300, top: 110, fontSize: 90, fontFamily: FONT, color: C.ink }}>⚡💥⚡</div> : null}
        <Bubble f={f} start={at("p4", 0.55)} x={420} y={GROUND - 440} text="¿Has crecido?" tail="left" />
        {inP5 ? <Bubble f={f} start={at("p5", 0.6)} x={1240} y={400} text="No." tail="right" /> : null}
        <Counter f={f} steps={[[0, 2.1], [p, 2.11]]} />
      </Room>
    );
  }
  if (seg(f, "p6")) {
    body = (
      <Room wall="#FFE0DC">
        <BigText f={f} start={at("p6", 0.3)} text={"MENTIR SOBRE MENTIR\n= +1 CM"} y={470} size={120} bg="#E0392B" color="#fff" />
      </Room>
    );
  }
  return (
    <>
      {body}
      <Tag text="SEMANA 3" />
    </>
  );
};

// ======================= AÑO 1 =======================
export const Year: React.FC<S> = ({ f }) => {
  let body: React.ReactNode;
  if (seg(f, "", "y2")) {
    const z = lerp(f, from("y1") - 10, from("y1") + 35, 2.3, 1);
    body = (
      <Sky>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: `1250px ${GROUND}px` }}>
          <House x={240} h={600} />
          <Char x={1000} h={170} hairStyle="long" shirt="#2ECC71" expr="panic" />
          <Char x={1300} h={720} expr="worried" />
        </div>
        <Counter f={f} steps={[[0, 7.2]]} />
      </Sky>
    );
  } else if (seg(f, "y2", "y3")) {
    const half = at("y2", 0.5);
    if (f < half) {
      body = (
        <Sky color="#CFD8E3" ground="#8A8F98">
          <div style={{ position: "absolute", left: 120, top: 200, width: 120, height: 120, background: "#2E6FD8", color: "#fff", fontFamily: FONT, fontSize: 96, textAlign: "center", borderRadius: 16 }}>P</div>
          <Car x={150} color="#E67E22" />
          <Char x={1650} ground={GROUND - 150} h={760} expr="happy" transform="rotate(-90deg)" />
          <div style={{ position: "absolute", left: 1200, top: 380, fontFamily: FONT, fontSize: 90, color: C.ink, opacity: 0.5 + 0.5 * Math.sin(f / 6) }}>Zzz</div>
        </Sky>
      );
    } else {
      const bx = lerp(f, half, from("y3"), 1500, -700);
      const bob = Math.abs(Math.sin(f / 5)) * 14;
      body = (
        <Sky>
          <Char x={620} ground={GROUND - bob} h={720} expr="worried" />
          <Bus x={bx} />
          <Bubble f={f} start={half + 8} x={bx + 260} y={GROUND - 260} text="¡No cabe!" size={44} />
        </Sky>
      );
    }
  } else if (seg(f, "y3", "y4")) {
    const sq = f >= at("y3", 0.78) ? pop(f, at("y3", 0.78), 9) : 0;
    const w = lerp(f, at("y3", 0.45), at("y3", 0.7), 90, 820);
    body = (
      <Sky color="#F3EBD9" ground="#B9A27A" groundY={780}>
        <Dog x={180} w={300} ground={780} />
        <Ant x={720} w={w} squash={sq * 0.75} ground={780} />
        <BigText f={f} start={at("y3", 0.2)} text="PESO ↑↑↑   HUESOS ↑" y={170} size={80} bg="#fff" />
      </Sky>
    );
  } else {
    const flick = (Math.floor(f / 3) % 7 === 0 ? 0.55 : 1) * fade(f, at("y4", 0.05));
    body = (
      <div style={{ position: "absolute", inset: 0, background: "#1B1035" }}>
        <div style={{ opacity: flick }}>
          <BigText f={f} start={at("y4", 0.3)} text={"ESTO ES ABSURDO\nTU CUERPO AGUANTA"} y={380} size={100} bg="#1B1035" color="#FF5FE0" rotate={0} />
        </div>
        <BigText f={f} start={at("y4", 0.8)} text="TU VIDA SOCIAL... NO 💔" y={720} size={70} bg="#fff" rotate={2} />
      </div>
    );
  }
  return (
    <>
      {body}
      <Tag text="AÑO 1" />
    </>
  );
};

// ======================= TODOS SABEN =======================
export const Secrets: React.FC<S> = ({ f }) => {
  let body: React.ReactNode;
  if (seg(f, "", "s2")) {
    body = (
      <Sky>
        <Ruler x={1640} top={GROUND - 720} bottom={GROUND} level={1} />
        <Char x={1400} h={720} expr="worried" />
        <BigText f={f} start={at("s1", 0.55)} text={"TU ALTURA =\nTUS MENTIRAS"} y={330} x={640} size={100} />
      </Sky>
    );
  } else if (seg(f, "s2", "s3")) {
    const ppl = [
      { x: 330, t: "TU JEFE", st: 0.35, p: { hairStyle: "bald" as const, shirt: "#34495E", tie: true } },
      { x: 640, t: "TU EX", st: 0.55, p: { hairStyle: "long" as const, shirt: "#E74C3C", hair: "#B5651D" } },
      { x: 950, t: "TU ABUELA", st: 0.75, p: { hairStyle: "bun" as const, shirt: "#9B59B6", hair: "#C9C9C9" } },
    ];
    body = (
      <Sky>
        <Char x={1500} h={720} expr="panic" />
        {ppl.map((p) =>
          f >= at("s2", p.st) ? (
            <React.Fragment key={p.t}>
              <Char x={p.x} h={300} expr="smug" {...p.p} armUp />
              <Label f={f} start={at("s2", p.st)} x={p.x} y={GROUND - 500} text={p.t} />
              <Bubble f={f} start={at("s2", p.st) + 6} x={p.x} y={GROUND - 330} text="🧮 = 500+" size={40} />
            </React.Fragment>
          ) : null,
        )}
      </Sky>
    );
  } else if (seg(f, "s3", "s4")) {
    const half = at("s3", 0.5);
    if (f < half) {
      body = (
        <Room wall="#FFD6E0">
          <div style={{ position: "absolute", left: 360, top: 690, width: 560, height: 30, background: "#fff", border: `5px solid ${C.ink}` }} />
          <Char x={520} h={380} hairStyle="long" shirt="#E84393" hair="#2C1A12" expr="smug" armUp />
          <div style={{ position: "absolute", left: 572, top: 0, width: 22, height: lerp(f, from("s3"), from("s3") + 30, 0, GROUND - 400), background: C.yellow, border: `4px solid ${C.ink}` }} />
          <Char x={1350} h={1500} expr="panic" />
          <Bubble f={f} start={at("s3", 0.08)} x={560} y={GROUND - 420} text="Primero, te mido." size={46} tail="left" />
        </Room>
      );
    } else {
      const p = at("s3", 0.85);
      body = (
        <Room wall="#1F5E3A">
          <div style={{ position: "absolute", left: 200, top: 680, width: 900, height: 60, background: "#2E8B57", border: `6px solid ${C.ink}`, borderRadius: 30 }} />
          <Char x={380} h={360} hairStyle="bald" shirt="#F1C40F" expr={f >= p ? "smug" : "neutral"} />
          <Char x={800} h={360} hairStyle="spiky" shirt="#1ABC9C" expr={f >= p ? "smug" : "neutral"} />
          <Char x={1450} h={f >= p ? 820 : 760} expr={f >= p ? "panic" : "smug"} transform={`scaleY(${grow(f, p)})`} />
          <Bubble f={f} start={at("s3", 0.55)} x={1340} y={GROUND - 790} text="Voy con todo." size={48} tail="right" />
          <BigText f={f} start={p + 6} text="¡BLUF!" y={330} x={600} size={110} bg="#E0392B" color="#fff" />
        </Room>
      );
    }
  } else {
    body = (
      <Room wall="#FFF4D6">
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontSize: 200, transform: `scale(${pop(f, at("s4", 0.1))})` }}>🔓</div>
        <BigText f={f} start={at("s4", 0.3)} text={"LO QUE PIERDES #1:\nTUS SECRETOS"} y={620} size={100} bg="#fff" />
      </Room>
    );
  }
  return (
    <>
      {body}
      <Tag text="AÑO 1" />
    </>
  );
};

// ======================= AÑO 10 =======================
const Skyline: React.FC<{ night?: boolean }> = ({ night }) => (
  <>
    {[
      [40, 180, 560], [240, 160, 420], [420, 200, 630], [640, 150, 380], [810, 190, 520], [1020, 170, 300],
    ].map(([x, w, h]) => (
      <Building key={x} x={x} w={w} h={h} color="#7E8FA8" night={night} />
    ))}
  </>
);

export const Tall: React.FC<S> = ({ f }) => {
  let body: React.ReactNode;
  if (seg(f, "", "t4")) {
    const z = lerp(f, from("t1") - 10, from("t1") + 40, 2.6, 1);
    const a = from("t1"), b = at("t1", 0.5);
    const steps: [number, number][] = [[0, 7.2]];
    for (let i = 1; i <= 10; i++) steps.push([Math.round(a + ((b - a) * i) / 10), 7.2 + (49.2 * i) / 10]);
    const planeX = lerp(f, at("t2", 0.35), at("t2", 0.95), 2000, -400);
    body = (
      <Sky color="#FFCFAE" ground="#5E7A66">
        <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: `1450px ${GROUND}px` }}>
          <Skyline />
          <Char x={1450} h={800} expr={seg(f, "t3") ? "neutral" : seg(f, "t2") ? "worried" : "panic"} />
        </div>
        <BigText f={f} start={at("t1", 0.55)} text={"MÁS ALTO QUE\n15 PISOS"} y={330} x={560} size={80} bg="#fff" />
        {seg(f, "t2", "t3") ? (
          <>
            <Plane x={planeX} y={130} />
            <Bubble f={f} start={at("t2", 0.55)} x={planeX + 130} y={130} text="¡Con permiso!" size={40} />
          </>
        ) : null}
        {seg(f, "t3") ? <BigText f={f} start={at("t3", 0.65)} text={"YA NO HAY\nDÓNDE CRECER"} y={620} x={560} size={80} /> : null}
        <Counter f={f} steps={steps} />
      </Sky>
    );
  } else {
    const shake = Math.sin(f * 2.2) * 6;
    body = (
      <div style={{ position: "absolute", inset: 0, background: "#20243F" }}>
        <div style={{ position: "absolute", left: "50%", top: 420, transform: `translate(-50%,-50%) rotate(${shake}deg) scale(${pop(f, at("t4", 0.45))})`, width: 330, height: 560, background: "#111", border: "14px solid #555", borderRadius: 50, textAlign: "center", fontFamily: FONT, color: "#fff" }}>
          <div style={{ fontSize: 140, marginTop: 110 }}>📞</div>
          <div style={{ fontSize: 50, marginTop: 30 }}>GOBIERNO</div>
          <div style={{ fontSize: 30, marginTop: 10, color: "#7CFC9A" }}>llamada entrante...</div>
        </div>
      </div>
    );
  }
  return (
    <>
      {body}
      <Tag text="AÑO 10" dark={!seg(f, "", "t4")} />
    </>
  );
};

// ======================= DETECTOR DE MENTIRAS =======================
export const LieDetector: React.FC<S> = ({ f }) => {
  let body: React.ReactNode;
  if (seg(f, "", "l2")) {
    body = (
      <Room wall="#E9E2FF">
        <BigText f={f} start={at("l1", 0.45)} text={"DETECTOR DE\nMENTIRAS HUMANO"} y={420} size={120} />
      </Room>
    );
  } else if (seg(f, "l2", "l3")) {
    const ok = at("l2", 0.35), bad = at("l2", 0.75);
    body = (
      <Sky color="#DCEBF5">
        <svg style={{ position: "absolute", left: 150, top: GROUND - 560 }} width={760} height={560} viewBox="0 0 760 560">
          <polygon points="0,140 380,0 760,140" fill="#ECECEC" stroke={C.ink} strokeWidth={6} />
          <rect x={20} y={140} width={720} height={40} fill="#DDD" stroke={C.ink} strokeWidth={5} />
          {[60, 200, 340, 480, 620].map((x) => (
            <rect key={x} x={x} y={180} width={70} height={340} fill="#F7F7F7" stroke={C.ink} strokeWidth={4} />
          ))}
          <rect x={0} y={520} width={760} height={40} fill="#DDD" stroke={C.ink} strokeWidth={5} />
          <text x={380} y={110} textAnchor="middle" fontFamily="Arial Black" fontSize={44}>TRIBUNAL</text>
        </svg>
        <Char x={1450} h={1500} expr={f >= bad ? "panic" : "neutral"} transform={`scaleY(${grow(f, bad)})`} />
        <Bubble f={f} start={at("l2", 0.12)} x={530} y={GROUND - 555} text="«Soy inocente»" size={48} />
        {f >= ok && f < bad ? <BigText f={f} start={ok} text="✓ VERDAD" y={130} x={560} size={80} bg="#2ECC71" color="#fff" /> : null}
        {f >= bad ? <BigText f={f} start={bad} text="✗ MENTIRA" y={130} x={560} size={80} bg="#E0392B" color="#fff" /> : null}
        <Counter f={f} steps={[[0, 56.4], [bad, 56.41]]} />
      </Sky>
    );
  } else {
    body = (
      <Room wall="#FFF4D6">
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontSize: 200, transform: `scale(${pop(f, at("l3", 0.1))})` }}>🔒</div>
        <BigText f={f} start={at("l3", 0.3)} text={"LO QUE PIERDES #2:\nTU LIBERTAD"} y={620} size={100} bg="#fff" />
      </Room>
    );
  }
  return body;
};

// ======================= FINAL =======================
export const Final: React.FC<S> = ({ f }) => {
  if (seg(f, "", "f2")) {
    const items = ["🚪 La puerta", "🏙️ La ciudad", "🤫 Tus secretos", "🕊️ Tu libertad"];
    return (
      <div style={{ position: "absolute", inset: 0, background: C.night }}>
        {items.map((t, i) => {
          const st = at("f1", 0.22 + i * 0.19);
          if (f < st) return null;
          const cross = lerp(f, st + 6, st + 16, 0, 100);
          return (
            <div key={t} style={{ position: "absolute", left: 560, top: 170 + i * 170, fontFamily: FONT, fontSize: 90, color: "#fff", transform: `scale(${pop(f, st)})`, transformOrigin: "0 50%" }}>
              {t}
              <div style={{ position: "absolute", left: -10, top: "52%", height: 12, width: `${cross}%`, background: "#E0392B", borderRadius: 6 }} />
            </div>
          );
        })}
      </div>
    );
  }
  if (seg(f, "f2", "f3")) {
    return (
      <div style={{ position: "absolute", inset: 0, background: C.night, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT, fontSize: 110, color: C.yellow, opacity: fade(f, at("f2", 0.1), 15) }}>Pero ganas algo...</div>
      </div>
    );
  }
  if (seg(f, "f3", "f5")) {
    const climbY = lerp(f, from("f3"), at("f3", 0.7), GROUND, 330);
    const said = f >= at("f4", 0.15);
    return (
      <div style={{ position: "absolute", inset: 0, background: C.night, overflow: "hidden" }}>
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: (i * 397) % W, top: (i * 131) % 520, width: 6, height: 6, borderRadius: 3, background: "#fff", opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i)) }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: GROUND, bottom: 0, background: "#1D2B24" }} />
        <Skyline night />
        <Char x={1450} h={800} expr={said ? "love" : "neutral"} />
        <Ladder x={1180} top={300} bottom={GROUND} />
        <Char x={1210} ground={climbY} h={110} hairStyle="long" shirt="#F78FB3" expr="happy" />
        <Bubble f={f} start={at("f3", 0.78)} end={from("f4")} x={1150} y={climbY - 120} text="¿Me quieres?" size={50} tail="right" />
        <Bubble f={f} start={at("f4", 0.15)} x={1330} y={260} text="Sí." size={64} tail="right" />
      </div>
    );
  }
  if (seg(f, "f5", "f6")) {
    return (
      <div style={{ position: "absolute", inset: 0, background: C.night }}>
        <Counter f={f} steps={[[0, 56.4]]} big />
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: FONT, fontSize: 90, color: "#7CFC9A", opacity: fade(f, at("f5", 0.5), 12) }}>+0,00 cm</div>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, background: C.night, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT, fontSize: 84, color: "#fff", textAlign: "center", lineHeight: 1.25, opacity: fade(f, at("f6", 0.05), 20) }}>
        La única persona del mundo
        <br />
        <span style={{ color: C.yellow }}>imposible de dudar.</span>
      </div>
    </div>
  );
};

// ======================= CIERRE =======================
export const Close: React.FC<S> = ({ f }) => (
  <Room wall={C.yellow}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 90, textAlign: "center", fontFamily: FONT, fontSize: 56, color: C.ink, letterSpacing: 4 }}>HISTORIAS ABSURDAS</div>
    <BigText f={f} start={at("c1", 0.05)} text="¿CUÁNTO MEDIRÍAS TÚ?" y={380} size={120} bg="#fff" />
    <BigText f={f} start={at("c1", 0.45)} text="Escribe tu altura en los comentarios 👇" y={640} size={64} bg={C.shirt} color="#fff" rotate={1} />
  </Room>
);

export const SCENES: Record<string, React.FC<S>> = {
  hook: Hook,
  rule: Rule,
  day1: Day1,
  door: DoorScene,
  year: Year,
  secrets: Secrets,
  tall: Tall,
  lie: LieDetector,
  final: Final,
  close: Close,
};

/** Efectos de sonido: [frame, archivo] */
export const SFX: [number, string][] = [
  [at("h1", 0.78), "plop.wav"],
  [at("h2", 0.45), "bonk.wav"],
  [at("g2", 0.8), "tick.wav"],
  [at("g3", 0.8), "tick.wav"],
  [at("g4", 0.85), "plop.wav"],
  [at("d1", 0.88), "plop.wav"],
  [at("d2", 0.8), "plop.wav"],
  [at("d3", 0.85), "plop.wav"],
  [at("p3", 0.3), "bonk.wav"],
  [at("p5", 0.85), "plop.wav"],
  [at("p5", 0.85) + 4, "bonk.wav"],
  [at("y3", 0.78), "bonk.wav"],
  [at("s3", 0.85), "plop.wav"],
  [at("l2", 0.75), "plop.wav"],
];

export { H };
