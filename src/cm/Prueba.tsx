// Prueba animada del estilo Cartoon Modern (6 s): Tomás entra caminando, Michi se pone en modo caza, mamá aparece en una viñeta.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { ease, pop } from "../v03/kit";
import { Cat, CM, Defs, Grain, Kitchen, MAMA, Person, st, Star } from "./kitCM";

const Prueba: React.FC = () => {
  const f = useCurrentFrame();
  const walking = f < 130;
  const x = ease(f, 0, 130, -150, 520, (t) => t);
  const tE = f < 170 ? "neutral" : f < 230 ? "shock" : f < 270 ? "sad" : "happy";
  const tP = f < 130 ? "idle" : f < 170 ? "think" : f < 230 ? "armsUp" : f < 270 ? "point" : "wave";
  const cE = f < 150 ? "neutral" : f < 300 ? "hunt" : "shock";
  const z = ease(f, 0, 360, 1, 1.08);
  const mama = pop(f, 230, 10);
  return (
    <AbsoluteFill style={{ background: CM.CREAM }}>
      <svg width={1920} height={1080} style={{ transformOrigin: "900px 700px", transform: `scale(${z})` }}>
        <Defs />
        <Kitchen f={f} />
        <Person x={x} g={930} s={0.95} f={f} e={tE} pose={tP} walk={walking ? 1 : 0} lx={f < 130 ? 0 : 1} shake={f > 170 && f < 195 ? 8 : 0} />
        <Cat x={1230} g={960} s={1.05} f={f} e={cE} lx={-1 + Math.min(1, f / 130) * 0} crouch={ease(f, 150, 190, 0, 1) - ease(f, 300, 310, 0, 1)} />
        {f > 172 && f < 230 ? (
          <g>{[0, 1, 2].map((i) => <path key={i} d={`M${x - 70 + i * 70} ${150 - (i === 1 ? 20 : 0)} l${(i - 1) * 25} -45`} stroke={CM.INK} strokeWidth={9} strokeLinecap="round" />)}</g>
        ) : null}
        {f > 300 ? <Star x={1230} y={360} r={80 * pop(f, 300, 8)} c={CM.CORAL} w={8} /> : null}
        <Grain />
      </svg>
      {/* viñeta de mamá */}
      {mama > 0 ? (
        <div style={{ position: "absolute", left: 1500, top: 40, width: 360, height: 360, transform: `scale(${mama}) rotate(4deg)`, transformOrigin: "50% 100%" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: CM.MUST, border: `10px solid ${CM.INK}`, overflow: "hidden" }}>
            <svg width={340} height={340} viewBox="0 0 340 340"><g transform="translate(150,830) scale(0.95)"><Person x={0} g={0} f={f} l={MAMA} e={f < 300 ? "shock" : "happy"} pose="hold" talk={f > 240 && f < 300} flip /></g></svg>
          </div>
          <div style={{ position: "absolute", left: -260, top: 20, padding: "12px 24px", background: CM.CREAM, border: `6px solid ${CM.INK}`, borderRadius: 30, fontFamily: "Georgia", fontStyle: "italic", fontWeight: 700, fontSize: 44, color: CM.INK, transform: `scale(${pop(f, 245, 10)})` }}>¿Tomás?</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 50, top: 900, fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 700, fontSize: 64, color: CM.CREAM, WebkitTextStroke: `10px ${CM.INK}`, paintOrder: "stroke fill", transform: `rotate(-6deg) scale(${pop(st(f), 20, 9)})`, transformOrigin: "0 100%", lineHeight: 1 }}>
        ¿Qué pasaría<br />si midieras 1 cm?
      </div>
    </AbsoluteFill>
  );
};

export const CMPruebaComposition = () => <Composition id="CMPrueba" component={Prueba} durationInFrames={360} fps={60} width={1920} height={1080} />;
