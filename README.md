# Backseat driver · Nauka jazdy / Driving School

[Play in English](https://bkotrys.github.io/advent-of-slop-14-backseat-driver/?lang=en) · [Zagraj po polsku](https://bkotrys.github.io/advent-of-slop-14-backseat-driver/?lang=pl) · [Advent of AI Slop, day 14](https://advent-of-slop.quesma.com/day/14/)

You’re the driving instructor. Get Asia through 800 metres in under 55 seconds. Each missed maneuver adds five seconds. Choose a language, enable the microphone and say **go** or **gaz**. Once you start, the entire race runs on voice commands.

| English | Polski |
| --- | --- |
| Go / brake | Gaz / hamuj |
| Left / right | Lewo / prawo |
| Third gear | Trójka |
| Pause / resume | Pauza / dalej |
| Again | Jeszcze raz |

## Sources

The route combines five moments from [Polská autoškola, uploaded by DonPedro](https://www.youtube.com/watch?v=weAr1OScr-M). They come from different lessons. In the game one learner encounters them all.

- [0:04](https://www.youtube.com/watch?v=weAr1OScr-M&t=4s) Benek heads into oncoming traffic.
- [0:27](https://www.youtube.com/watch?v=weAr1OScr-M&t=27s) Basia needs a warning at a pedestrian crossing.
- [1:22](https://www.youtube.com/watch?v=weAr1OScr-M&t=82s) Kasia gets confused over a right turn.
- [12:29](https://www.youtube.com/watch?v=weAr1OScr-M&t=749s) Asia tries to shift from second to third and finds first.
- [9:42](https://www.youtube.com/watch?v=weAr1OScr-M&t=582s) The instructor calls out the roundabout exit toward Świętochłowice.

The pixel art, dialogue and synthesized sound effects are original. No footage or audio from the video is included.

- [Vosk Browser](https://github.com/ccoreilly/vosk-browser) runs [Vosk’s small Polish and US English models](https://alphacephei.com/vosk/models) under [Apache 2.0](public/apache-2.0.txt). The selected model downloads on first use (Polish 51 MB, English 39 MB). Microphone audio stays in the browser.
- [Jersey 10](https://fontsource.org/fonts/jersey-10) and [Space Grotesk](https://fontsource.org/fonts/space-grotesk) are served locally under the SIL Open Font License.

## How it was made

Built with GPT-6 in Codex from the [Advent template](https://github.com/QuesmaOrg/advent-of-slop-template), using TypeScript, Canvas and Web Audio. At the end of local testing the Codex session recorded approximately 131,000 uncached input tokens and 40,500 output tokens, plus 8.84 million cached input tokens.

Use the Node version in `.nvmrc`, pnpm and Python 3. Run `pnpm install`, then `pnpm dev` for localhost or `pnpm build` for the static site. The first run downloads both models, checks their SHA-256 digests and repacks them for the browser. Pushes to `main` deploy via GitHub Actions.
