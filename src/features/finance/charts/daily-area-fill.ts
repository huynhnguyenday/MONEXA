import { LineElement, type Plugin } from 'chart.js';

/** Fade relative to the curve, so low daily values retain the same shading. */
export const dailyAreaFill: Plugin<'line'> = {
  id: 'dailyAreaFill',
  beforeDatasetDraw(chart, { index, meta }) {
    if (index !== 0 || !(meta.dataset instanceof LineElement)) return;
    const { ctx, chartArea, scales } = chart;
    const baseline = scales.y.getPixelForValue(0);
    const line = meta.dataset;
    line.updateControlPoints(chartArea, 'x');
    ctx.save();
    ctx.beginPath();
    ctx.rect(chartArea.left, chartArea.top, chartArea.width, chartArea.height);
    ctx.clip();
    // One physical pixel per strip follows Chart.js's interpolated monotone curve.
    const step = 1 / chart.currentDevicePixelRatio;
    for (let x = chartArea.left; x < chartArea.right; x += step) {
      const point = line.interpolate({ x: x + step / 2, y: 0 }, 'x');
      if (!point || Array.isArray(point) || point.y === null || !Number.isFinite(point.y)) continue;
      const height = baseline - point.y;
      if (height <= 0) continue;
      const gradient = ctx.createLinearGradient(0, point.y, 0, baseline);
      gradient.addColorStop(0, `rgba(29, 78, 216, ${0.55 / 3})`);
      gradient.addColorStop(0.35, `rgba(29, 78, 216, ${0.22 / 3})`);
      gradient.addColorStop(0.7, 'rgba(29, 78, 216, 0)');
      gradient.addColorStop(1, 'rgba(29, 78, 216, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(x, point.y, step, height);
    }
    ctx.restore();
  },
};
