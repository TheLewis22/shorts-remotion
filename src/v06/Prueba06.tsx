import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BIKE, Bricks, CAR, CART, CLOUD, COIN, CRT, FLOPPY, HAND, HEART, Hero, HUD, PAL_CLOUD, PAL_COIN, PAL_FLOPPY, PAL_HEART, PAL_PROJ, PAL_TU, PAL_VEH, PBubble, PCity, Pigeon, PROJ, PSky, PText, Sprite } from "./kit06";

export const Prueba06: React.FC = () => {
  const f = useCurrentFrame() + 40;
  return (
    <AbsoluteFill>
      <PSky colors={["#5C94FC", "#6FA4FC", "#86B6FC", "#A2C8FC", "#C0DCFC"]} />
      <Sprite rows={CLOUD} pal={PAL_CLOUD} px={8} x={300} y={260} />
      <PCity y={820} color="#4A5FA8" win="#FFE27A" seed={2} />
      <PCity y={820} color="#33447E" win="#FFD23F" seed={5} scale={0.7} />
      <Bricks y={820} />
      {(["idle", "walk", "jump", "hurt", "up", "sad"] as const).map((p, i) => <Hero key={p} x={160 + i * 150} y={820} pose={p} f={f + i * 7} />)}
      <Hero x={1060} y={820} f={f} who="vecino" />
      <Hero x={1200} y={820} f={f} who="jefe" px={10} />
      <Hero x={1340} y={820} f={f} who="mama" />
      <Pigeon x={1500} y={820} f={f} />
      <Pigeon x={1650} y={820} f={f + 8} evil flip />
      <Sprite rows={HEART} pal={PAL_HEART} px={10} x={1800} y={700} />
      <Sprite rows={COIN} pal={PAL_COIN} px={8} x={1800} y={600} />
      <Sprite rows={FLOPPY} pal={PAL_FLOPPY} px={8} x={1700} y={600} />
      <Sprite rows={HAND} pal={PAL_TU} px={14} x={250} y={620} />
      {Object.values(PROJ).map((r, i) => <Sprite key={i} rows={r} pal={PAL_PROJ} px={8} x={600 + i * 120} y={600} />)}
      <Sprite rows={CAR} pal={PAL_VEH("#E04848")} px={8} x={1100} y={1000} />
      <Sprite rows={BIKE} pal={PAL_VEH("#000")} px={8} x={1400} y={1000} />
      <Sprite rows={CART} pal={PAL_VEH("#000")} px={8} x={1650} y={1000} />
      <PText text="¿CONTINUAR? 10 GAME OVER ¡HOLA!" x={960} y={420} px={10} align="center" color="#FFD23F" />
      <PBubble text="¡BUENOS DIAS!" x={1060} y={640} f={f} start={0} />
      <HUD f={f} lives={3} coins={7} level="1-1" time="7:00" />
      <CRT f={f} />
    </AbsoluteFill>
  );
};
