# «Rojo, amarillo y azul» completa (97 s) con Tito, Lupe y Nino en el prado.
# blender -b -P video_k01.py -- stills 60,380,...   |   blender -b -P video_k01.py -- anim
import bpy, sys, os, math, json, random
DIR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, DIR)
from tilu.base import limpiar, vacio
from tilu import tito, lupe, nino, escena, anim, props

a = sys.argv[sys.argv.index("--") + 1:]
MODO = a[0]
BEAT = 30 * 60 / 108
FIN = 2915
F = lambda t: int(round(t * 30)) + 1
sc = limpiar()
sc.frame_start, sc.frame_end, sc.render.fps = 1, FIN, 30
escena.crear(sc); escena.luces(sc); escena.decorar(sc, FIN)
T, L, N = tito.crear(), lupe.crear(), nino.crear()
TW, LW = 2 * math.pi, 0.0   # orientación acumulada de Tito tras sus piruetas


# ---------------------------------------------------------------- utilidades
def caras(C, lista, blinks_cada=95, semilla=1):
    """Expresiones en orden y parpadeos que no pisan los cambios de expresión."""
    for f, n in lista:
        anim.expresion(C, f, n, dur=4 if n == "sorpresa" else 6)
    rnd, f = random.Random(semilla), 40
    while f < FIN - 8:
        if all(abs(f - g) > 10 for g, _ in lista):
            C["expr"] = [n for g, n in lista if g <= f][-1]
            anim.parpadeo(C, f)
        f += blinks_cada + rnd.randint(-25, 25)


def miradas(C, lista):
    for f, x, z in lista:
        anim.mirar(C, f, x, z)


def senalar(C, f0, f1):
    pb = C["rig"].pose.bones
    f, n = float(f0), 0
    while f < f1 - 4:
        uno, otro = ("L", "R") if n % 2 else ("R", "L")
        anim.ala(pb[f"ala.{uno}"], int(f), 2.5); anim.ala(pb[f"ala.{otro}"], int(f), 0.3)
        f += BEAT; n += 1
    anim.ala(pb["ala.L"], f1, 0); anim.ala(pb["ala.R"], f1, 0)


def pop(obj, f, p, s=1.0, f_fin=None, flota=True):
    env = vacio(obj.name + "_pop", p); obj.parent = env
    for fr, k in ((f - 1, 0.001), (f + 5, 1.2), (f + 9, 0.92), (f + 13, 1.04), (f + 17, 1.0)):
        env.scale = (s * k,) * 3; env.keyframe_insert("scale", frame=fr)
    if f_fin:
        for fr, k in ((f_fin - 6, 1.0), (f_fin - 3, 1.15), (f_fin, 0.001)):
            env.scale = (s * k,) * 3; env.keyframe_insert("scale", frame=fr)
    if flota:
        for fr in range(f, (f_fin or FIN) + 1, 15):
            env.location = (p[0], p[1], p[2] + 0.08 * math.sin(fr / 9)); env.keyframe_insert("location", frame=fr)
            env.rotation_euler.z = (fr - f) * 0.02; env.keyframe_insert("rotation_euler", index=2, frame=fr)
    return env


def bolas(f0, f1, sitios):
    """Las tres bolas de colores entran una a una y botan al pulso hasta f1."""
    for i, ((x, y), color) in enumerate(zip(sitios, ("#E8202E", "#FFC21A", "#2F7FF0"))):
        b = props.bola(f"Bola{f0}_{i}", color)
        fi = f0 + i * 24
        env = pop(b, fi, (x, y, 0.55), 1.0, f1, flota=False)
        f = fi + 18
        while f < f1 - 8:
            env.location = (x, y, 0.5); env.keyframe_insert("location", frame=int(f))
            b.scale = (1.15, 1.15, 0.8); b.keyframe_insert("scale", frame=int(f))
            env.location = (x, y, 1.25); env.keyframe_insert("location", frame=int(f + BEAT / 2))
            b.scale = (0.95, 0.95, 1.1); b.keyframe_insert("scale", frame=int(f + BEAT / 2))
            f += BEAT


