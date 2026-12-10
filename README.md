# WebAudio Silence Detector & CMX 3600 `.EDL` Kit (`webaudio-cmx3600-edl-kit`)

Zero-dependency JavaScript/ESM toolkit for detecting dead air in PCM `Float32Array` audio buffers (20 ms RMS windowing with pre/post padding) and exporting **non-destructive CMX 3600 `.EDL`** timelines for Premiere Pro / DaVinci Resolve plus **Audacity label tracks**.

> Full zero-upload browser audio & video cleanup suite powered by this architecture:
> - **[RemoveSilenceFromAudio — Browser Silence Remover & Interactive Waveform Editor](https://removesilencefromaudio.com/)**
> - **[Reverb Remover (Untreated Room Echo Reduction)](https://removesilencefromaudio.com/reverb-remover)**
> - **[Remove Background Noise from Video (MP4/MOV Fan & Street Hum)](https://removesilencefromaudio.com/remove-background-noise-from-video)**
> - **[Remove Cough and Breath from Audio](https://removesilencefromaudio.com/remove-cough-and-breath-from-audio)**

## Interactive Demo (GitHub Pages)
Try the live CMX 3600 `.EDL` & timecode generator at: https://liuyan-wjy.github.io/webaudio-cmx3600-edl-kit/

## Quick Usage
```js
import { detectSpeechSegments, buildCmx3600Edl } from "./index.mjs";

const keep = detectSpeechSegments(pcmFloat32, 48000, {
  thresholdDb: -35,
  minSilenceSec: 0.45,
  paddingSec: 0.1,
});
console.log(buildCmx3600Edl(keep, { title: "EPISODE_42", fps: 30 }));
```

## Run Tests
```bash
node test.mjs
```

## License
MIT
