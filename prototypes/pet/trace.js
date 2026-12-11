// The spring integrator and this time axis both use simulation seconds.
export function makeTrace(canvas, showState) {
  const ctx = canvas.getContext('2d');
  const colors = getComputedStyle(canvas);
  const rootColor = colors.getPropertyValue('--root');
  const tipColor = colors.getPropertyValue('--tip');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const span = 4;
  let samples = [], width = 0, height = 0, following = false;
  function preferenceChanged() {
    following = false;
    showState(reduced.matches ? 'paused' : samples.length ? 'held' : 'waiting');
  }
  reduced.addEventListener('change', preferenceChanged);
  preferenceChanged();

  function paint() {
    ctx.clearRect(0, 0, width, height);
    const y = angle => height / 2 - angle / 24 * (height / 2 - 4);
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    for (const angle of [-24, 0, 24]) {
      ctx.strokeStyle = angle ? '#d1d5df' : '#adb3c4';
      ctx.beginPath();
      ctx.moveTo(0, y(angle));
      ctx.lineTo(width, y(angle));
      ctx.stroke();
    }
    if (!samples.length) return;
    const end = samples.at(-1).time;
    function line(key, color, dash) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash(dash);
      for (const point of samples) ctx.lineTo(width * (1 - (end - point.time) / span), y(point[key]));
      ctx.stroke();
    }
    line('root', rootColor, []);
    line('tip', tipColor, [5, 3]);
  }
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  }).observe(canvas);
  return motion => {
    if (reduced.matches) return;
    const bends = motion.chain.bend.value;
    if (!motion.dragging && !following) return;
    const previous = samples.at(-1);
    if (previous && motion.time - previous.time < 1 / 30 - 0.001) return;
    // Never join separate gestures across an interval we did not sample.
    if (!following) samples = [];
    samples.push({time: motion.time, root: bends[0], tip: bends[5]});
    while (samples.length > 1 && samples[1].time < motion.time - span) samples.shift();
    paint();
    following = motion.dragging || Math.abs(motion.speed) > 0.1 ||
      bends.some(angle => Math.abs(angle) > 0.02) ||
      motion.chain.bend.velocity.some(rate => Math.abs(rate) > 0.1);
    showState(motion.dragging ? 'dragging' : following ? 'settling' : 'held');
  };
}
