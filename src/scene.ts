import { hatchback } from './car';
import { Pixels, ink, random, surface } from './pixels';
import { board, limit, skyline, tree } from './scenery';
import { length, route, type Race } from './race';

function marker(kind: string) {
  const p = surface(46, 66);
  p.rect(21, 30, 4, 36, ink);
  p.rect(22, 30, 2, 36, '#e1ddc2');
  if (kind === 'gear') {
    p.rect(1, 1, 44, 34, ink);
    p.rect(3, 3, 40, 30, '#ffb62e');
    p.text('3', 23, 20, 36, ink);
  } else if (kind === 'zebra') {
    p.rect(3, 0, 40, 40, ink);
    p.rect(5, 2, 36, 36, '#1352a6');
    for (let i = 0; i < 27; i++) p.rect(23 - i * 0.6, 6 + i, 1 + i * 1.2, 1, '#fff6de');
    p.oval(24, 16, 2, 2, ink);
    p.line(22, 19, 21, 24, ink, 3);
    p.line(23, 24, 27, 29, ink, 2);
    p.line(22, 23, 17, 29, ink, 2);
    p.line(18, 23, 23, 19, ink, 2);
    p.line(23, 19, 27, 22, ink, 2);
  } else if (kind === 'island') {
    p.oval(23, 20, 20, 20, ink);
    p.oval(23, 20, 18, 18, '#f72134');
    p.rect(10, 17, 27, 7, 'white');
  } else {
    p.oval(23, 20, 20, 20, ink);
    p.oval(23, 20, 18, 18, '#2064c7');
    if (kind === 'roundabout') {
      p.ctx.translate(46, 0);
      p.ctx.scale(-1, 1);
    }
    p.line(11, 17, 33, 17, 'white', 5);
    p.line(23, 7, 33, 17, 'white', 5);
    p.line(23, 27, 33, 17, 'white', 5);
  }
  return p;
}

const bend = (t: number) => Math.sin(Math.PI * t);

