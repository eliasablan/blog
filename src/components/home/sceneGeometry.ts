// Marea spans its viewport. Núcleo keeps a square coordinate system.
const { sin, cos, PI } = Math;
export const waveRows = 42;
export const coreRings = 148;

export function wavePath(row: number, time: number) {
  const v = row / (waveRows - 1);
  const points = [];
  for (let i = 0; i <= 96; i++) {
    const u = i / 96;
    const ripple =
      0.165 * sin(6.9 * u + time * 0.36 + v * 2.7) +
      0.09 * sin(11 * u - time * 0.24 - v * 3) +
      0.04 * cos(17 * u + v * 1.7 + time * 0.2);
    points.push(
      `${10 * i},${(300 * (0.5 + (v - 0.5) * 0.32 + ripple)).toFixed(2)}`,
    );
  }
  return "M" + points.join(" ");
}

export function coreRing(index: number, time: number) {
  const a = (index / coreRings) * 2 * PI;
  const turn = time * 0.12;
  const tilt = 0.68 + 0.22 * sin(time * 0.2);
  const phase = 3 * a + turn;
  const radius = 30.4 * (0.95 + 0.16 * cos(phase));
  const z = 0.42 * sin(phase);
  const angle = a + turn;
  const x = radius * cos(angle);
  const y = radius * sin(angle) * cos(tilt) - 30.4 * z * sin(tilt);
  const rotation = ((angle + 0.55 * sin(phase)) * 180) / PI;
  return {
    transform: `translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${rotation.toFixed(2)})`,
    ry: (30.4 * (0.055 + 0.29 * Math.abs(cos(angle + tilt)))).toFixed(3),
    opacity: (0.5 + 0.3 * (sin(angle) * sin(tilt) + z * cos(tilt))).toFixed(3),
  };
}
