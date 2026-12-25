// Records Zeebo's lines and saves when each displayed word starts.
//   npm run voice            record the lines that are missing
//   npm run voice -- all     record everything again
//   npm run voice -- hero    record one line again
// To use a human recording instead, replace public/voice/<lang>/<id>.mp3 and edit src/data/timings.json.
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import fs from 'node:fs';

const VOICES = {
  en: { name: 'en-US-AndrewNeural', rate: '+4%', pitch: '+22Hz' },
  ar: { name: 'ar-EG-ShakirNeural', rate: '+2%', pitch: '+22Hz' },
};
const lines = JSON.parse(fs.readFileSync('src/data/lines.json', 'utf8'));
const file = 'src/data/timings.json';
const timings = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { en: {}, ar: {} };
const only = process.argv[2];
const plain = (s) => s.normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '');

async function record(lang, id) {
  const text = lines[id][lang], v = VOICES[lang];
  const tts = new MsEdgeTTS();
  await tts.setMetadata(v.name, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
  const { audioStream, metadataStream } = tts.toStream(text, { rate: v.rate, pitch: v.pitch });
  const audio = [], marks = [];
  metadataStream?.on('data', (d) => {
    for (const m of JSON.parse(d.toString()).Metadata ?? [])
      if (m.Type === 'WordBoundary') marks.push({ t: m.Data.text.Text, a: m.Data.Offset / 1e7, b: (m.Data.Offset + m.Data.Duration) / 1e7 });
  });
  await new Promise((ok, no) => { audioStream.on('data', (c) => audio.push(c)); audioStream.on('end', ok); audioStream.on('error', no); });
  tts.close?.();
  fs.mkdirSync(`public/voice/${lang}`, { recursive: true });
  fs.writeFileSync(`public/voice/${lang}/${id}.mp3`, Buffer.concat(audio));

  // Match each displayed word to the spoken pieces it is made of.
  const words = text.split(/\s+/), starts = [];
  let i = 0;
  for (const w of words) {
    const need = plain(w).length;
    starts.push(+(marks[Math.min(i, marks.length - 1)]?.a ?? 0).toFixed(2));
    let got = 0;
    while (i < marks.length && got < need) got += plain(marks[i++].t).length;
  }
  timings[lang][id] = { end: +(marks.at(-1)?.b ?? 0).toFixed(2), w: starts };
  if (i !== marks.length || !marks.length) console.log('check timing', lang, id, i, marks.length);
}

const jobs = Object.keys(VOICES).flatMap((l) => Object.keys(lines).filter((id) => only === 'all' || (only ? id === only : !timings[l][id])).map((id) => [l, id]));
// The free speech service drops connections under load: two at a time, three tries each.
const worker = async () => {
  for (let j; (j = jobs.shift()); ) {
    for (let n = 1; ; n++) {
      try { await record(...j); break; } catch (e) {
        if (n === 3) { console.log('failed', j.join('/'), e.message); break; }
        await new Promise((r) => setTimeout(r, 1200 * n));
      }
    }
  }
};
await Promise.all([worker(), worker()]);
fs.writeFileSync(file, JSON.stringify(timings));
console.log('recorded', Object.values(timings).map((t) => Object.keys(t).length).join(' + '));
process.exit(0);
