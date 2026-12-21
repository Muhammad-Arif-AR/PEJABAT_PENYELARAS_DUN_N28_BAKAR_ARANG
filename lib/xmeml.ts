// Edit list for Premiere Pro and DaVinci Resolve: Final Cut Pro 7 XML ("xmeml"), which both
// import. One sequence with the clip's kept parts (after word cuts) as cuts on the source file,
// video and audio. The editor relinks the source by its file name. Framing and burned-in
// captions are not carried: those are the MP4's; the SRT goes alongside for captions.
import type { AspectRatio } from "./data/types.ts";

export const XML_FPS = 30; // the source frame rate is not stored; editors conform on relink

const DIMS: Record<AspectRatio, [number, number]> = { "9:16": [1080, 1920], "1:1": [1080, 1080], "16:9": [1920, 1080] };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fr = (ms: number) => Math.round((ms * XML_FPS) / 1000);

export function toXmeml(o: { title: string; fileName: string; sourceDurationMs: number; keep: Array<[number, number]>; aspect: AspectRatio }): string {
  const [w, h] = DIMS[o.aspect];
  const rate = `<rate><timebase>${XML_FPS}</timebase><ntsc>FALSE</ntsc></rate>`;
  const srcDur = fr(o.sourceDurationMs);
  const file = (first: boolean) => first
    ? `<file id="file-1"><name>${esc(o.fileName)}</name><pathurl>${esc(encodeURI(`file://localhost/${o.fileName}`))}</pathurl>${rate}<duration>${srcDur}</duration>`
      + `<media><video><samplecharacteristics><width>${w}</width><height>${h}</height></samplecharacteristics></video><audio><channelcount>2</channelcount></audio></media></file>`
    : `<file id="file-1"/>`;
  const items = (kind: "video" | "audio") => {
    let at = 0;
    return o.keep.map(([a, b], k) => {
      const len = fr(b) - fr(a);
      const item = `<clipitem id="${kind}-${k + 1}"><name>${esc(o.title)}</name><duration>${srcDur}</duration>${rate}`
        + `<start>${at}</start><end>${at + len}</end><in>${fr(a)}</in><out>${fr(b)}</out>${file(kind === "video" && k === 0)}`
        + (kind === "audio" ? `<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack>` : "")
        + `</clipitem>`;
      at += len;
      return item;
    });
  };
  const video = items("video");
  const total = o.keep.reduce((n, [a, b]) => n + fr(b) - fr(a), 0);
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml>
<xmeml version="4">
<sequence id="sequence-1"><name>${esc(o.title)}</name><duration>${total}</duration>${rate}
<media>
<video><format><samplecharacteristics>${rate}<width>${w}</width><height>${h}</height><pixelaspectratio>square</pixelaspectratio></samplecharacteristics></format>
<track>${video.join("")}</track></video>
<audio><track>${items("audio").join("")}</track></audio>
</media>
</sequence>
</xmeml>
`;
}