export class Scene {
  p: Pixels;
  offset = 0;
  bg!: Pixels;
  w = 0;
  h = 0;
  horizon = 0;
  trees = [tree(8), tree(171), tree(56)];
  cars = [hatchback(), hatchback(true), hatchback(false, -1), hatchback(false, 1)];
  sign = board('Chorzów');
  speed = limit();
  markers = new Map(['zebra', 'gear', 'street', 'roundabout', 'island'].map((key) => [key, marker(key)]));
  constructor(canvas: HTMLCanvasElement) {
    this.p = new Pixels(canvas);
    this.resize();
  }
  resize() {
    const { canvas } = this.p;
    const px = Math.max(1.3, Math.min(canvas.clientHeight / 310, canvas.clientWidth / 280));
    this.w = canvas.width = Math.round(canvas.clientWidth / px);
    this.h = canvas.height = Math.round(canvas.clientHeight / px);
    this.horizon = Math.round(this.h * (this.w < this.h ? 0.445 : 0.457));
    this.p.ctx.imageSmoothingEnabled = false;
    this.bg = skyline(this.w, this.horizon);
    this.sign = board('Chorzów');
    this.speed = limit();
    this.markers.set('gear', marker('gear'));
  }
  draw(game: Race, now: number) {
    const { w, h, horizon: sky, p } = this;
    const r = p.rect.bind(p),
      l = p.line.bind(p);
    const road = h - sky;
    const d = game.distance;
    const width = Math.min(w * 0.81, h * 1.48);
    const lane = Math.min(w * 0.25, h * 0.25);
    const zoom = Math.min(1, d / 18);
    const carY = sky + road * (0.415 + 0.092 * zoom);
    const turn = game.turn * bend(game.turnTime / 2);
    function center(v: number) {
      return w / 2 + (Math.sin(d * 0.022) * 0.09 + turn * 0.28) * width * (1 - Math.min(v / 0.55, 1)) ** 2;
    }
    const half = (v: number) => width * (v + 0.022);
    const position = (z: number) => (0.415 * 8) / (z + 8);
    const seed = random(240);
    p.stamp(this.bg, 0, 0);
    // Horizontal slices in inverse depth. All road furniture shares this projection.
    for (let i = 0; i < road; i++) {
      const v = i / road,
        y = sky + i,
        x = center(v),
        span = half(v);
      const z = 3.32 / (v + 0.001) + d;
      const edge = Math.floor(z / 2) % 2;
      r(0, y, w, 1, edge ? '#88c735' : '#78b934');
      const verge = span * 1.23;
      for (let j = 0; j < 7; j++)
        r(seed() * w, y, 1 + seed() * v * 10, 1, seed() > 0.5 ? '#b8da40' : '#5ba331');
      r(x - verge, y, verge * 2, 1, '#497d48');
      r(x - span * 1.19, y, span * 2.38, 1, '#dca575');
      r(x - span * 1.16, y, span * 2.32, 1, edge ? '#fff0c1' : '#e74434');
      r(x - span * 1.04, y, span * 2.08, 1, '#34334b');
      const asphalt =
        v < 0.13
          ? '#797990'
          : v < 0.35
            ? '#686980'
            : v < 0.54
              ? '#5c5b74'
              : v < 0.66
                ? '#505069'
                : v < 0.76
                  ? '#45455f'
                  : v < 0.84
                    ? '#40405b'
                    : '#393953';
      r(x - span, y, span * 2, 1, asphalt);
      if (v < 0.86) {
        for (let j = 0; j < 7; j++) {
          const a = seed() * 1.94 - 0.97;
          r(x + span * a, y, seed() * v * 7 + 1, 1, seed() > 0.5 ? '#1f213321' : '#fcddca22');
        }
      }
      for (const side of [-1, 1]) {
        const stripe = x + side * span * 0.947;
        r(stripe - span * 0.014, y, span * 0.028, 1, '#fff4cd');
        if (z % 5 < 2.8)
          r(x + side * span * 0.342 - span * 0.017, y, span * 0.034, 1, v > 0.53 ? '#c2bbbd' : '#f8eaca');
      }
    }

    // Rails, reflective posts and lamps converge at the horizon.
    for (const dir of [-1, 1]) {
      const until = Math.round(road * 0.65);
      for (let i = until; i >= 0; i--) {
        const v = i / road,
          x = center(v) + dir * half(v) * 1.29,
          y = sky + i;
        const u = Math.ceil(half(v) * 0.062);
        if ((3.32 / (v + 0.001) + d) % 4 < 0.16) r(x, y - u, dir * u * 0.28, u, '#2d3853');
        r(x, y - u * 1.62, dir * ((width / road) * 1.4 + 1), u * 0.78, ink);
        r(x, y - u * 1.55, dir * ((width / road) * 1.4 + 1), u * 0.49, '#8095ad');
        r(x, y - u * 1.55, dir * ((width / road) * 1.4 + 1), Math.max(1, u * 0.18), '#e6f4e3');
      }
    }
    for (let k = 19; k >= 0; k--) {
      const v = position(4.5 + 7 * k - (d % 7));
      const n = k + Math.floor(d / 7);
      const y = sky + road * v;
      const size = (Math.min(w * 0.32, h * 0.38) * v) / 0.28;
      for (const side of [-1, 1]) {
        const x = center(v) + side * half(v) * (1.55 + (n % 3) * 0.17);
        const t = this.trees[(n + (side + 1)) % 3]!;
        if (x < -size || x > w + size) continue;
        if (n % 4 !== 1) {
          p.oval(x, y, size * 0.18, size * 0.024, '#437e43');
          p.stamp(t, x - size * 0.5, y - size * 0.99, size);
        }
      }
    }
    for (const dir of [-1, 1]) {
      for (let k = 6; k >= 0; k--) {
        const z = 4.3 + 15 * k - (d % 15);
        if (z < -4) continue;
        const v = position(z);
        const x = center(v) + dir * half(v) * 1.345,
          y = sky + road * v;
        const tall = Math.min(h * 1.37, w * 1.54) * v,
          thick = Math.max(1, Math.round(tall * 0.024));
        const top = y - tall;
        r(x, top + tall * 0.06, thick + 1, tall * 0.94, '#263553');
        r(x, top + tall * 0.06, 1, tall * 0.94, '#8fa6b6');
        l(x, top + tall * 0.065, x - dir * tall * 0.057, top, '#293657', thick);
        l(x - dir * tall * 0.057, top, x - dir * tall * 0.225, top, '#293657', thick);
        r(x - dir * tall * 0.143, top, -dir * tall * 0.116, thick * 2, '#192943');
        r(x - dir * tall * 0.15, top + thick, -dir * tall * 0.097, thick, '#ffefac');
        r(x - 1, y - tall * 0.12, thick + 3, tall * 0.12, '#293657');
      }
    }
    const roadside = (sprite: Pixels, side: number, z: number, scale: number) => {
      if (z < -3) return;
      const v = position(z),
        size = (Math.min(h, w * 0.84) * scale * v) / 0.26;
      const x = center(v) + side * (half(v) * 1.07 + size * 0.52);
      const y = sky + road * v;
      p.stamp(sprite, x - size / 2, y - (size * sprite.canvas.height) / sprite.canvas.width, size);
    };
    if (d < 9) roadside(this.speed, -1, 4.35 - d, 0.129);
    if (d < 10) roadside(this.sign, 1, 6.1 - d, 0.295);
    if (d > 675 && d < 777) roadside(this.sign, 1, 774 - d, 0.295);

    const stage = game.next;
    const approach = (z: number) => 0.37 / (1 + z * 0.038);
    if (stage && stage.at - d < 103 && !game.waiting) {
      const z = stage.at - d,
        v = approach(z);
      const size = Math.min(w, h) * Math.min(0.125, v * 0.58);
      const x = center(v),
        y = sky + road * v;
      const side = stage.reply === 'lewo' || stage.type === 'island' ? -1 : 1;
      const span = half(v);
      if (stage.type === 'island') {
        const s = Math.floor(size / 8) + 1;
        r(x - span * 0.94, y, span * 0.88, s + 1, ink);
        r(x - span * 0.94, y, span * 0.88, s, '#ed5a3f');
        for (let a = 0; a < 5; a++) r(x - span * (0.94 - 0.18 * a), y, span * 0.08, s, '#fff0c7');
      }
      if (stage.type === 'street' || stage.type === 'roundabout') {
        const exit = side * span;
        const height = Math.ceil(road * v * 0.33);
        r(x + exit * 0.84, y - height, side * w, height + 2, '#ede7c3');
        r(x + exit * 0.8, y - height + 1, side * w, height, '#666680');
        for (let i = 1; i < 9; i++) r(x + exit * i, y - height * 0.5, exit * 0.5, 1, '#eee8c8');
        if (stage.type === 'roundabout') {
          p.oval(x, y, span * 0.49, height * 0.54, ink);
          p.oval(x, y - 1, span * 0.48, height * 0.54, '#fff1c8');
          p.oval(x, y - 1, span * 0.42, height * 0.44, '#72b142');
          for (let i = -2; i <= 2; i++)
            p.oval(x + i * span * 0.127, y - height * 0.12, span * 0.086, height * 0.34, '#238057');
        }
      }
      p.stamp(this.markers.get(stage.type)!, x + side * span * 0.87 - size / 2, y - size * 1.43, size);
    }
    const toCrossing = route[1].at - d;
    if ((stage?.type === 'zebra' && toCrossing < 100) || (toCrossing <= 0 && toCrossing > -9)) {
      const v = 0.15 / (1 + Math.max(0, toCrossing) * 0.024) + Math.max(0, -toCrossing - 0.1) * 0.067;
      const y = sky + road * v;
      for (let i = -5; i <= 5; i++)
        r(center(v) + half(v) * (0.175 * i - 0.06), y, half(v) * 0.12, road * v * 0.18, '#fff4d8');
      if (toCrossing >= -0.1) {
        const x =
          center(v) +
          half(v) * (game.waiting ? 1.13 - 2.26 * (1 - game.hold / 2.2) : toCrossing <= 0 ? -1.13 : 1.13);
        const a = v * h * 0.041;
        const stride = game.waiting ? Math.sin(game.hold * 15) * 1.3 : 1;
        l(x - a, y - 4 * a, x - a * stride, y - a, ink, a);
        l(x, y - 4 * a, x + a * stride, y - a, ink, a);
        r(x - a * 1.4, y - 8 * a, 3 * a, a * 5, '#dc4141');
        p.oval(x, y - a * 9, a * 1.5, a * 1.65, ink);
        r(x - a, y - a * 9, a * 1.9, a * 1.6, '#ffca97');
        r(x + a * 1.2, y - 5 * a, a * 2, a * 2, '#ffd144');
      }
    }
    if (length - d < 110) {
      const v = 0.52 / (1 + (length - d) * 0.051),
        a = half(v) * 0.1;
      for (let i = -10; i < 10; i++)
        for (let j = 0; j < 3; j++)
          r(center(v) + i * a, sky + road * v + a * 0.45 * j, a, a * 0.45, (i + j) % 2 ? ink : '#fff5da');
    }
    const size = Math.min(h * (0.365 - 0.151 * zoom), w * (0.435 - 0.095 * zoom));
    let offset = 0;
    if (stage?.type === 'island' && game.active && !game.accepted)
      offset = -Math.min(1, (100 - stage.at + d) * 0.04) * 0.35;
    if (game.signal) offset = game.signal * 0.48 * Math.min(1, (100 - (game.next!.at - d)) * 0.05);
    this.offset += (offset + turn * 0.35 - this.offset) * 0.12;
    if (!game.started) this.offset = 0;
    const cx = w / 2 + lane * this.offset;
    const flashing = game.signal && Math.floor(now / 300) % 2;
    const car =
      this.cars[
        game.stopped || game.waiting || (game.accepted && stage?.reply === 'hamuj')
          ? 1
          : flashing
            ? game.signal < 0
              ? 2
              : 3
            : 0
      ]!;
    p.oval(cx, carY - size * 0.023, size * 0.53, size * 0.077, '#292236');
    p.oval(cx, carY - size * 0.028, size * 0.44, size * 0.067, '#151931');
    const bob = game.speed ? Math.round(Math.sin(d * 1.32) * 0.65) : 0;
    p.stamp(car, cx - size / 2, carY - size * 0.732 + bob, size);
    if (game.speed < 10)
      for (let i = 0; i < 3; i++) {
        const v = (now / 1450 + i / 3) % 1;
        p.ctx.globalAlpha = (1 - v) * 0.58;
        p.oval(
          cx - size * (0.23 + v * 0.19),
          carY + size * (0.04 * v + 0.02 * Math.sin(v * 6)),
          v * size * 0.056,
          v * size * 0.039,
          '#fcf7e3',
        );
      }
    p.ctx.globalAlpha = 1;
  }
}
