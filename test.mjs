import assert from "node:assert/strict";
import { detectSpeechSegments, buildCmx3600Edl, buildAudacityLabels, secondsToTimecode } from "./index.mjs";

assert.equal(secondsToTimecode(65.5, 30), "00:01:05:15");
const sr = 1000;
const pcm = new Float32Array(sr * 3);
// 0.0-1.0s speech, 1.0-2.0s silence, 2.0-3.0s speech
for (let i = 0; i < sr; i++) pcm[i] = 0.5 * Math.sin(i * 0.2);
for (let i = sr * 2; i < sr * 3; i++) pcm[i] = 0.5 * Math.sin(i * 0.2);

const segs = detectSpeechSegments(pcm, sr, { thresholdDb: -30, minSilenceSec: 0.4, paddingSec: 0.1 });
assert.equal(segs.length, 2);
const edl = buildCmx3600Edl(segs, { title: "PODCAST_TEST", fps: 30 });
assert.ok(edl.includes("TITLE: PODCAST_TEST") && edl.includes("001  AX"));
const labels = buildAudacityLabels(segs);
assert.ok(labels.includes("Keep_1") && labels.includes("Keep_2"));
console.log("ALL WEBAUDIO / CMX3600 EDL TESTS PASSED:", { segs, edlPreview: edl.trim() });
