// Port of AppendageDynamics.Update / Advance, in degrees and seconds.
export const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export const wrap = x => ((x % 360 + 540) % 360) - 180;
export const smooth = x => x * x * (3 - 2 * x);
export function curve(p, keys) {
  for (let i = 2; i < keys.length; i += 2) {
    if (p <= keys[i]) {
      const u = smooth(clamp((p - keys[i - 2]) / (keys[i] - keys[i - 2]), 0, 1));
      return keys[i - 1] + u * (keys[i + 1] - keys[i - 1]);
    }
  }
  return keys.at(-1);
}
class Chain {
  value = new Float64Array(6);
  velocity = new Float64Array(6);
  advance(target, dt, limit) {
    for (let i = 5; i >= 0; i--) {
      const f = 13 - i * .9;
      const drive = i ? this.value[i - 1] : target;
      this.velocity[i] += ((drive - this.value[i]) * f * f - 1.28 * f * this.velocity[i]) * dt;
      this.value[i] += this.velocity[i] * dt;
      if (Math.abs(this.value[i]) > limit) {
        this.value[i] = clamp(this.value[i], -limit, limit);
        this.velocity[i] *= .25;
      }
    }
  }
}
export class Dynamics {
  bend = new Chain();
  depth = new Chain();
  twist = new Chain();
  speed = 0;
  yaw = 0;
  update(dt, speed, yaw) {
    if (dt <= 0) return;
    dt = Math.min(dt, .08);
    const accel = clamp((speed - this.speed) / dt, -4000, 4000);
    const rate = clamp(wrap(yaw - this.yaw), -90, 90) / dt;
    this.speed = speed;
    this.yaw = yaw;
    const wind = clamp(speed * .026 + accel * .001, -20, 20);
    const angle = yaw * Math.PI / 180;
    const steps = Math.ceil(dt / .008);
    for (let i = 0; i < steps; i++) {
      this.bend.advance(wind * Math.cos(angle), dt / steps, 24);
      this.depth.advance(wind * Math.sin(angle), dt / steps, 24);
      this.twist.advance(clamp(-rate * .11, -27, 27), dt / steps, 31);
    }
  }
}
