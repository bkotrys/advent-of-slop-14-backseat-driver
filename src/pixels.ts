import { english, tr } from './language';
// Pixel primitives. Integer scan lines keep outlines crisp at every zoom.
export function surface(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w);
  canvas.height = Math.round(h);
  return new Pixels(canvas);
}
export const ink = '#151937';
export class Pixels {
  ctx: CanvasRenderingContext2D;
  constructor(public canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    this.ctx.fillStyle = c;
    this.ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(x + w) - Math.round(x),
      Math.round(y + h) - Math.round(y),
    );
  }
  oval(x: number, y: number, w: number, h: number, c: string) {
    for (let i = -Math.floor(h); i <= h; i++) {
      const d = Math.round(Math.sqrt(1 - (i * i) / (h + 0.35) ** 2) * w);
      this.rect(x - d, y + i, d * 2 + 1, 1, c);
    }
  }
  line(x: number, y: number, x2: number, y2: number, c: string, r = 1) {
    const n = Math.ceil(Math.max(1, Math.abs(x2 - x), Math.abs(y2 - y)));
    for (let i = 0; i <= n; i++) this.rect(x + ((x2 - x) * i) / n, y + ((y2 - y) * i) / n, r, r, c);
  }
  stamp(sprite: Pixels, x: number, y: number, w = sprite.canvas.width) {
    this.ctx.drawImage(
      sprite.canvas,
      Math.round(x),
      Math.round(y),
      Math.round(w),
      Math.round((w * sprite.canvas.height) / sprite.canvas.width),
    );
  }
  text(label: string, x: number, y: number, px: number, color: string) {
    this.ctx.font = px + 'px "Jersey 10", monospace';
    this.ctx.fillStyle = color;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(label, x, y);
  }
}
export function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// Two-colour lettering drawn on a 9-row grid with a stepped italic and an extruded edge.
const letters: Record<string, number[]> = {
  R: [126, 127, 99, 99, 126, 124, 110, 103, 99],
  I: [127, 127, 28, 28, 28, 28, 28, 127, 127],
  V: [99, 99, 99, 99, 99, 119, 62, 28, 8],
  G: [62, 127, 99, 96, 111, 103, 99, 127, 62],
  S: [63, 127, 96, 126, 63, 3, 3, 127, 126],
  C: [62, 127, 99, 96, 96, 96, 99, 127, 62],
  H: [99, 99, 99, 127, 127, 99, 99, 99, 99],
  O: [62, 127, 99, 99, 99, 99, 99, 127, 62],
  L: [96, 96, 96, 96, 96, 96, 96, 127, 127],
  N: [99, 115, 115, 123, 123, 111, 103, 103, 99],
  A: [62, 127, 99, 99, 127, 127, 99, 99, 99],
  U: [99, 99, 99, 99, 99, 99, 99, 127, 62],
  K: [99, 103, 110, 124, 120, 124, 110, 103, 99],
  J: [63, 63, 6, 6, 6, 6, 102, 126, 60],
  Z: [127, 127, 7, 14, 28, 56, 112, 127, 127],
  D: [124, 126, 103, 99, 99, 99, 103, 126, 124],
  Y: [99, 99, 119, 62, 28, 28, 28, 28, 28],
};
export function logo(canvas: HTMLCanvasElement) {
  const words = tr('NAUKAJAZDY', 'DRIVINGSCHOOL');
  const split = english ? 7 : 5,
    width = words.length * 32 + 28;
  const face = surface(width, 48);
  for (const [index, char] of [...words].entries()) {
    const x = index * 32 + (index >= split ? 12 : 0);
    const colors =
      index < split
        ? ['#ffffff', '#fffbe9', '#ffeac6', '#ffce94']
        : ['#fff6a1', '#ffdf36', '#ffbd17', '#ff921a'];
    letters[char]!.forEach((row, i) => {
      for (let j = 0; j < 7; j++) {
        if (!(row & (64 >> j))) continue;
        for (let k = 0; k < 4; k++) {
          const y = i * 4 + k;
          face.rect(
            x + j * 4 + 10 - Math.floor(y * 0.27),
            y,
            4,
            1,
            colors[y < 2 ? 0 : y < 18 ? 1 : y < 33 ? 2 : 3]!,
          );
        }
      }
    });
  }
  canvas.width = width + 12;
  canvas.height = 54;
  const p = new Pixels(canvas);
  function layer(fill: string, y: number, pad: number) {
    const mask = surface(width, 48);
    mask.stamp(face, 0, 0);
    mask.ctx.globalCompositeOperation = 'source-in';
    mask.rect(0, 0, width, 48, fill);
    for (let dx = -pad; dx <= pad; dx++) for (let dy = -pad; dy <= pad; dy++) p.stamp(mask, 11 + dx, y + dy);
  }
  for (const y of [12, 8, 5]) layer(ink, y, 5);
  layer('#713451', 10, 1);
  layer('#d24432', 8, 1);
  layer(ink, 5, 1);
  p.stamp(face, 11, 5);
}
