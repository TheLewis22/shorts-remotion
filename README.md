# Shorts animados con Remotion

Los primeros videos del canal, animados en código con [Remotion](https://www.remotion.dev/) (React): 23 Shorts verticales, 7 videos horizontales con sus miniaturas, y las primeras pruebas de los personajes de Tilunino.

| Carpeta | Qué hay |
|---|---|
| `src/s01` a `s23` | Un Short por carpeta: la animación y `timeline.ts`, con los tiempos de la voz. `s13t` y `s14t` son versiones para TikTok |
| `src/v02` a `v08` | Videos horizontales. El primero está suelto en `src/` |
| `src/shorts`, `src/cm` | Personajes, cámara y mundo 3D que comparten los Shorts |
| `scripts/shorts` | Voz, efectos, mezcla y revisión final |
| `scripts/sNN` | Guion (`lines.json`) y efectos de cada Short |
| `tiktok` | Parte los videos largos en trozos para TikTok |
| `recortar-shorts` | Corta Shorts verticales de un video horizontal |
| `blender` | Primer intento de los personajes de Tilunino en Blender |

## Empezar

```bash
npm install
npx remotion studio      # ver y editar los videos
```

## Hacer un Short

```bash
python scripts/shorts/tts.py s23        # voz y src/s23/timeline.ts (tts_cb.py usa una voz local con GPU)
python scripts/s23/real_sfx.py          # efectos y cues.json
python scripts/shorts/mix.py s23        # voz, musica y efectos a -14 LUFS
npx remotion render ShortAbejas ../short-23.mp4
python scripts/shorts/finalize.py ../short-23.mp4 s23   # volumen, hoja de imagenes y revision del texto con Whisper
```

En Python hacen falta `edge-tts pedalboard numpy pyloudnorm soundfile pillow faster-whisper`. Los scripts están pensados para Windows.

## Qué no está aquí

La carpeta `public/` (voces, música, efectos de Freesound e imágenes). Sin ella los videos se abren pero sin sonido, y a algunas portadas les falta el fondo. Los efectos van en `public/audio/sfx-real/` con el nombre que usa cada `real_sfx.py`.

Remotion tiene [su propia licencia](https://www.remotion.dev/docs/license): es gratis para personas y equipos pequeños.