# ---------------------------------------------------------------- Tito
anim.rebote(T, 1, 4, BEAT, amp=0.03, alas=0.1)
anim.salto(T, 12, alto=0.7)                                               # entra con un saltito
anim.saludo(T, 47, 100, "R")                                              # «¡Hola, amigos!»
anim.rebote(T, 50, 100, BEAT, amp=0.05, alas=None, cabeza=0.1)
anim.rebote(T, 102, 199, BEAT, amp=0.06, alas=0.25, cabeza=0.14)          # «soy Tito… colores»
anim.rebote(T, 201, 265, BEAT, amp=0.14, alas=0.9, cabeza=0.18)           # instrumental
anim.salto(T, 277, alto=0.55, giro=2 * math.pi)
anim.rebote(T, 314, 328, BEAT, amp=0.05, alas=0.2, giro=TW)
anim.rebote(T, 330, 590, BEAT, amp=0.04, alas=None, cabeza=0.08, giro=TW)   # rojo
pb = T["rig"].pose.bones
for f, lado, v in ((340, "L", 0), (395, "L", 1.5), (485, "L", 0), (340, "R", 0), (500, "R", 1.5), (585, "R", 0),
                   (605, "R", 0), (615, "R", 1.0), (700, "R", 1.0), (718, "R", 0)):
    anim.ala(pb[f"ala.{lado}"], f, v)
anim.rebote(T, 592, 720, BEAT, amp=0.03, alas=None, cabeza=0.1, inclin=0.12, giro=TW)   # ¿ves algo rojo?
anim.rebote(T, 722, 820, BEAT, amp=0.08, alas=None, giro=TW); senalar(T, 722, 820)      # ¡señala!
anim.salto(T, 836, alto=0.6, g0=TW)
anim.rebote(T, 875, 1124, BEAT, amp=0.12, alas=0.7, cabeza=0.16, giro=TW)               # estribillo 1
anim.rebote(T, 1126, 1262, BEAT, amp=0.04, alas=None, giro=TW)                          # amarillo
for f, v in ((1130, 0), (1205, 1.5), (1255, 0)):
    anim.ala(pb["ala.R"], f, v)
anim.rebote(T, 1263, 1330, BEAT, amp=0.04, alas=None, giro=TW)
anim.saludo(T, 1334, 1400, "L")                                                         # «¡Hola, Lupe!»
anim.rebote(T, 1334, 1410, BEAT, amp=0.05, alas=None, giro=TW)
anim.rebote(T, 1412, 1526, BEAT, amp=0.04, alas=None, cabeza=0.1, inclin=0.1, giro=TW)  # ¿ves algo amarillo?
anim.rebote(T, 1527, 1626, BEAT, amp=0.08, alas=None, giro=TW); senalar(T, 1527, 1626)
anim.salto(T, 1644, alto=0.6, g0=TW)
anim.rebote(T, 1684, 1930, BEAT, amp=0.12, alas=0.7, cabeza=0.16, giro=TW)              # estribillo 2
anim.rebote(T, 1932, 2215, BEAT, amp=0.05, alas=0.3, cabeza=0.1, giro=TW)               # azul
anim.rebote(T, 2216, 2332, BEAT, amp=0.04, alas=None, cabeza=0.1, inclin=0.1, giro=TW)  # ¿ves algo azul?
anim.rebote(T, 2334, 2426, BEAT, amp=0.08, alas=None, giro=TW); senalar(T, 2334, 2426)
anim.salto(T, 2445, alto=0.6, giro=2 * math.pi, g0=TW); TW2 = TW + 2 * math.pi
anim.rebote(T, 2484, 2734, BEAT, amp=0.13, alas=0.8, cabeza=0.18, giro=TW2)             # estribillo final
anim.saludo(T, 2743, 2830, "R")                                                         # «adiós, colores»
anim.rebote(T, 2736, 2914, BEAT, amp=0.04, alas=None, giro=TW2)
caras(T, [(1, "neutral"), (30, "feliz"), (136, "sorpresa"), (157, "feliz"), (205, "risa"), (300, "feliz"), (375, "sorpresa"),
          (395, "feliz"), (530, "sorpresa"), (560, "feliz"), (600, "pensando"), (722, "feliz"), (880, "risa"), (1130, "sorpresa"),
          (1150, "feliz"), (1270, "sorpresa"), (1290, "feliz"), (1415, "pensando"), (1527, "feliz"), (1680, "risa"),
          (1935, "sorpresa"), (1955, "feliz"), (2066, "sorpresa"), (2090, "risa"), (2220, "pensando"), (2333, "feliz"),
          (2485, "risa"), (2743, "feliz")], semilla=1)
