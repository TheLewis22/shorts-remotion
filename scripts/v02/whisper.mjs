// Instala whisper.cpp y transcribe las dos partes con tiempos por palabra.
import path from "node:path";
import fs from "node:fs";
import { installWhisperCpp, downloadWhisperModel, transcribe } from "@remotion/install-whisper-cpp";

const dir = path.resolve("whisper.cpp");
const version = "1.7.4";
await installWhisperCpp({ to: dir, version });
await downloadWhisperModel({ model: "small", folder: dir });
for (const p of ["parte1", "parte2"]) {
  const wav16 = path.resolve(`scripts/v02/raw/${p}-16k.wav`);
  const out = await transcribe({
    inputPath: wav16,
    whisperPath: dir,
    whisperCppVersion: version,
    model: "small",
    language: "es",
    tokenLevelTimestamps: true,
  });
  fs.writeFileSync(`scripts/v02/raw/${p}.json`, JSON.stringify(out, null, 1));
  console.log(p, "ok");
}
