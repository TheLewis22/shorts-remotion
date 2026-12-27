import { AbsoluteFill, Composition, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";

// Videos largos cortados en partes verticales para TikTok (cada archivo < 10 MB).
// Los cortes caen en silencios entre frases, cerca de un cambio de capítulo.
const FPS = 30;

type Video = { key: string; file: string; title: string; cuts: number[] };

const VIDEOS: Video[] = [
  { key: "Mentiras", file: "tiktok/video-01.mp4", title: "¿Qué pasaría si mentir\nte hiciera crecer 1 cm?", cuts: [0, 105.5, 196.0, 261.5] },
  { key: "Gravedad", file: "tiktok/video-02.mp4", title: "¿Qué pasaría si la gravedad\nfallara 5 segundos cada hora?", cuts: [0, 89.1, 188.1] },
  { key: "Abrazos", file: "tiktok/video-03.mp4", title: "¿Qué pasaría si pagaras\ncon abrazos?", cuts: [0, 91.0, 171.0] },
  { key: "Dibujos", file: "tiktok/video-04.mp4", title: "¿Qué pasaría si tus dibujos\nfueran reales por 7 días?", cuts: [0, 90.2, 156.2] },
];

const f = (s: number) => Math.round(s * FPS);

type Props = { file: string; title: string; a: number; b: number; part: number; total: number };

const Part: React.FC<Props> = ({ file, title, a, b, part, total }) => {
  const frame = useCurrentFrame();
  const len = f(b) - f(a);
  const src = staticFile(file);
  const last = part === total;
  const ending = frame > len - 4 * FPS;
  const pill = ending ? (last ? "FIN · más historias en el perfil" : `Sigue en la PARTE ${part + 1} 👉`) : `PARTE ${part}/${total}`;
  return (
    <AbsoluteFill style={{ backgroundColor: "black", fontFamily: "Arial Black, Arial, sans-serif" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <OffthreadVideo
          src={src}
          startFrom={f(a)}
          endAt={f(b)}
          muted
          style={{ height: "100%", width: "auto", position: "absolute", left: "50%", transform: "translateX(-50%) scale(1.15)", filter: "blur(28px) brightness(0.6)" }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <OffthreadVideo src={src} startFrom={f(a)} endAt={f(b)} style={{ width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <div style={{ color: "white", fontSize: 58, fontWeight: 900, textAlign: "center", lineHeight: 1.2, whiteSpace: "pre-line", padding: "0 50px", WebkitTextStroke: "3px black", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,0.8)" }}>
          {title}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 330 }}>
        <div style={{ color: "white", fontSize: ending ? 50 : 56, fontWeight: 900, backgroundColor: ending && !last ? "rgba(229,57,53,0.95)" : "rgba(20,20,20,0.85)", border: "4px solid white", padding: "14px 40px", borderRadius: 50 }}>
          {pill}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const TIKTOK_PARTS = VIDEOS.flatMap((v) =>
  v.cuts.slice(0, -1).map((a, i) => ({
    id: `TikTok${v.key}P${i + 1}`,
    props: { file: v.file, title: v.title, a, b: v.cuts[i + 1], part: i + 1, total: v.cuts.length - 1 },
  })),
);

export const TikTokPartsCompositions: React.FC = () => (
  <>
    {TIKTOK_PARTS.map(({ id, props }) => (
      <Composition key={id} id={id} component={Part} durationInFrames={f(props.b) - f(props.a)} fps={FPS} width={1080} height={1920} defaultProps={props} />
    ))}
  </>
);
