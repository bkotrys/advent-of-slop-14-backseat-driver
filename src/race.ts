import { tr, english } from './language';
export const route = [
  {
    at: 120,
    type: 'island',
    reply: 'prawo',
    name: tr('Wysepka', 'Traffic island'),
    question: tr('Ojej, jadę pod prąd?!', 'Am I going the wrong way?!'),
    pass: tr('Uff, już po dobrej stronie!', 'Phew, back on the right side!'),
    miss: tr('Pod prąd! Cofamy…', 'Wrong way! Backing up…'),
  },
  {
    at: 265,
    type: 'zebra',
    reply: 'hamuj',
    name: tr('Przejście', 'Crosswalk'),
    question: tr('Czy ta pani wchodzi na pasy?', 'Is she about to cross?'),
    pass: tr('Dobrze, że pan patrzył!', 'My foot was still on the gas!'),
    miss: tr('Hamulec instruktora!', 'Instructor hit the brakes!'),
  },
  {
    at: 395,
    type: 'street',
    reply: 'prawo',
    name: tr('Wąska uliczka', 'Side street'),
    question: tr('W tę małą uliczkę? Już teraz?', 'That little street? Right now?'),
    pass: tr('W prawo, dobrze zapamiętałam!', 'Got it right this time!'),
    miss: tr('To było drugie prawo…', 'My other right…'),
  },
  {
    at: 520,
    type: 'gear',
    reply: 'trójka',
    name: tr('Zmiana biegu', 'Gear change'),
    question: tr('Ile jeszcze pociągnie na dwójce?', 'How fast can I go in second?'),
    pass: tr('Trójka! I od razu ciszej.', 'Third! Much quieter.'),
    miss: tr('Weszła jedynka…', 'Oops, that was first…'),
  },
  {
    at: 665,
    type: 'roundabout',
    reply: 'lewo',
    name: tr('Rondo', 'Roundabout'),
    question: tr('Który zjazd na Świętochłowice?', 'Which exit to Świętochłowice?'),
    pass: tr('Teraz prosto do mety!', 'Straight to the finish!'),
    miss: tr('To jeszcze jedno kółko!', 'One more lap it is!'),
  },
] as const;
export type Command = 'gaz' | 'hamuj' | 'lewo' | 'prawo' | 'trójka' | 'pauza' | 'wznów' | 'powtórka';
export type Stage = (typeof route)[number];
export const length = 800,
  target = 55;
export const format = (s: number) =>
  [String(Math.floor(s / 60)).padStart(2, '0'), (s % 60).toFixed(1).padStart(4, '0')]
    .join(':')
    .replace('.', english ? '.' : ',');

export class Race {
  distance = 0;
  speed = 0;
  elapsed = 0;
  penalty = 0;
  gear = 2;
  index = 0;
  hits = 0;
  waiting = false;
  stopped = false;
  accepted = false;
  turn = 0;
  turnTime = 0;
  hold = 0;
  message = '';
  messageTime = 0;
  started = false;
  finished = false;
  signal = 0;
  onSound: (effect: 'good' | 'bad' | 'engine' | 'finish' | 'brake') => void = () => {};

  get next() {
    return route[this.index];
  }
  get active() {
    return this.next && this.next.at - this.distance < 100 ? this.next : undefined;
  }
  get time() {
    return this.elapsed + this.penalty;
  }
  get hint() {
    if (!this.started) return 'gaz';
    if (this.waiting) return '';
    if (this.stopped) return 'gaz';
    if (this.accepted) return '';
    return this.active?.reply ?? '';
  }
  get speech() {
    if (!this.started) return tr('No to jak, ruszamy?', 'Ready when you are!');
    if (this.waiting) return this.message;
    if (this.stopped) return tr('Mogę już jechać?', 'Can I go now?');
    if (this.messageTime > 0) return this.message;
    if (this.active && !this.accepted) return this.active.question;
    return this.distance > 665 ? tr('Gaz do dechy!', 'Floor it!') : tr('Mogę dodać gazu?', 'Can I speed up?');
  }
  say(text: string, duration = 2) {
    this.message = text;
    this.messageTime = duration;
  }
  command(cmd: Command) {
    if (this.finished || this.waiting) return;
    if (cmd === 'gaz') {
      if (!this.started || this.stopped) {
        this.stopped = false;
        this.started = true;
        this.speed = 5;
        this.say(tr('No to jadymy!', 'Here we go!'), 1);
        this.onSound('engine');
      } else if (!this.active) {
        this.speed = Math.min(24, this.speed + 4);
        this.say(tr('Już dodaję!', 'Speeding up!'), 0.9);
      }
      return;
    }
    if (!this.started || this.stopped || this.accepted) return;
    const event = this.active;
    if (event && cmd === event.reply) {
      this.accepted = true;
      this.hits++;
      this.onSound('good');
      if (cmd === 'prawo' || cmd === 'lewo') this.signal = cmd === 'prawo' ? 1 : -1;
      if (cmd === 'trójka') this.gear = 3;
      this.say(cmd === 'hamuj' ? tr('Dobra, hamuję!', 'Okay, braking!') : event.pass, 6);
    } else if (cmd === 'hamuj') {
      this.stopped = true;
      this.speed = 0;
      this.onSound('brake');
    } else if (event && (cmd === 'lewo' || cmd === 'prawo' || cmd === 'trójka')) {
      this.say(tr('Na pewno? Powtórz!', 'Are you sure? Say that again!'), 1);
      this.onSound('bad');
    }
  }
  private resolve(event: Stage) {
    if (!this.accepted) {
      this.penalty += 5;
      this.onSound('bad');
      this.speed = 6;
      this.say(event.miss + '  +5 s', 2.2);
    } else this.say(event.pass, 1.35);
    if (event.type === 'zebra') {
      this.speed = 0;
      this.waiting = true;
      this.hold = 2.2;
      if (this.accepted) this.say(tr('Czekam, aż pani przejdzie.', 'Waiting for her to cross.'));
      this.onSound('brake');
    }
    if (event.type === 'gear') this.gear = 3;
    this.turn = event.reply === 'lewo' ? -1 : event.reply === 'prawo' ? 1 : 0;
    this.turnTime = 2;
    this.signal = 0;
    this.index++;
    this.accepted = false;
  }
  tick(dt: number) {
    if (!this.started || this.finished) return;
    this.elapsed += dt;
    this.messageTime -= dt;
    this.turnTime = Math.max(0, this.turnTime - dt);
    if (this.waiting) {
      this.hold -= dt;
      if (this.hold <= 0) {
        this.waiting = false;
        this.stopped = true;
      }
      return;
    }
    if (this.stopped) return;
    const stage = this.active;
    const top = this.gear === 3 ? 22 : 18;
    this.speed += Math.min(7 * dt, Math.max(-2 * dt, top - this.speed));
    if (stage?.type === 'zebra' && this.accepted)
      this.speed = Math.min(this.speed, Math.sqrt(Math.max(0, 18 * (stage.at - this.distance))) + 1);
    this.distance = Math.min(this.next?.at ?? length, this.distance + this.speed * dt);
    if (stage && this.distance >= stage.at) this.resolve(stage);
    if (this.distance >= length) {
      this.finished = true;
      this.speed = 0;
      this.distance = length;
      this.onSound('finish');
    }
  }
}
