import { EmusComposition } from "./s03/Emus";
import { FuerzaComposition } from "./s04/Fuerza";
import { BattleComposition } from "./s05/BattleRoyale";
import { NpcComposition } from "./s06/Npc";
import { BaileComposition } from "./s07/Baile";
import { GuardarComposition } from "./s08/Guardar";
import { TerrorComposition } from "./s09/Terror";
import { OficinaComposition } from "./s10/Oficina";
import { SuenoComposition } from "./s11/Sueno";
import { AguaComposition } from "./s12/Agua";
import { ChicleComposition, PortadaChicleComposition } from "./s13/Chicle";
import { AvatarComposition } from "./avatar/Avatar";
import { BannerComposition } from "./avatar/Banner";
import { RayoComposition, PortadaRayoComposition } from "./s14/Rayo";
import { RayoTTComposition } from "./s14t/Rayo";
import { ArenaComposition, PortadaArenaComposition } from "./s15/Arena";
import { OsoComposition, PortadaOsoComposition } from "./s16/Bosque";
import { HieloComposition, PortadaHieloComposition } from "./s17/Hielo";
import { MarComposition, PortadaMarComposition } from "./s18/Mar";
import { MedusaComposition, PortadaMedusaComposition } from "./s19/Medusa";
import { CocheComposition, PortadaCocheComposition } from "./s20/Coche";
import { AvalanchaComposition, PortadaAvalanchaComposition } from "./s21/Avalancha";
import { ResacaComposition, PortadaResacaComposition } from "./s22/Resaca";
import { AbejasComposition, PortadaAbejasComposition } from "./s23/Abejas";
import { ChicleTTComposition } from "./s13t/Chicle";
import { TinyComposition } from "./v08/Tiny";
import { MiniaturaTiny } from "./v08/Miniatura";
import { CMPruebaComposition } from "./cm/Prueba";
import { TiluninoCompositions } from "./tilunino/Pandilla";
import { EstiloComposition } from "./tilunino/Estilo";
import { Estilo3DComposition, ObjetosComposition } from "./tilunino/Estilo3D";
import { EstilosStills } from "./estilos/Estilos";
import { FutbolistaComposition } from "./s02/Futbolista";
import { ZombisComposition } from "./s01/Zombis";
import { Still } from "remotion";
import { MyComposition } from "./Composition";
import { Thumbnail } from "./Thumbnail";
import { GravedadComposition } from "./v02/Gravedad";
import { MiniaturaGravedad } from "./v02/Miniatura";
import { Prueba } from "./v03/Prueba";
import { AbrazosComposition } from "./v03/Abrazos";
import { MiniaturaAbrazos } from "./v03/Miniatura";
import { Composition } from "remotion";
import { DibujosComposition } from "./v04/Dibujos";
import { MiniaturaDibujos } from "./v04/Miniatura";
import { ShortsCompositions } from "./Shorts";
import { TikTokPartsCompositions } from "./TikTokParts";
import { Prueba05 } from "./v05/Prueba05";
import { GatoComposition } from "./v05/Gato";
import { MiniaturaGato } from "./v05/Miniatura";
import { Prueba06 } from "./v06/Prueba06";
import { JuegoComposition } from "./v06/Juego";
import { MiniaturaJuego } from "./v06/Miniatura";
import { VozComposition } from "./v07/Voz";
import { MiniaturaVoz } from "./v07/Miniatura";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Still id="Miniatura" component={Thumbnail} width={1920} height={1080} />
      <GravedadComposition />
      <AbrazosComposition />
      <Still id="MiniaturaAbrazos" component={MiniaturaAbrazos} width={1920} height={1080} />
      <Composition id="PruebaV03" component={Prueba} durationInFrames={240} fps={60} width={1920} height={1080} />
      <Still id="MiniaturaGravedad" component={MiniaturaGravedad} width={1920} height={1080} />
      <DibujosComposition />
      <Still id="MiniaturaDibujos" component={MiniaturaDibujos} width={1920} height={1080} />
      <Still id="MiniaturaGato" component={MiniaturaGato} width={1920} height={1080} />
      <Still id="PruebaV06" component={Prueba06} width={1920} height={1080} />
      <Still id="MiniaturaJuego" component={MiniaturaJuego} width={1920} height={1080} />
      <Still id="MiniaturaVoz" component={MiniaturaVoz} width={1920} height={1080} />
      <ShortsCompositions />
      <TikTokPartsCompositions />
      <GatoComposition />
      <JuegoComposition />
      <VozComposition />
      <ZombisComposition />
      <FutbolistaComposition />
      <EmusComposition />
      <FuerzaComposition />
      <BattleComposition />
      <NpcComposition />
      <BaileComposition />
      <GuardarComposition />
      <TerrorComposition />
      <OficinaComposition />
      <SuenoComposition />
      <AguaComposition />
      <ChicleComposition />
      <PortadaChicleComposition />
      <AvatarComposition />
      <BannerComposition />
      <RayoComposition />
      <PortadaRayoComposition />
      <RayoTTComposition />
      <ArenaComposition />
      <PortadaArenaComposition />
      <OsoComposition />
      <PortadaOsoComposition />
      <HieloComposition />
      <PortadaHieloComposition />
      <MarComposition />
      <PortadaMarComposition />
      <MedusaComposition />
      <PortadaMedusaComposition />
      <CocheComposition />
      <PortadaCocheComposition />
      <AvalanchaComposition />
      <PortadaAvalanchaComposition />
      <ResacaComposition />
      <PortadaResacaComposition />
      <AbejasComposition />
      <PortadaAbejasComposition />
      <ChicleTTComposition />
      <TinyComposition />
      <EstilosStills />
      <CMPruebaComposition />
      <TiluninoCompositions />
      <EstiloComposition />
      <Estilo3DComposition />
      <ObjetosComposition />
      <Still id="MiniaturaTiny" component={MiniaturaTiny} width={1920} height={1080} />
      <Composition id="PruebaV05" component={Prueba05} durationInFrames={600} fps={60} width={1920} height={1080} />
    </>
  );
};
