/**
 * Zero-dependency PCM RMS silence detector & CMX 3600 .EDL / Audacity label generator.
 * Companion open-source reference for https://removesilencefromaudio.com/
 */

export function secondsToTimecode(seconds, fps = 30) {
  const totalFrames = Math.max(0, Math.round(seconds * fps));
  const ff = totalFrames % fps;
  const totalSec = Math.floor(totalFrames / fps);
  const ss = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
}

/** Detect kept speech segments from mono Float32Array PCM samples */
export function detectSpeechSegments(samples, sampleRate, options = {}) {
  const {
    thresholdDb = -35,
    minSilenceSec = 0.4,
    paddingSec = 0.1,
    windowMs = 20,
  } = options;
  const winSize = Math.max(1, Math.floor((sampleRate * windowMs) / 1000));
  const duration = samples.length / sampleRate;
  const silentRuns = [];
  let runStart = null;

  for (let i = 0; i < samples.length; i += winSize) {
    let sumSq = 0;
    const end = Math.min(samples.length, i + winSize);
    for (let j = i; j < end; j++) sumSq += samples[j] * samples[j];
    const rms = Math.sqrt(sumSq / Math.max(1, end - i));
    const db = rms > 0 ? 20 * Math.log10(rms) : -120;
    const t = i / sampleRate;
    if (db < thresholdDb) {
      if (runStart === null) runStart = t;
    } else if (runStart !== null) {
      if (t - runStart >= minSilenceSec) silentRuns.push([runStart, t]);
      runStart = null;
    }
  }
  if (runStart !== null && duration - runStart >= minSilenceSec) {
    silentRuns.push([runStart, duration]);
  }

  const keep = [];
  let cursor = 0;
  for (const [sStart, sEnd] of silentRuns) {
    // No padding at the file edges: a leading/trailing silence run is cut entirely.
    const cutStart = sStart <= 0 ? 0 : Math.min(duration, sStart + paddingSec);
    const cutEnd = sEnd >= duration ? duration : Math.max(cutStart, sEnd - paddingSec);
    if (cutStart > cursor) keep.push({ start: cursor, end: cutStart });
    cursor = Math.max(cursor, cutEnd);
  }
  if (cursor < duration) keep.push({ start: cursor, end: duration });
  return keep;
}

/** Format kept speech segments into a CMX 3600 .EDL string */
export function buildCmx3600Edl(segments, { title = "SPEECH_CLEANUP", fps = 30, reel = "AX" } = {}) {
  const lines = [`TITLE: ${title}`, "FCM: NON-DROP FRAME", ""];
  let recCursor = 0;
  segments.forEach((seg, idx) => {
    const num = String(idx + 1).padStart(3, "0");
    const dur = Math.max(0, seg.end - seg.start);
    const srcIn = secondsToTimecode(seg.start, fps);
    const srcOut = secondsToTimecode(seg.end, fps);
    const recIn = secondsToTimecode(recCursor, fps);
    const recOut = secondsToTimecode(recCursor + dur, fps);
    lines.push(`${num}  ${reel.padEnd(8, " ")} A     C        ${srcIn} ${srcOut} ${recIn} ${recOut}`);
    recCursor += dur;
  });
  return lines.join("\n") + "\n";
}

/** Format kept speech segments as Audacity label track (.txt) */
export function buildAudacityLabels(segments) {
  return segments.map((s, i) => `${s.start.toFixed(6)}\t${s.end.toFixed(6)}\tKeep_${i + 1}`).join("\n") + "\n";
}