miradas(T, [(367, 0.7, 0), (433, 1.0, 0), (490, -0.8, 0), (560, -0.5, 0.6), (595, 0, 0), (1135, -0.4, 0.6), (1200, -0.7, 0),
            (1240, 0, 0), (1270, 0.8, 0), (1411, 0, 0), (1940, 0, 0.7), (1990, 0, 0), (2066, -0.8, 0), (2220, 0, 0)])

# ---------------------------------------------------------------- Lupe (entra en «amarilla la jirafa»)
rig = L["rig"]
for f, p, g in ((1, (40, 8, 0), -math.pi / 2), (1255, (40, 8, 0), -math.pi / 2), (1256, (9, 1.6, 0), -math.pi / 2),
                (1322, (2.7, 0.6, 0), -math.pi / 2), (1334, (2.7, 0.6, 0), 0)):
    rig.location = p; rig.keyframe_insert("location", frame=f)
    rig.rotation_euler.z = g; rig.keyframe_insert("rotation_euler", index=2, frame=f)
anim.rebote(L, 1256, 1328, BEAT / 2, amp=0.1, alas=0.2, cabeza=0.1)   # llega dando saltitos
anim.saludo(L, 1334, 1400, "L")
anim.rebote(L, 1334, 1410, BEAT, amp=0.04, alas=None)
anim.rebote(L, 1412, 1526, BEAT, amp=0.04, alas=None, cabeza=0.1, inclin=0.1)
anim.rebote(L, 1527, 1626, BEAT, amp=0.07, alas=None); senalar(L, 1527, 1626)
anim.salto(L, 1644, alto=0.4)
anim.rebote(L, 1684, 1930, BEAT, amp=0.1, alas=0.6, cabeza=0.14)
anim.rebote(L, 1932, 2332, BEAT, amp=0.04, alas=0.25, cabeza=0.1)
anim.rebote(L, 2334, 2426, BEAT, amp=0.07, alas=None); senalar(L, 2334, 2426)
anim.salto(L, 2445, alto=0.4)
anim.rebote(L, 2484, 2734, BEAT, amp=0.11, alas=0.7, cabeza=0.16)
anim.saludo(L, 2743, 2830, "L")
anim.rebote(L, 2736, 2914, BEAT, amp=0.04, alas=None)
caras(L, [(1, "feliz"), (1415, "pensando"), (1527, "feliz"), (1680, "risa"), (1935, "sorpresa"), (1955, "feliz"),
          (2220, "pensando"), (2333, "feliz"), (2485, "risa"), (2743, "feliz")], semilla=2)
miradas(L, [(1334, -0.8, 0), (1411, 0, 0), (1940, 0, 0.7), (1990, 0, 0), (2066, -0.8, 0), (2220, 0, 0)])

# ---------------------------------------------------------------- Nino (salta del estanque en «azul es Nino»)
R = N["raiz"]
def nk(f, p, rx=0.0):
    R.location = p; R.keyframe_insert("location", frame=f)
    R.rotation_euler.x = rx; R.keyframe_insert("rotation_euler", index=0, frame=f)
nk(1, (-6.5, 4.5, -1.4)); nk(2060, (-6.5, 4.5, -1.4))
nk(2064, (-6.5, 4.5, -0.8)); nk(2078, (-6.0, 3.9, 2.0)); nk(2092, (-5.4, 3.4, -0.8))
nk(2140, (-5.4, 3.4, -0.8)); nk(2156, (-6.2, 4.0, 2.6), -math.pi); nk(2172, (-7.0, 4.6, -0.8), -2 * math.pi)
nk(2200, (-7.0, 4.6, -0.8), -2 * math.pi); nk(2214, (-4.5, 2.5, 3.0), -2 * math.pi); nk(2232, (-2.1, -0.9, 1.35), -2 * math.pi)
for i, f in enumerate(range(2250, FIN, 15)):  # flota junto a Tito y baila en el estribillo
    baile = 0.3 if 2484 <= f <= 2734 else 0.12
    nk(f, (-2.1 + 0.1 * math.sin(i * 0.7), -0.9, 1.35 + baile * (1 if i % 2 else -1)), -2 * math.pi)
