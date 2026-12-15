import './style.css';
import { english, tr, commands, chooseLanguage } from './language';
import { Race, length, format, target, type Command } from './race';
import { logo } from './pixels';
import { Scene } from './scene';
import { Voice } from './voice';

const el = (id: string) => document.getElementById(id)!;
const set = (id: string, text: string) => {
  const element = el(id);
  if (element.textContent !== text) element.textContent = text;
};
const label = (id: string, text: string) => {
  el(id).ariaLabel = text;
  el(id).title = text;
};
const scene = new Scene(el('scene') as HTMLCanvasElement);
const instructions = el('instructions') as HTMLDialogElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let game = new Race();
let paused = false;
let screen = 'home';
let lastWord = '';
let feedbackUntil = 0;
let idleTimeout = 0;

document.documentElement.lang = tr('pl', 'en');
document.title = tr('Nauka jazdy', 'Driving School') + ' · Backseat driver';
document.querySelector('h1')!.ariaLabel = tr('Nauka jazdy', 'Driving School');
logo(el('logo') as HTMLCanvasElement);
set('subtitle', tr('WYŚCIG GŁOSOWY', 'VOICE RACING'));
set('intro', tr('Ty mówisz. Asia prowadzi.', 'You give the orders. Asia drives.'));
set('start-label', tr('Włącz mikrofon', 'Enable microphone'));
set('guide', tr('Jak grać?', 'How to play'));
set('guide-title', el('guide').textContent!);
set(
  'summary',
  tr(
    'Jesteś instruktorem. Poprowadź Asię przez 800 m w mniej niż 55 sekund. Przy każdym z pięciu manewrów wypowiedz komendę z żółtego pola. Spóźnienie kosztuje 5 sekund.',
    'You’re the instructor. Coach Asia through 800 m in under 55 seconds. Say the command in yellow before each of five maneuvers. Miss one and you lose 5 seconds.',
  ),
);
set(
  'privacy',
  tr(
    'Głos zostaje na urządzeniu. Pierwsze uruchomienie pobiera polski model mowy (51 MB). Przycisk × wyłącza mikrofon.',
    'Your voice stays on this device. The first run downloads an English speech model (39 MB). Press × to switch off the mic.',
  ),
);
set('source-name', tr('Sceny z filmu „Polská autoškola”', 'Scenes from “Polská autoškola”'));
set('dismiss', tr('Rozumiem', 'Got it'));
label('close', tr('Zamknij', 'Close'));
label('help', el('guide').textContent!);
label('exit', tr('Wyłącz mikrofon i zakończ przejazd', 'Turn off microphone and exit race'));
for (const [cmd, detail] of [
  [commands.gaz, tr('Rusz lub przyspiesz na prostej.', 'Start or speed up on a straight.')],
  [
    commands.hamuj,
    tr('Stań. Po przejściu pieszej powiedz „gaz”.', 'Stop. Say “go” once the pedestrian crosses.'),
  ],
  [commands.lewo + ' / ' + commands.prawo, tr('Wybierz kierunek.', 'Choose a direction.')],
  [commands.trójka, tr('Zmień bieg.', 'Shift up.')],
  [commands.pauza + ' / ' + commands.wznów, tr('Zatrzymaj lub wznów grę.', 'Pause or resume the race.')],
  [commands.powtórka, tr('Po mecie zacznij od nowa.', 'Race again after the finish.')],
] as const) {
  const dt = document.createElement('dt'),
    dd = document.createElement('dd');
  dt.textContent = cmd;
  dd.textContent = detail;
  el('tips').append(dt, dd);
}
const examples = [
  [4, tr('Benek wjeżdża pod prąd', 'Benek heads into oncoming traffic')],
  [27, tr('Basia i piesza na pasach', 'Basia and the pedestrian on the crossing')],
  [82, tr('Kasia myli skręt w prawo', 'Kasia misses the right turn')],
  [749, tr('Asia wrzuca jedynkę zamiast trójki', 'Asia finds first gear instead of third')],
  [582, tr('Zjazd z ronda na Świętochłowice', 'The roundabout exit to Świętochłowice')],
] as const;
for (const [t, description] of examples) {
  const link = document.createElement('a');
  link.href = 'https://www.youtube.com/watch?v=weAr1OScr-M&t=' + t + 's';
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + ' · ' + description + ' ↗';
  el('clips').append(link);
}
for (const key of ['pl', 'en']) {
  el(key).ariaPressed = String(key === document.documentElement.lang);
  el(key).onclick = () => {
    if (key !== document.documentElement.lang) chooseLanguage(key);
  };
}
for (let i = 0; i < 5; i++) el('meter').append(document.createElement('i'));

