import { Dynamics, clamp, wrap, smooth, curve } from './dynamics.js';
const { sin, PI } = Math;
const bow = [0,0,.14,.15,.38,1,.6,.65,1,0];
const glance = [0,0,.17,-8,.46,100,.62,108,.9,15,1,0];
const spin = [0,0,.13,-10,.34,65,.58,235,.83,350,1,360];
const glanceHead = [0,0,.18,16,.48,5,.68,-12,1,0];
const spinHead = [0,0,.16,15,.42,6,.7,-8,1,0];
const lift = [0,0,.2,.4,.45,1,.7,.65,1,0];
const spinLean = [0,0,.2,-5,.42,9,.68,-6,1,0];

export class Motion {
  chain = new Dynamics();
  time = 0; yaw = 0; tilt = 0; speed = 0; cursor = 0; look = 0;
  action = 'idle'; elapsed = 0; startYaw = 0;
  x = 0; y = 0; previousX = 0; dragging = false;
  start(action) {
    this.action = action;
    this.elapsed = 0;
    this.startYaw = wrap(this.yaw);
  }
  step(dt, reduced) {
    this.time += dt;
    this.elapsed += dt;
    const duration = { happy: 3, orbit: 5, turn: 4 }[this.action] ?? 1;
    const p = Math.min(1, this.elapsed / duration);
    const orbit = this.action === 'orbit' && !reduced;
    const turn = this.action === 'turn' && !reduced;
    this.greet = this.action === 'happy' && !reduced ? curve(p, bow) : 0;
    this.flourish = orbit ? curve(p, lift) : 0;
    const speed = dt > 0 ? (this.x - this.previousX) / dt : 0;
    this.previousX = this.x;
    this.speed += (speed - this.speed) * Math.min(1, dt * 8);
    this.look += ((this.dragging ? 0 : this.cursor) - this.look) * (1 - Math.exp(-dt * 16));
    let target = this.dragging ? clamp(this.speed * .11, -72, 72) : this.look * 14;
    if (this.action === 'happy') target = this.startYaw * (1 - smooth(p));
    if (turn || orbit) this.yaw = this.startYaw + curve(p, orbit ? spin : glance);
    else this.yaw = wrap(this.yaw) + wrap(target - this.yaw) * (1 - Math.exp(-dt * 5));
    this.tilt += (clamp(-this.speed * .018, -16, 16) - this.tilt) * (1 - Math.exp(-dt * 7));
    this.roll = this.tilt + (orbit ? curve(p, spinLean) : turn ? sin(p * 2 * PI) * 3 : 0);
    this.head = turn || orbit ? curve(p, orbit ? spinHead : glanceHead) : this.look * 5;
    this.float = reduced ? sin(this.time * .7) * .009 : sin(this.time * 1.6) * .018 + this.flourish * .065 + this.greet * .009;
    this.sway = orbit ? sin(p * 2 * PI) * .025 : 0;
    this.phase = reduced ? 0 : this.time;
    this.orbitWave = this.flourish * sin(p * 2 * PI);
    this.progress = p;
    if (reduced) {
      this.speed = this.head = this.roll = this.tilt = this.yaw = this.sway = 0;
      if (!this.wasReduced) this.chain = new Dynamics();
      this.start('idle');
    } else this.chain.update(dt, this.speed, this.yaw);
    this.wasReduced = reduced;
    if (p >= 1 && this.action !== 'idle') this.start('idle');
  }
  pose(name, segment, side, out) {
    let open = 0, pitch = 0, look = 0;
    const t = this.phase, g = this.greet, f = this.flourish;
    const drag = clamp(this.speed / 700, -1, 1);
    let link = 0, follow = 0;
    if (name.includes('Head')) {
      pitch = sin(t * 1.5) + 6 * g;
      look = this.head;
    } else if (name.includes('EarA')) {
      open = side * (segment === 1 ? 9 + sin(t*1.6-.35)*1.5 + 3*g : 1 + sin(t*1.6-.8));
      pitch = 1.5*g; follow = .1;
    } else if (name.includes('EarB')) open = side * sin(t*1.6-.7)*1.5;
    else if (name.includes('EarC')) {
      open = side * ([9,6,12][segment-1] + sin(t*1.6-segment*.5)*2 - 3*g - 5*f);
      pitch = sin(t*1.6-segment*.55)*1.5 + drag*segment*2;
      link = segment-1; follow = [.55,.40,.30][link];
    } else if (name.includes('ArmA')) open = side*(sin(t*1.6-.5)*2 - 4*g - 6*f);
    else if (name.includes('Cape')) pitch = sin(t*1.6-.8)*2;
    else if (name.includes('BowA') && !name.endsWith('_M')) {
      pitch = sin(t*1.7-segment*.55)*2.5 + drag*2;
      open = side*sin(t*1.35-segment*.5)*1.8 + f*sin(this.progress*2*PI-segment*.30)*3;
      link = segment-1; follow = .22;
    }
    out[0] = open + this.chain.bend.value[link]*follow;
    out[1] = pitch + this.chain.depth.value[link]*follow;
    out[2] = look + this.chain.twist.value[link]*follow;
  }
}
