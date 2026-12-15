import { ink, surface } from './pixels';

// Compact hatchback, viewed from the following car.
export function hatchback(brake = false, signal = 0) {
  const p = surface(112, 82);
  const r = p.rect.bind(p),
    l = p.line.bind(p);
  function stripe(y: number, h: number, inset: number, color: string) {
    r(inset, y, 112 - inset * 2, h, color);
  }
  for (const i of [12, 86]) {
    r(i, 61, 14, 20, ink);
    r(i + 2, 79, 10, 3, ink);
    for (let j = 2; j < 14; j += 3) r(i + j, 73, 1, 7, '#2b2c47');
  }
  stripe(56, 21, 17, ink);
  for (let y = 13; y < 73; y++) {
    const a =
      y < 15
        ? 29 - (y - 13) * 5
        : y < 19
          ? 19 - (y - 15)
          : y < 38
            ? 15 - (y - 19) * 0.36
            : y < 43
              ? 8 - (y - 38) * 0.6
              : y < 66
                ? 5
                : 6 + (y - 66) * 0.6;
    stripe(y, 1, a, ink);
    if (y >= 15) stripe(y, 1, a + 2, y < 18 ? '#ff8b67' : y < 45 ? '#fe3932' : '#c51832');
  }
  stripe(16, 1, 23, '#ffe395');
  stripe(17, 1, 19, '#ffb977');
  stripe(19, 1, 19, '#bc1536');
  for (let y = 20; y < 44; y++) {
    const inset = 19 - Math.min((y - 20) * 0.23, 4);
    stripe(y, 1, inset, ink);
    if (y >= 22 && y < 42) stripe(y, 1, inset + 2, y < 28 ? '#5483ab' : y < 36 ? '#407199' : '#294069');
  }
  // Highlights reflected in the rear glass and a pair of seats.
  for (let i = 0; i < 17; i++) {
    r(38 - i, 22 + i, 8, 1, '#699dc1');
    r(50 - i, 22 + i, 2, 1, '#699dc1');
    r(87 - i, 22 + i, 4, 1, '#699dc1');
  }
  for (const x of [26, 67]) {
    r(x + 4, 27, 12, 12, ink);
    r(x + 2, 29, 16, 10, ink);
    r(x + 1, 36, 19, 6, ink);
    r(x - 4, 38, 26, 4, ink);
    r(x + 3, 31, 14, 7, '#303053');
    r(x + 4, 30, 11, 1, '#545273');
  }
  stripe(22, 2, 46, ink);
  stripe(22, 1, 48, brake ? '#fff7b0' : '#ed3036');
  stripe(40, 2, 17, '#243257');
  l(50, 41, 79, 38, ink, 2);
  r(71, 40, 9, 2, ink);
  for (const side of [0, 1]) {
    p.ctx.save();
    if (side) {
      p.ctx.translate(112, 0);
      p.ctx.scale(-1, 1);
    }
    r(1, 32, 8, 7, ink);
    r(0, 33, 10, 5, ink);
    r(7, 37, 5, 3, ink);
    r(2, 33, 6, 2, '#ee2730');
    r(3, 33, 4, 1, '#ffad79');
    l(17, 20, 11, 37, '#ff996a', 2);
    r(9, 43, 4, 19, '#911333');
    r(12, 46, 3, 16, '#fc2e29');
    r(8, 44, 2, 12, '#ff7745');
    // Stacked tail lights.
    r(8, 42, 15, 12, ink);
    r(9, 41, 13, 14, ink);
    r(10, 43, 11, 10, '#901831');
    r(10, 43, 10, 3, signal === (side ? 1 : -1) ? '#fff5a9' : '#ff9220');
    r(11, 43, 7, 1, '#ffda67');
    r(10, 47, 10, 4, brake ? '#fff7ab' : '#ff3530');
    r(11, 47, 7, 1, brake ? '#ffffff' : '#ff9b76');
    r(11, 52, 9, 1, '#ffb788');
    r(16, 55, 1, 7, '#8e1430');
    r(17, 56, 1, 5, '#ff473b');
    p.ctx.restore();
  }
  stripe(44, 17, 24, '#eb1c30');
  stripe(44, 2, 24, '#ff5840');
  stripe(44, 1, 25, '#ff9d67');
  stripe(57, 3, 19, '#bd142b');
  stripe(60, 1, 17, '#ff5a37');
  stripe(46, 5, 52, ink);
  stripe(47, 3, 53, '#f8ddd2');
  stripe(47, 3, 54, '#3881a8');
  r(27, 50, 8, 2, '#8e1931');
  r(27, 50, 7, 1, '#ffe7c0');
  r(74, 50, 10, 1, '#ffe8d2');
  r(73, 51, 11, 1, '#951831');
  // Bumper and boot.
  stripe(62, 11, 7, ink);
  stripe(72, 3, 11, ink);
  stripe(63, 7, 9, '#383555');
  stripe(63, 1, 10, '#6c6074');
  stripe(68, 3, 10, '#292642');
  stripe(70, 1, 14, '#5b5368');
  stripe(63, 4, 27, '#27213f');
  for (const x of [14, 89]) r(x, 66, 9, 2, '#f83533');
  stripe(52, 11, 38, '#981532');
  stripe(53, 10, 39, ink);
  stripe(54, 8, 40, '#fff6d8');
  r(40, 54, 4, 8, '#2553aa');
  r(41, 59, 2, 1, '#faf9ef');
  const plate = [
    [7, 4, 7, 1, 7],
    [4, 4, 4, 4, 7],
    [2, 6, 2, 2, 7],
    [5, 5, 7, 1, 1],
    [7, 4, 4, 4, 7],
    [7, 5, 5, 5, 7],
  ];
  plate.forEach((g, i) =>
    g.forEach((row, y) => {
      for (let x = 0; x < 3; x++) if (row & (4 >> x)) r(46 + 4 * i + x + (i > 1 ? 1 : 0), 55 + y, 1, 1, ink);
    }),
  );
  r(27, 74, 9, 4, ink);
  r(28, 74, 7, 1, '#776579');
  // Illuminated learner roof sign.
  stripe(12, 4, 33, ink);
  stripe(13, 2, 35, '#ffedcb');
  stripe(0, 16, 46, ink);
  stripe(1, 14, 47, '#ffffff');
  stripe(2, 12, 48, '#1853cd');
  stripe(2, 1, 48, '#4baeff');
  r(53, 4, 3, 8, 'white');
  r(53, 10, 7, 2, 'white');
  return p;
}