let audio: AudioContext | undefined;
let voice: Voice | undefined;
let muted = false;
function sound(effect: 'good' | 'bad' | 'engine' | 'finish' | 'brake') {
  if (!audio || muted) return;
  const notes = {
    good: [660, 880],
    bad: [175, 117],
    engine: [130, 196, 262],
    finish: [330, 415, 494, 660, 988],
    brake: [294, 220, 165],
  }[effect];
  for (const [i, hz] of notes.entries()) {
    const s = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + i * 0.085;
    s.type = 'square';
    s.frequency.value = hz;
    gain.gain.setValueAtTime(0.034, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    s.connect(gain).connect(audio.destination);
    s.start(t);
    s.stop(t + 0.18);
  }
}
function speaker() {
  el('sound').ariaPressed = String(!muted);
  label('sound', muted ? tr('Włącz dźwięk', 'Unmute') : tr('Wycisz', 'Mute'));
}
speaker();
el('sound').onclick = () => {
  muted = !muted;
  speaker();
  if (!muted) {
    audio ??= new AudioContext();
    void audio.resume();
    sound('good');
  }
};

function show(next: string) {
  screen = next;
  for (const id of ['home', 'loading', 'play', 'finish']) el(id).hidden = next !== id;
  el('languages').hidden = next !== 'home';
  el('exit').hidden = next === 'home' || next === 'loading';
  el('help').hidden = next === 'loading';
  clearTimeout(idleTimeout);
}
function home() {
  voice?.close();
  game = new Race();
  paused = false;
  show('home');
}
for (const b of document.querySelectorAll<HTMLButtonElement>('.back')) {
  b.textContent = tr('Wróć do menu', 'Back to menu');
  b.onclick = home;
}
el('exit').onclick = home;
el('guide').onclick = el('help').onclick = () => instructions.showModal();
el('close').onclick = el('dismiss').onclick = () => instructions.close();
instructions.addEventListener('click', (e) => {
  if (e.target !== instructions) return;
  const r = instructions.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    instructions.close();
});

function fail(text: string) {
  voice?.close();
  show('loading');
  document.querySelector<HTMLElement>('.loader')!.hidden = true;
  set('status', tr('Mikrofon nie działa', 'Mic unavailable'));
  set('notice', text);
}
function resetIdleTimer() {
  clearTimeout(idleTimeout);
  idleTimeout = window.setTimeout(home, 120000);
}
function ready() {
  paused = false;
  lastWord = '';
  feedbackUntil = 0;
  game = new Race();
  game.onSound = sound;
  show('play');
  resetIdleTimer();
}
function respond(word: Command) {
  if (instructions.open || document.hidden) return;
  if (screen === 'finish' && word === 'powtórka') {
    ready();
    game.command('gaz');
    return;
  }
  if (screen !== 'play') return;
  resetIdleTimer();
  lastWord = commands[word];
  feedbackUntil = performance.now() + 1200;
  if (word === 'pauza') {
    paused = true;
    return;
  }
  if (word === 'wznów') {
    paused = false;
    return;
  }
  if (paused) return;
  game.command(word);
}
el('start').onclick = async () => {
  show('loading');
  set('status', tr('Włącz mikrofon', 'Enable microphone'));
  set(
    'notice',
    tr(
      'Zezwól na dostęp do mikrofonu. Głos zostaje na urządzeniu.',
      'Allow microphone access in your browser. Your voice stays on this device.',
    ),
  );
  document.querySelector<HTMLElement>('.loader')!.hidden = false;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    voice ??= new Voice(audio, respond, fail);
    const ok = await voice.open(() => {
      set('status', tr('Rozgrzewamy silnik…', 'Warming up…'));
      set(
        'notice',
        tr(
          'Przygotowuję polskie komendy. Przy pierwszym starcie pobiorę 51 MB.',
          'Setting up English commands. The first run downloads 39 MB.',
        ),
      );
    });
    if (ok) ready();
  } catch {
    fail(
      tr('Użyj nowszej przeglądarki z obsługą mikrofonu.', 'Use a current browser with microphone support.'),
    );
  }
};

