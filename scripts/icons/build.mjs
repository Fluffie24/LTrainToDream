import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(SCRIPT_DIR, '..', '..');
const SOURCE = path.join(WORKSPACE, 'Pics', 'faviconi.png');
const FFMPEG_PATH = process.env.FFMPEG_PATH || 'ffmpeg';

if (!fs.existsSync(SOURCE)) {
  throw new Error(`Missing source favicon image: ${SOURCE}`);
}

function runFfmpeg(args) {
  const res = spawnSync(FFMPEG_PATH, args, { encoding: 'utf8', timeout: 20000 });
  if (res.status !== 0) {
    throw new Error(`ffmpeg failed: ${res.stderr || res.stdout}`);
  }
}

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') {
    throw new Error(`Invalid PNG: ${filePath}`);
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function packIco(pngEntries, outPath) {
  const count = pngEntries.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const dirEntries = [];
  const dataChunks = [];

  for (const entry of pngEntries) {
    const data = fs.readFileSync(entry.file);
    const dir = Buffer.alloc(dirEntrySize);
    dir.writeUInt8(entry.size >= 256 ? 0 : entry.size, 0);
    dir.writeUInt8(entry.size >= 256 ? 0 : entry.size, 1);
    dir.writeUInt8(0, 2);
    dir.writeUInt8(0, 3);
    dir.writeUInt16LE(1, 4);
    dir.writeUInt16LE(32, 6);
    dir.writeUInt32LE(data.length, 8);
    dir.writeUInt32LE(offset, 12);

    dirEntries.push(dir);
    dataChunks.push(data);
    offset += data.length;
  }

  fs.writeFileSync(outPath, Buffer.concat([header, ...dirEntries, ...dataChunks]));
}

const pngSizes = [16, 32, 48, 192];
const generated = [];

for (const size of pngSizes) {
  const outFile = path.join(WORKSPACE, 'Pics', `favicon-${size}.png`);
  runFfmpeg([
    '-y',
    '-i',
    SOURCE,
    '-vf',
    `scale=${size}:${size}:flags=lanczos`,
    '-frames:v',
    '1',
    outFile,
  ]);
  const dim = readPngDimensions(outFile);
  const kb = (fs.statSync(outFile).size / 1024).toFixed(1);
  console.log(`[icon] ${path.relative(WORKSPACE, outFile)} | ${dim.width}x${dim.height} | ${kb} KB`);
  generated.push({ size, file: outFile });
}

const appleOut = path.join(WORKSPACE, 'Pics', 'apple-touch-icon.png');
runFfmpeg([
  '-y',
  '-f',
  'lavfi',
  '-i',
  'color=c=0xfff7f9:s=180x180',
  '-i',
  SOURCE,
  '-filter_complex',
  '[1:v]scale=164:164:flags=lanczos[fg];[0:v][fg]overlay=(W-w)/2:(H-h)/2:shortest=1',
  '-frames:v',
  '1',
  appleOut,
]);
const appleDim = readPngDimensions(appleOut);
const appleKb = (fs.statSync(appleOut).size / 1024).toFixed(1);
console.log(`[icon] ${path.relative(WORKSPACE, appleOut)} | ${appleDim.width}x${appleDim.height} | ${appleKb} KB`);

const icoOut = path.join(WORKSPACE, 'favicon.ico');
packIco(
  generated.filter((item) => [16, 32, 48].includes(item.size)),
  icoOut
);
const icoKb = (fs.statSync(icoOut).size / 1024).toFixed(1);
console.log(`[icon] ${path.relative(WORKSPACE, icoOut)} | ICO(16,32,48) | ${icoKb} KB`);

const version = new Date().toISOString().replace(/\D/g, '').slice(0, 12);
for (const rel of ['index.html', 'report.html', 'site.webmanifest']) {
  const filePath = path.join(WORKSPACE, rel);
  const raw = fs.readFileSync(filePath, 'utf8');
  const updated = raw.replace(
    /(\/(?:favicon\.ico|site\.webmanifest|Pics\/(?:favicon-\d+|apple-touch-icon)\.png))\?v=[A-Za-z0-9_-]+/g,
    `$1?v=${version}`
  );
  if (updated !== raw) {
    fs.writeFileSync(filePath, updated, 'utf8');
    console.log(`[icon] Bumped version to v=${version} in ${rel}`);
  }
}