nino.nadar(N, 2040, FIN)
caras(N, [(1, "feliz"), (2150, "risa"), (2220, "feliz"), (2485, "risa"), (2743, "feliz")], semilla=3)
miradas(N, [(2232, 0, 0)])

# ---------------------------------------------------------------- boca (Tito canta todo; Lupe y Nino al llegar)
boca = json.load(open(os.path.join(DIR, "boca_k01.json")))
anim.boca(T, boca, 1)
anim.boca(L, [v if 1411 <= i + 1 else 0 for i, v in enumerate(boca)], 1)
anim.boca(N, [v if 2216 <= i + 1 else 0 for i, v in enumerate(boca)], 1)

# ---------------------------------------------------------------- objetos de la canción
pop(props.fresa(), 373, (2.0, -0.6, 1.5), 1.0, 586)
pop(props.tomate(), 433, (3.2, 0.1, 1.3), 1.0, 586)
g = pop(props.globo(), 490, (-1.9, -0.5, 1.6), 1.0, flota=False)
for f, p in ((529, (-1.9, -0.5, 1.6)), (570, (-2.2, 0.5, 4.5)), (616, (-3.0, 3.0, 12.0))):
    g.location = p; g.keyframe_insert("location", frame=f)
s_raiz, rayos = props.sol()
pop(s_raiz, 1126, (-7, 30, 11), 2.4, flota=False)
rayos.keyframe_insert("rotation_euler", index=1, frame=1); rayos.rotation_euler.y = 6; rayos.keyframe_insert("rotation_euler", index=1, frame=FIN)
pop(props.limon(), 1198, (-2.0, -0.6, 1.5), 1.0, 1261)
bolas(880, 1123, [(-2.2, -0.6), (2.2, -0.6), (3.6, 0.6)])
bolas(1680, 1925, [(-3.6, 0.6), (-2.2, -0.7), (4.4, -0.2)])
bolas(2486, 2731, [(-3.8, 0.8), (1.3, 1.8), (4.6, 0.2)])

# ---------------------------------------------------------------- cámara
cd = bpy.data.cameras.new("cam"); cd.lens = 40; cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.4
cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); sc.camera = cam
mira = vacio("mira"); cd.dof.focus_object = mira
c = cam.constraints.new("TRACK_TO"); c.target = mira; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
def ck(f, p, m):
    cam.location = p; cam.keyframe_insert("location", frame=f)
    mira.location = m; mira.keyframe_insert("location", frame=f)
def plano(f0, f1, p0, t0, p1=None, t1=None):
    ck(f0, p0, t0); ck(f1, p1 or p0, t1 or t0)
def orbita(f0, f1, cx, r, a0, a1, z, tz):
    for f in list(range(f0, f1, 10)) + [f1]:
        an = math.radians(a0 + (a1 - a0) * (f - f0) / (f1 - f0))
        ck(f, (cx + r * math.sin(an), -r * math.cos(an), z), (cx, 0, tz))
plano(1, 46, (7, -18, 7.5), (0, 0, 1.3), (1.8, -9.2, 2.4), (0, 0, 1.6))                   # grúa de entrada
plano(47, 100, (1.4, -8.6, 2.3), (0, 0, 1.6), (1.0, -7.6, 2.3), (0, 0, 1.7))
plano(101, 200, (0.6, -5.6, 2.4), (0, 0, 1.95), (0.3, -4.9, 2.35))                         # primer plano
orbita(201, 329, 0, 9.5, -25, 40, 2.3, 1.75)
plano(330, 489, (2.0, -8.5, 2.2), (0.9, 0, 1.5), (2.4, -9.6, 2.2), (1.5, 0, 1.45))         # fresa y tomate
for f, p, m in ((490, (-0.4, -9.5, 2.0), (-1.0, 0, 1.8)), (529, (-0.6, -9.8, 1.9), (-1.6, -0.4, 1.9)),
                (570, (-0.6, -10.4, 1.6), (-1.9, 0.3, 3.6)), (590, (-0.5, -10.8, 1.4), (-2.3, 1.2, 5.4))):   # el globito se va
    ck(f, p, m)