function finish() {
  show('finish');
  let best = game.time;
  try {
    best = Math.min(Number(localStorage.getItem('driving-best')) || Infinity, best);
    localStorage.setItem('driving-best', String(best));
  } catch {
    /* Scores are optional. */
  }
  set('result', game.time < target ? tr('Zdane!', 'You passed!') : tr('Czas minął!', 'Out of time!'));
  set(
    'stats',
    format(game.time) +
      '  ·  ' +
      game.hits +
      '/5  ·  ' +
      tr('Kary', 'Penalties') +
      ' +' +
      game.penalty +
      ' s  ·  ' +
      tr('Rekord', 'Best') +
      ' ' +
      format(best),
  );
  set('retry', tr('Powiedz „jeszcze raz”', 'Say “again”'));
  idleTimeout = window.setTimeout(home, 60000);
}
function hud(now: number) {
  set('distance', Math.floor(game.distance) + ' / 800 m');
  set('timer', format(game.time));
  el('fill').style.width = (game.distance / length) * 100 + '%';
  const prompt = game.active;
  const subtitle =
    prompt && !game.waiting
      ? prompt.name + ' · ' + Math.ceil(prompt.at - game.distance) + ' m'
      : tr('Cel • poniżej 55 s', 'Target • under 55 s');
  set('event', paused ? tr('Pauza', 'Paused') : 'Asia  /  ' + subtitle);
  set('speech', paused ? tr('Wracamy na trasę?', 'Back to the race?') : game.speech);
  const hint = paused ? 'wznów' : game.hint;
  el('hint').classList.toggle('passive', !hint);
  set(
    'hint',
    hint
      ? tr('Powiedz „', 'Say “') + commands[hint] + '”'
      : game.waiting
        ? tr('Czekaj', 'Wait')
        : game.accepted
          ? '✓ ' + commands[game.active!.reply]
          : tr('Szybciej? „Gaz”', 'Faster? “Go”'),
  );
  set('speed', Math.round(game.speed * 3.6) + ' km/h');
  set('score', game.hits + ' / 5');
  set('hearing', now < feedbackUntil ? lastWord : tr('Słucham', 'Listening'));
  Array.from(el('meter').children).forEach((bar, i) => {
    (bar as HTMLElement).style.height = 4 + (voice?.level ?? 0) * (24 - 6 * Math.abs(i - 2)) + 'px';
  });
}
let last = 0;
function frame(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000);
  if (dt >= (screen === 'play' ? 1 / 60 - 0.001 : 1 / 15 - 0.001) || last === 0) {
    last = now;
    if (screen === 'play') {
      if (!paused && !instructions.open) game.tick(dt);
      hud(now);
      if (game.finished) finish();
    }
    scene.draw(game, reduced.matches ? 0 : now);
  }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'play' && game.started) paused = true;
});
window.addEventListener('pagehide', home);
window.addEventListener('resize', () => scene.resize());
document.fonts.ready.then(() => scene.resize());
requestAnimationFrame(frame);
