// Flattens the Figma footer layers (sky + azure soft-light; rocks + orange overlay, cut by the rocks mask)
// into one sky and one rocks lossless WebP per size, at 2x. Lossless so that Astro's AVIF and WebP encoding is the only lossy step (#24).
// Usage: node scripts/footer-images.mjs <dir of Figma exports> src/assets/footer
// The input file names are the Figma asset hashes; update them if the footer images change in Figma.

import sharp from 'sharp';
const A = process.argv[2] + '/', OUT = process.argv[3] + '/';
const sky = A + 'c680e946958503eed5227be18ab9ed6d5cc76187.png';
const rocks = A + '9eb290bd7fc209c601c56576914e3b1992b45b71.png';
const maskD = A + 'c012ac90aab7da8a326c500e4ba1b6a4a92f394a.png';
const maskM = A + '9c4c029b2a0521d3b24dec47d18658a4d5c33987.png';
const solid = (w, h, r, g, b, a) => sharp({ create: { width: w, height: h, channels: 4, background: { r, g, b, alpha: a } } }).png().toBuffer();

async function skyLayer(size, left, top, w, h) {
  const base = await sharp(sky).resize(size, size).extract({ left, top, width: w, height: h }).ensureAlpha().png().toBuffer();
  return sharp(base).composite([{ input: await solid(w, h, 0x48, 0x9e, 0xff, 1), blend: 'soft-light' }]).flatten().webp({ lossless: true });
}
async function rocksLayer(rw, rh, cropTop, mask, maskShift, left, w, h) {
  const img = await sharp(rocks).resize(rw, rw).extract({ left: 0, top: cropTop, width: rw, height: rh }).ensureAlpha().png().toBuffer();
  const tinted = await sharp(img).composite([{ input: await solid(rw, rh, 252, 113, 4, 0.75), blend: 'overlay' }]).removeAlpha().png().toBuffer();
  const m = await sharp(mask).resize(rw, rh, { fit: 'fill' }).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let alpha = sharp(m.data, { raw: { width: rw, height: rh, channels: 1 } });
  if (maskShift) {
    const cut = await alpha.extract({ left: maskShift, top: 0, width: rw - maskShift, height: rh }).raw().toBuffer();
    alpha = sharp(await sharp(cut, { raw: { width: rw - maskShift, height: rh, channels: 1 } }).extend({ right: maskShift, background: '#000' }).raw().toBuffer(), { raw: { width: rw, height: rh, channels: 1 } });
  }
  const a = await alpha.png().toBuffer();
  return sharp(await sharp(tinted).joinChannel(a).png().toBuffer()).extract({ left, top: 0, width: w, height: h }).webp({ lossless: true });
}
// Desktop footer box 1700x816, exported at 2x.
await (await skyLayer(3400, 0, 790, 3400, 1632)).toFile(OUT + 'sky-desktop.webp');
await (await rocksLayer(3400, 1632, 790, maskD, 0, 0, 3400, 1632)).toFile(OUT + 'rocks-desktop.webp');
// Mobile footer box 364x640, exported at 2x.
await (await skyLayer(1930, 510, 250, 728, 1280)).toFile(OUT + 'sky-mobile.webp');
await (await rocksLayer(2667, 1280, 693, maskM, 0, 1653, 728, 1280)).toFile(OUT + 'rocks-mobile.webp');
console.log('done');
