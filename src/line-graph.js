(() => {
  const { pretty } = SATMath;
  const size = 352;
  const span = 5.5;
  const padding = 20;
  const scale = (size - 2 * padding) / (2 * span);
  const center = size / 2;

  function drawLineGraph(canvas, { points }, showSteps = false) {
    const style = getComputedStyle(canvas);
    const color = token => style.getPropertyValue(token).trim();
    const [[x1, y1], [x2, y2]] = points;
    const x = value => center + value * scale;
    const y = value => center - value * scale;
    const density = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = canvas.height = Math.round(size * density);
    canvas.setAttribute('aria-label',
      `Coordinate graph of a line through (${pretty(x1)}, ${pretty(y1)}) and (${pretty(x2)}, ${pretty(y2)}).`);

    const ctx = canvas.getContext('2d');
    const ratio = canvas.width / size;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    function segment(left, top, right, bottom) {
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(right, bottom);
      ctx.stroke();
    }

    ctx.strokeStyle = color('--line');
    for (let i = -5; i <= 5; i++) {
      segment(x(i), y(span), x(i), y(-span));
      segment(x(-span), y(i), x(span), y(i));
    }

    ctx.strokeStyle = color('--muted');
    ctx.lineWidth = 1.25;
    segment(x(-span), y(0), x(span), y(0));
    segment(x(0), y(-span), x(0), y(span));
    const slope = (y2 - y1) / (x2 - x1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(padding, padding, size - 2 * padding, size - 2 * padding);
    ctx.clip();
    ctx.strokeStyle = color('--accent');
    ctx.lineWidth = 2.5;
    segment(x(-span), y(y1 + slope * (-span - x1)), x(span), y(y1 + slope * (span - x1)));
    if (showSteps && y1 !== y2) {
      ctx.strokeStyle = color('--graph-steps');
      ctx.setLineDash([4, 4]);
      segment(x(x1), y(y1), x(x2), y(y1));
      segment(x(x2), y(y1), x(x2), y(y2));
    }
    ctx.restore();

    function label(text, left, top) {
      ctx.strokeText(text, left, top);
      ctx.fillText(text, left, top);
    }

    ctx.fillStyle = color('--ink');
    ctx.strokeStyle = color('--paper');
    ctx.lineWidth = 3;
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = -5; i <= 5; i++) label(pretty(i), x(i || -.35), y(0) + 7);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = -5; i <= 5; i++) {
      if (i !== 0) label(pretty(i), x(0) - 8, y(i));
    }
    ctx.font = 'italic 15px Georgia, serif';
    label('x', x(span) + 12, y(0));
    label('y', x(0) + 4, y(span) - 9);

    for (const [px, py] of points) {
      ctx.beginPath();
      ctx.arc(x(px), y(py), 5.2, 0, 2 * Math.PI);
      ctx.fillStyle = color('--accent');
      ctx.fill();
      ctx.strokeStyle = color('--paper');
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
  }

  SATMath.drawLineGraph = drawLineGraph;
})();
