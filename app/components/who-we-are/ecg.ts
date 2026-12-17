/** A heartbeat trace with one beat centred over each of `beats` equal columns. */

const WIDTH = 1200;
const HEIGHT = 122;
const BASE = 76;

/** One heartbeat as [x, y] offsets from the middle of its column: P wave, QRS spike, T wave. */
const BEAT: Array<[number, number]> = [
  [-70, 0], [-58, -10], [-46, 0], [-22, 0], [-12, 11], [0, -62], [12, 42], [22, 0], [52, 0], [70, -14], [88, 0],
];

export function buildEcg(beats: number) {
  const column = WIDTH / beats;
  const points: Array<[number, number]> = [[0, BASE]];
  for (let i = 0; i < beats; i++) {
    const centre = column * (i + 0.5);
    BEAT.forEach(([dx, dy]) => points.push([centre + dx, BASE + dy]));
  }
  points.push([WIDTH, BASE]);
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return { width: WIDTH, height: HEIGHT, d };
}
