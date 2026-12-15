import { ink, Pixels, random, surface } from './pixels';

export function tree(seed: number) {
  const p = surface(74, 76);
  const rand = random(seed);
  const colors = ['#153049', '#17534c', '#23804d', '#4da544', '#8bcf3c', '#c7df4e'];
  p.rect(33, 38, 7, 38, '#312237');
  p.rect(34, 40, 2, 34, '#875042');
  p.line(34, 63, 18, 44, '#312237', 3);
  p.line(36, 59, 53, 48, '#312237', 3);
  function leaves(x: number, y: number, d: number, level: number) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * 6.28,
        h = d * (0.6 + rand() * 0.45);
      p.oval(x + Math.cos(a) * h, y + Math.sin(a) * h, 3 + rand() * 2, 2 + rand() * 2, colors[level]!);
    }
    p.oval(x, y, d, d * 0.9, colors[level]!);
  }
  for (const [x, y, d] of [
    [35, 39, 19],
    [15, 33, 12],
    [56, 36, 13],
    [27, 21, 15],
    [46, 24, 16],
    [36, 12, 10],
  ] as const) {
    for (let i = 0; i < 4; i++) leaves(x - 1 * i, y - i * 2, d - i * 1.35, i);
    for (let j = 0; j < 90; j++) {
      const xx = x + (rand() - 0.6) * d * 2,
        yy = y - d * 0.83 + rand() * d * 1.7;
      if (Math.hypot(xx - x, yy - y) > d * 0.95) continue;
      p.rect(
        xx,
        yy - 5,
        1 + rand() * 4,
        1 + rand() * 2,
        colors[yy < y - 3 ? (rand() < 0.4 ? 5 : 4) : rand() < 0.5 ? 2 : 4]!,
      );
    }
  }
  return p;
}

function cloud(rand: () => number) {
  const p = surface(154, 55);
  const lumps = Array.from({ length: 22 }, (_, i) => {
    const x = i * 6 + 13,
      h = 7 + Math.sin(i * 0.15) * rand() * 24;
    return { x, h, r: rand() * 8 + 9 };
  });
  for (const [dy, c] of [
    [5, '#b3d5ff'],
    [1, '#e1f3fc'],
    [-3, '#fffdf0'],
  ] as const) {
    for (const { x, h, r } of lumps) {
      p.oval(x, 47 - h * 0.68 + dy, r, h * 0.61, c);
      p.rect(x - 9, 48 - h * 0.65 + dy, 19, h * 0.66, c);
    }
  }
  for (let i = 0; i < 18; i++) p.rect(rand() * 130, 46 + rand() * 9, 5 + rand() * 18, 1, '#f3fcf4');
  return p;
}

function block(
  p: Pixels,
  x: number,
  y: number,
  floors: number,
  cols: number,
  paint: string,
  shade: string,
  dir: number,
) {
  const w = cols * 7,
    h = floors * 8;
  const r = p.rect.bind(p);
  r(x, y - h, w, h, paint);
  r(x + 1, y - h, w - 1, 2, '#fff2bb');
  r(x + (dir < 0 ? -10 : w), y - h, 10, h, shade);
  r(x + (dir < 0 ? -11 : 0), y - h - 1, w + 11, 1, '#4e586b');
  r(x + 3, y - h - 3, 9, 2, shade);
  r(x + 5, y - h - 8, 1, 6, '#465572');
  r(x + 3, y - h - 7, 5, 1, '#465572');
  for (let f = 0; f < floors; f++) {
    const yy = y - h + f * 8 + 3;
    r(x + (dir < 0 ? -8 : w + 2), yy, 3, 4, '#40527a');
    for (let j = 0; j < cols; j++) {
      const xx = x + 2 + 7 * j;
      const balcony = j % 3 === 1;
      r(xx, yy, 4, 4, (j + f * 3) % 5 ? '#37517a' : '#5288ae');
      r(xx, yy, 1, 4, shade);
      r(xx, yy, 4, 1, '#2b3759');
      r(xx, yy + 4, 4, 1, '#fef5cc');
      if (balcony) {
        r(xx - 1, yy + 2, 7, 3, shade);
        r(xx - 1, yy + 2, 7, 1, '#fef5cc');
        r(xx - 1, yy + 5, 7, 1, '#48506a');
      }
    }
  }
}

function mine(p: Pixels, x: number, y: number, s: number) {
  const iron = '#3b4465',
    sun = '#b85d45';
  const l = (a: number, b: number, c: number, d: number, color = iron, r = 1) =>
    p.line(x + s * a, y + s * b, x + c * s, y + s * d, color, r);
  l(0, 0, 0, -54, iron, 3);
  l(12, 0, 12, -54, iron, 3);
  l(2, 0, 2, -52, sun);
  l(14, 0, 14, -52, sun);
  for (let k = 0; k < 5; k++) {
    l(0, -k * 10, 13, -k * 10 - 10);
    l(13, -k * 10, 0, -10 - k * 10);
  }
  l(0, -49, -34, 0, iron, 3);
  l(4, -48, -29, 0);
  l(4, -48, -31, 0, sun);
  l(-5, -51, 18, -51, iron, 4);
  l(-5, -52, 18, -52, sun);
  for (const xx of [1, 12]) {
    p.oval(x + xx * s, y - 57 * s, s * 6, s * 6, iron);
    p.oval(x + xx * s, y - 57 * s, s * 4, s * 4, '#ffd9a1');
    for (let i = -1; i <= 1; i++) l(xx - 4, -57 + i * 3, xx + 4, -57 - i * 3);
    l(xx, -61, xx, -53);
  }
  l(1, -61, 44, -4);
  l(14, -60, 53, -5);
  l(-4, -47, 17, -47);
}