plano(591, 721, (0, -5.2, 2.2), (0, 0, 2.0), (0, -4.4, 2.15), (0, 0, 2.0))                 # ¿ves algo rojo?
plano(722, 822, (0.4, -7.2, 1.3), (0, 0, 1.7), (0.2, -6.6, 1.3), (0, 0, 1.7))
plano(823, 874, (2.5, -8, 2.0), (0, 0, 1.6), (1.5, -8.5, 2.4), (0, 0, 1.6))
plano(875, 1125, (0, -11.5, 3.2), (0.4, 0, 1.3), (3, -10.8, 2.8), (0.8, 0, 1.3))           # estribillo
plano(1126, 1190, (2, -9, 1.0), (-2, 10, 6), (2.2, -9.6, 0.9), (-2.3, 10, 6.2))            # el sol
plano(1191, 1262, (-1.4, -8, 2.2), (-1, 0, 1.5), (-1.0, -7.4, 2.1), (-1, 0, 1.5))          # el limón
plano(1263, 1333, (2.0, -12.5, 2.6), (2.2, 0, 1.8), (1.6, -11.5, 2.6), (1.6, 0, 1.9))      # llega Lupe
plano(1334, 1411, (1.3, -9.8, 2.7), (1.3, 0, 2.0), (1.3, -9.2, 2.7), (1.3, 0, 2.0))
plano(1412, 1526, (1.3, -8.6, 2.7), (1.3, 0, 2.1), (1.3, -7.8, 2.6), (1.3, 0, 2.2))
plano(1527, 1628, (1.3, -10, 1.4), (1.3, 0, 2.0), (1.3, -9.2, 1.4), (1.3, 0, 2.0))
plano(1629, 1677, (3.5, -9.5, 2.3), (1.3, 0, 1.8), (3.0, -10, 2.4), (1.3, 0, 1.8))
orbita(1678, 1931, 1.3, 11.5, 30, -30, 2.6, 1.7)                                           # estribillo 2
plano(1932, 2006, (0.5, -9.5, 1.1), (0.8, 0, 2.0), (0.5, -10.5, 1.0), (0.6, 10, 9.0))      # azul es el cielo
plano(2007, 2215, (-2.6, -2.6, 1.9), (-6.3, 4.2, 0.6), (-3.4, -1.6, 1.7), (-6.2, 4.0, 0.9))  # el mar y Nino
plano(2216, 2333, (0.2, -10.5, 2.6), (0.3, 0, 1.7), (0.2, -9.6, 2.5), (0.3, 0, 1.7))       # ¿ves algo azul?
plano(2334, 2427, (0.3, -9.0, 1.2), (0.3, 0, 2.0), (0.3, -8.4, 1.2), (0.3, 0, 2.0))
plano(2428, 2481, (3, -9.5, 2.6), (0.3, 0, 1.7), (-2, -9.5, 2.4), (0.3, 0, 1.7))
orbita(2482, 2734, 0.3, 12, -35, 35, 2.8, 1.7)                                             # estribillo final
plano(2735, 2833, (0.3, -8.8, 2.4), (0.3, 0, 1.8), (0.3, -8.2, 2.4), (0.3, 0, 1.8))        # adiós
plano(2834, FIN, (0.3, -8.2, 2.4), (0.3, 0, 1.8), (0.3, -22, 9.5), (0.3, 0, 1.2))
anim.suavizar_todo()

# ---------------------------------------------------------------- render
r = sc.render; r.engine = "BLENDER_EEVEE"
r.resolution_x, r.resolution_y = 1920, 1080
sc.eevee.taa_render_samples = int(os.environ.get("TILU_SAMPLES", 24)); sc.eevee.use_raytracing = os.environ.get("TILU_RT", "0") == "1"
r.use_motion_blur = False  # con 4 GB de VRAM el desenfoque de movimiento hace caer la GPU
sc.view_settings.view_transform = "Standard"
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(DIR, "video_k01.blend"))
if MODO == "stills":
    r.resolution_percentage = int(os.environ.get("TILU_PCT", 50))
    for f in [int(x) for x in a[1].split(",")]:
        sc.frame_set(f); r.filepath = os.path.join(DIR, "rev", f"v_{f:04d}.png"); bpy.ops.render.render(write_still=True)
else:
    r.filepath = os.path.join(DIR, "video_frames", "f_")
    r.use_overwrite, r.use_placeholder = False, True   # reanudable si se corta
    bpy.ops.render.render(animation=True)
