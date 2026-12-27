import { AbsoluteFill, Composition, OffthreadVideo, Series, staticFile } from "remotion";

// Shorts verticales recortados del video 01 (público en YouTube: z4_FYg82Q3A).
// Los tiempos están en segundos del video final de 4:22.
const FPS = 30;
const SRC = staticFile("video-01-mentiras-centimetro.mp4");

type Seg = [number, number];
type ShortDef = { id: string; title: string; segs: Seg[] };

export const SHORTS: ShortDef[] = [
  { id: "Short01Regla", title: "¿Y si cada mentira\nte hiciera crecer 1 cm?", segs: [[0.3, 5.4], [16.4, 32.4]] },
  { id: "Short02Trampa", title: "Mentir para esconder\nque mientes… también cuenta", segs: [[81.8, 105.6]] },
  { id: "Short03MeQuieres", title: "Le preguntó «¿Me quieres?»\ny no creció ni un milímetro", segs: [[0.3, 5.4], [227.3, 250.4]] },
];

const f = (s: number) => Math.round(s * FPS);
const total = (segs: Seg[]) => segs.reduce((acc, [a, b]) => acc + f(b) - f(a), 0);

const Clip: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <AbsoluteFill>
    {/* Fondo: el mismo video ampliado y desenfocado */}
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo
        src={SRC}
        startFrom={f(a)}
        endAt={f(b)}
        muted
        style={{ height: "100%", width: "auto", position: "absolute", left: "50%", transform: "translateX(-50%) scale(1.15)", filter: "blur(28px) brightness(0.7)" }}
      />
    </AbsoluteFill>
    {/* Video principal centrado */}
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <OffthreadVideo src={SRC} startFrom={f(a)} endAt={f(b)} style={{ width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }} />
    </AbsoluteFill>
  </AbsoluteFill>
);

const ShortView: React.FC<{ title: string; segs: Seg[] }> = ({ title, segs }) => (
  <AbsoluteFill style={{ backgroundColor: "black", fontFamily: "Arial Black, Arial, sans-serif" }}>
    <Series>
      {segs.map(([a, b], i) => (
        <Series.Sequence key={i} durationInFrames={f(b) - f(a)}>
          <Clip a={a} b={b} />
        </Series.Sequence>
      ))}
    </Series>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
      <div style={{ color: "white", fontSize: 58, fontWeight: 900, textAlign: "center", lineHeight: 1.2, whiteSpace: "pre-line", padding: "0 50px", WebkitTextStroke: "3px black", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,0.8)" }}>
        {title}
      </div>
    </AbsoluteFill>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 330 }}>
      <div style={{ color: "white", fontSize: 44, fontWeight: 800, backgroundColor: "rgba(229,57,53,0.92)", padding: "14px 34px", borderRadius: 40 }}>
        Historia completa en el canal
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const ShortsCompositions: React.FC = () => (
  <>
    {SHORTS.map((s) => (
      <Composition
        key={s.id}
        id={s.id}
        component={ShortView}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={total(s.segs)}
        defaultProps={{ title: s.title, segs: s.segs }}
      />
    ))}
  </>
);
