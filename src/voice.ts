import type { KaldiRecognizer, Model } from 'vosk-browser';
import type { Command } from './race';
import { english, modelName, tr } from './language';

const words: Record<string, Command> = english
  ? {
      go: 'gaz',
      gas: 'gaz',
      start: 'gaz',
      drive: 'gaz',
      brake: 'hamuj',
      stop: 'hamuj',
      left: 'lewo',
      right: 'prawo',
      third: 'trójka',
      gear: 'trójka',
      three: 'trójka',
      pause: 'pauza',
      resume: 'wznów',
      again: 'powtórka',
      restart: 'powtórka',
    }
  : {
      gaz: 'gaz',
      jedź: 'gaz',
      start: 'gaz',
      hamuj: 'hamuj',
      stop: 'hamuj',
      stój: 'hamuj',
      lewo: 'lewo',
      prawo: 'prawo',
      trójka: 'trójka',
      trzy: 'trójka',
      pauza: 'pauza',
      dalej: 'wznów',
      raz: 'powtórka',
      powtórka: 'powtórka',
    };
const grammar = JSON.stringify([
  ...Object.keys(words),
  tr('jeszcze raz', 'third gear'),
  tr('w lewo', 'turn left'),
  tr('w prawo', 'turn right'),
  '[unk]',
]);

export class Voice {
  private stream?: MediaStream;
  private recognizer?: KaldiRecognizer;
  private model?: Model;
  private node?: AudioWorkletNode;
  private worklet?: Promise<void>;
  private session = 0;
  level = 0;
  constructor(
    private audio: AudioContext,
    private onCommand: (command: Command) => void,
    private onError: (text: string) => void,
  ) {}
  async open(loading: () => void) {
    const session = ++this.session;
    if (!navigator.mediaDevices?.getUserMedia || !this.audio.audioWorklet) {
      this.onError(
        tr('Otwórz grę przez HTTPS w aktualnej przeglądarce.', 'Use a current browser over HTTPS.'),
      );
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
    } catch (error) {
      if (session !== this.session) return;
      const denied = error instanceof DOMException && error.name === 'NotAllowedError';
      this.onError(
        denied
          ? tr(
              'Zezwól tej stronie na dostęp do mikrofonu w ustawieniach przeglądarki i spróbuj ponownie.',
              'Allow microphone access for this site in your browser settings, then try again.',
            )
          : tr(
              'Podłącz mikrofon i sprawdź, czy inna aplikacja go nie blokuje.',
              'Connect a microphone and check that another app isn’t blocking it.',
            ),
      );
      return;
    }
    if (session !== this.session) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    this.stream = stream;
    const lost = () =>
      this.onError(
        tr('Utracono połączenie z mikrofonem. Spróbuj ponownie.', 'Microphone disconnected. Try again.'),
      );
    stream.getAudioTracks()[0]!.onended = lost;
    loading();
    try {
      this.worklet ??= this.audio.audioWorklet.addModule('./capture.js');
      await this.worklet;
      const { Model } = await import('vosk-browser');
      if (session !== this.session) return;
      if (!this.model?.ready) {
        const model = (this.model = new Model(new URL('./' + modelName + '.tar.gz', location.href).href, -2));
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Model timed out')), 120000);
          model.on('load', (event) => {
            clearTimeout(timeout);
            if (event.event === 'load' && event.result) resolve();
            else reject(event);
          });
          model.on('error', (event) => {
            clearTimeout(timeout);
            reject(event);
          });
        });
      }
      if (session !== this.session) return;
      const recognizer = (this.recognizer = new this.model.KaldiRecognizer(this.audio.sampleRate, grammar));
      let last = '';
      function commandFor(text: string) {
        return text
          .split(' ')
          .map((word) => words[word])
          .filter(Boolean)
          .at(-1);
      }
      // Act on interim words for low latency, without repeating them on final delivery.
      const hear = (text: string, final = false) => {
        const command = commandFor(text);
        if (session === this.session && command && command !== last) this.onCommand(command);
        last = final ? '' : (command ?? last);
      };
      recognizer.on('partialresult', (m) => {
        if (m.event === 'partialresult') hear(m.result.partial);
      });
      recognizer.on('result', (m) => {
        if (m.event === 'result') hear(m.result.text, true);
      });
      recognizer.on('error', lost);
      const node = (this.node = new AudioWorkletNode(this.audio, 'capture'));
      node.port.onmessage = ({ data }: { data: Float32Array }) => {
        if (session !== this.session) return;
        this.level = Math.min(1, Math.sqrt(data.reduce((sum, n) => sum + n * n, 0) / data.length) * 14);
        recognizer.acceptWaveformFloat(data, this.audio.sampleRate);
      };
      this.audio.createMediaStreamSource(stream).connect(node).connect(this.audio.destination);
      return true;
    } catch (error) {
      if (session !== this.session) return;
      console.error(error);
      this.worklet = undefined;
      this.onError(
        tr(
          'Nie udało się uruchomić rozpoznawania mowy. Sprawdź połączenie i spróbuj ponownie.',
          'Voice recognition failed to load. Check your connection and try again.',
        ),
      );
    }
  }
  close() {
    this.session++;
    this.node?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.recognizer?.remove();
    this.recognizer = undefined;
    this.stream = undefined;
    this.node = undefined;
    if (!this.model?.ready) {
      this.model?.terminate();
      this.model = undefined;
    }
  }
}