export function skyline(w: number, h: number) {
  const p = surface(w, h + 5);
  const rand = random(642);
  const sky = p.ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#3086ee');
  sky.addColorStop(0.46, '#64caff');
  sky.addColorStop(0.8, '#9be5ff');
  sky.addColorStop(1, '#ffe9b2');
  p.ctx.fillStyle = sky;
  p.ctx.fillRect(0, 0, w, h);
  for (const [x, y, size] of [
    [-0.08, 0.08, 1.31],
    [0.73, 0.19, 1.1],
    [0.22, 0.51, 0.5],
    [0.6, 0.47, 0.5],
    [0.03, 0.41, 0.72],
    [0.38, 0.67, 0.4],
    [0.88, -0.02, 0.54],
  ] as const) {
    p.stamp(cloud(rand), x * w, y * h, h * size);
  }
  for (let i = 0; i < 17; i++) p.rect(rand() * w, h * (0.45 + rand() * 0.44), rand() * 16 + 2, 1, '#ebfaff');
  const scale = Math.min(1.35, h / 125, w / 325);
  for (let i = 0; i < w; i++) {
    const y = h - 14 - Math.cos(i * 0.035) * 4 - Math.sin(i * 0.018) * 5 - rand() * 1.5;
    p.rect(i, y, 1, h - y, '#8facbd');
  }
  for (let i = 0; i < w; i += 7) {
    const y = h - 7 - rand() * h * 0.12;
    p.rect(i, y, 9, h - y, '#7594af');
    p.rect(i + 1, y + 1, 2, 10, '#b5cad0');
    p.rect(i - 1, y, 8, 2, '#b5cad0');
  }
  // Heat plant stacks, headframe and post-war housing along the route.
  for (const [x, height] of [
    [0.28, 40],
    [0.315, 32],
    [0.64, 29],
  ] as const) {
    for (let i = 0; i < 8; i++) {
      const ww = (6 - i * 0.3) * scale;
      p.rect(
        x * w - ww / 2,
        h - (((i + 1) * height) / 8 + 9) * scale,
        ww,
        (height * scale) / 8 + 1,
        i % 2 ? '#d85e46' : '#ffe6c0',
      );
      p.rect(
        x * w + ww / 2 - 1,
        h - (((i + 1) * height) / 8 + 9) * scale,
        1,
        (height * scale) / 8 + 1,
        '#936072',
      );
    }
  }
  mine(p, w * 0.201, h + 2, scale * 0.98);
  block(p, w * 0.665, h + 4, Math.round(5 * scale), 4, '#ffdea2', '#b68471', 1);
  block(p, w * 0.748, h, Math.round(7 * scale), 6, '#ffcc7b', '#9c6570', 1);
  block(p, w * 0.882, h, Math.round(10 * scale), 7, '#fff1c8', '#a58084', 1);
  block(p, w * 0.03, h, Math.round(7 * scale), 4, '#ffcc83', '#995774', -1);
  for (let i = 0; i < w; i += 3) {
    const d = Math.abs(i / w - 0.5),
      mh = h * (0.04 + d * 0.24);
    p.oval(i, h - 1, 6, rand() * mh + mh * 0.5, '#448268');
  }
  for (let i = 0; i < w; i += 2) {
    const d = Math.abs(i / w - 0.5),
      mh = h * (0.035 + d * 0.16);
    p.oval(i, h, 4, rand() * mh + mh * 0.5, '#256456');
  }
  for (const [x, y] of [
    [0.151, 0.41],
    [0.173, 0.38],
    [0.816, 0.4],
    [0.794, 0.42],
    [0.843, 0.36],
  ] as const) {
    p.line(x * w - 2, y * h, x * w, y * h + 1, '#27537a');
    p.line(x * w, y * h + 1, x * w + 2, y * h - 1, '#27537a');
  }
  return p;
}

export function board(label: string) {
  const p = surface(100, 66);
  for (const i of [12, 83]) {
    p.rect(i, 21, 4, 45, '#2d3450');
    p.rect(i + 1, 21, 2, 45, '#b3bdd0');
  }
  p.rect(0, 2, 100, 26, ink);
  p.rect(2, 0, 96, 30, ink);
  p.rect(2, 2, 96, 25, '#feffea');
  p.rect(4, 4, 92, 21, '#03744d');
  p.text(label, 41, 15, 21, '#ffffff');
  p.line(85, 9, 85, 19, 'white', 2);
  p.line(81, 13, 85, 9, 'white', 2);
  p.line(85, 9, 89, 13, 'white', 2);
  return p;
}

export function limit() {
  const p = surface(36, 68);
  p.rect(16, 28, 4, 40, '#30364e');
  p.rect(17, 28, 2, 40, '#bac2ce');
  for (const [size, color] of [
    [17, ink],
    [15, '#ed2338'],
    [12, '#fff8df'],
  ] as const)
    p.oval(17, 17, size, size, color);
  p.text('50', 17.5, 18, 21, ink);
  return p;
}
