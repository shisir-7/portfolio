// Adapted from Codrops MorphingBackgroundShapes (demo1.js).
// Zero-dependency vanilla JS morphing of the exact 8-curve organic SVG shapes
// driven smoothly by scroll position across page sections.

(() => {
  const SHAPE_CONFIGS = [
    {
      coords: [
        262.9,252.2, 210.1,338.2, 212.6,487.6, 288.8,553.9,
        372.2,626.5, 511.2,517.8, 620.3,536.3,
        750.6,558.4, 860.3,723.0, 987.3,686.5,
        1089.0,657.3, 1168.0,534.7, 1173.0,429.2,
        1178.0,313.7, 1096.0,189.1, 995.1,130.7,
        852.1,47.07, 658.8,78.95, 498.1,119.2,
        410.7,141.1, 322.6,154.8, 262.9,252.2
      ],
      tx: 160, ty: -120, scaleX: 1.18, scaleY: 1.05, rotate: -6
    },
    {
      coords: [
        415.6,206.3, 407.4,286.6, 438.1,373.6, 496.2,454.8,
        554.3,536.1, 497.0,597.2, 579.7,685.7,
        662.4,774.1, 834.3,731.7, 898.5,653.4,
        962.3,575.0, 967.1,486.0, 937.7,370.0,
        909.3,253.9, 937.7,201.5, 833.4,105.4,
        729.3,9.338, 602.2,13.73, 530.6,41.91,
        459.0,70.08, 423.9,126.1, 415.6,206.3
      ],
      tx: -120, ty: -40, scaleX: 1.08, scaleY: 1.28, rotate: 12
    },
    {
      coords: [
        383.8,163.4, 335.8,352.3, 591.6,317.1, 608.7,420.8,
        625.8,524.5, 580.5,626.0, 647.3,688.0,
        714.0,750.0, 837.1,760.5, 940.9,661.5,
        1044.0,562.3, 1041.0,455.8, 975.8,393.6,
        909.8,331.5, 854.2,365.4, 784.4,328.1,
        714.6,290.8, 771.9,245.2, 733.1,132.4,
        694.2,19.52, 431.9,-25.48, 383.8,163.4
      ],
      tx: 190, ty: 80, scaleX: 1.12, scaleY: 1.16, rotate: -18
    },
    {
      coords: [
        247.6,239.6, 174.3,404.5, 245.5,601.9, 358.5,624.3,
        471.5,646.6, 569.1,611.6, 659.7,655.7,
        750.4,699.7, 1068.0,687.6, 1153.0,534.4,
        1237.0,381.1, 1114.0,328.4, 1127.0,227.4,
        1140.0,126.3, 1016.0,51.08, 924.6,116.8,
        833.8,182.5, 928.4,393.8, 706.8,283.5,
        485.2,173.1, 320.8,74.68, 247.6,239.6
      ],
      tx: -160, ty: -30, scaleX: 1.38, scaleY: 1.24, rotate: 8
    },
    {
      coords: [
        262.9,252.2, 210.1,338.2, 273.3,400.5, 298.5,520.0,
        323.7,639.6, 511.2,537.2, 620.3,555.7,
        750.6,577.8, 872.2,707.4, 987.3,686.5,
        1102.0,665.6, 1218.0,547.8, 1173.0,429.2,
        1128.0,310.6, 1096.0,189.1, 995.1,130.7,
        852.1,47.07, 658.8,78.95, 498.1,119.2,
        410.7,141.1, 322.6,154.8, 262.9,252.2
      ],
      tx: 40, ty: 100, scaleX: 1.85, scaleY: 1.55, rotate: -10
    }
  ];

  function buildPath(c) {
    return (
      `M ${c[0].toFixed(1)},${c[1].toFixed(1)} ` +
      `C ${c[2].toFixed(1)},${c[3].toFixed(1)} ${c[4].toFixed(1)},${c[5].toFixed(1)} ${c[6].toFixed(1)},${c[7].toFixed(1)} ` +
      `C ${c[8].toFixed(1)},${c[9].toFixed(1)} ${c[10].toFixed(1)},${c[11].toFixed(1)} ${c[12].toFixed(1)},${c[13].toFixed(1)} ` +
      `C ${c[14].toFixed(1)},${c[15].toFixed(1)} ${c[16].toFixed(1)},${c[17].toFixed(1)} ${c[18].toFixed(1)},${c[19].toFixed(1)} ` +
      `C ${c[20].toFixed(1)},${c[21].toFixed(1)} ${c[22].toFixed(1)},${c[23].toFixed(1)} ${c[24].toFixed(1)},${c[25].toFixed(1)} ` +
      `C ${c[26].toFixed(1)},${c[27].toFixed(1)} ${c[28].toFixed(1)},${c[29].toFixed(1)} ${c[30].toFixed(1)},${c[31].toFixed(1)} ` +
      `C ${c[32].toFixed(1)},${c[33].toFixed(1)} ${c[34].toFixed(1)},${c[35].toFixed(1)} ${c[36].toFixed(1)},${c[37].toFixed(1)} ` +
      `C ${c[38].toFixed(1)},${c[39].toFixed(1)} ${c[40].toFixed(1)},${c[41].toFixed(1)} ${c[42].toFixed(1)},${c[43].toFixed(1)} Z`
    );
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function initMorphShapes() {
    const svg = document.querySelector('.morph-bg');
    const pathEl = svg?.querySelector('path');
    if (!svg || !pathEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const len = SHAPE_CONFIGS.length;
    const currentCoords = SHAPE_CONFIGS[0].coords.slice();

    let targetProgress = 0;
    let currentProgress = 0;
    const startTime = performance.now();
    let rafId = 0;

    function applyFrame(now) {
      const elapsed = (now - startTime) * 0.001;
      currentProgress += (targetProgress - currentProgress) * 0.075;

      const scaled = Math.max(0, Math.min(len - 1, currentProgress * (len - 1)));
      const idx = Math.min(len - 2, Math.floor(scaled));
      const localT = easeInOut(scaled - idx);

      const a = SHAPE_CONFIGS[idx];
      const b = SHAPE_CONFIGS[idx + 1];

      for (let i = 0; i < currentCoords.length; i += 1) {
        const base = lerp(a.coords[i], b.coords[i], localT);
        const breath = reducedMotion ? 0 : Math.sin(elapsed * 0.75 + i * 0.42) * 14;
        currentCoords[i] = base + breath;
      }

      const tx = lerp(a.tx, b.tx, localT);
      const ty = lerp(a.ty, b.ty, localT);
      const sx = lerp(a.scaleX, b.scaleX, localT);
      const sy = lerp(a.scaleY, b.scaleY, localT);
      const rot = lerp(a.rotate, b.rotate, localT) + (reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 3);

      pathEl.setAttribute('d', buildPath(currentCoords));
      svg.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
    }

    function updateTarget() {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    }

    updateTarget();
    applyFrame(performance.now());

    if (reducedMotion) return;

    function tick(now) {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      applyFrame(now);
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', updateTarget, { passive: true });
    document.addEventListener('visibilitychange', start);
    start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMorphShapes);
  } else {
    initMorphShapes();
  }
})();
