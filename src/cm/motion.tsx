// Herramientas comunes desde el Short 13: fuentes (Fontsource), curvas (GSAP) e iconos (Lucide).
import "@fontsource/luckiest-guy";
import "@fontsource/archivo-black";
import "@fontsource/lobster";
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { gsap } from "gsap";

export const DISPLAY = '"Luckiest Guy", "Arial Black", sans-serif';
export const BLOCK = '"Archivo Black", "Arial Black", sans-serif';
export const RETRO = '"Lobster", Georgia, serif';

/** Espera a que las fuentes estén cargadas antes de pintar el fotograma. */
export const useFonts = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(["Luckiest Guy", "Archivo Black", "Lobster"].map((n) => document.fonts.load(`60px "${n}"`))).then(() => continueRender(h));
  }, [h]);
};

/** Interpolación por fotograma con una curva de GSAP ("elastic.out(1,0.4)", "back.out(2)", "bounce.out"…). Nunca por tiempo real. */
export const gz = (f: number, a: number, b: number, v0: number, v1: number, e = "power2.out") => {
  const t = Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
  return v0 + (v1 - v0) * gsap.parseEase(e)(t);
};

/** Icono Lucide dentro de una chapa redonda con borde de tinta (para banners y chips HTML). */
export const Badge: React.FC<{ icon: React.ElementType; bg: string; size?: number }> = ({ icon: I, bg, size = 96 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: bg, border: "8px solid #12101A", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 0 rgba(0,0,0,0.4)", flexShrink: 0 }}>
    <I size={size * 0.58} color="#12101A" strokeWidth={2.75} />
  </div>
);
