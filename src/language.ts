let saved: string | null = null;
try {
  saved = localStorage.getItem('driving-language');
} catch {
  /* Private browsing. */
}
export const english =
  (new URLSearchParams(location.search).get('lang') ?? saved ?? navigator.language.slice(0, 2)) !== 'pl';
export const tr = (pl: string, en: string) => (english ? en : pl);
export const modelName = tr('vosk-model-small-pl-0.22', 'vosk-model-small-en-us-0.15');

export const commands = {
  gaz: tr('gaz', 'go'),
  hamuj: tr('hamuj', 'brake'),
  prawo: tr('prawo', 'right'),
  lewo: tr('lewo', 'left'),
  trójka: tr('trójka', 'third gear'),
  pauza: tr('pauza', 'pause'),
  wznów: tr('dalej', 'resume'),
  powtórka: tr('jeszcze raz', 'again'),
};
export function chooseLanguage(language: string) {
  try {
    localStorage.setItem('driving-language', language);
  } catch {
    /* URL also works without storage. */
  }
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  location.replace(url.href);
}
