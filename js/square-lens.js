// Enhanced WebGL port of tomoyukinakata/mouse-following-square-lens-effect.
// Features:
// - Exact getCoverUv + getCCLensUv + random3 optical distortion
// - Velocity-reactive RGB chromatic aberration & dynamic lens magnification
// - Crisp optical glass rim + subtle corner reticle ticks inside the square
// - Smooth inertia tracking on both mouse hover and touch drag

(() => {
  const PORTRAIT_IMAGES = [
    'my images/IMG_6738.JPG',
    'my images/IMG_6767.JPG',
    'my images/IMG_6818.JPG',
    'my images/IMG_1712.heic',
    'my images/IMG_1731.HEIC'
  ];

  const VERT_SRC = `
    precision highp float;
    attribute vec2 a_position;
    attribute vec2 a_uv;
    varying vec2 v_uv;
    void main() {
      v_uv = a_uv;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;

    uniform sampler2D u_texture1;
    uniform sampler2D u_texture2;
    uniform vec2 u_meshSize;
    uniform vec2 u_textureSize1;
    uniform vec2 u_textureSize2;
    uniform vec2 u_mouse;
    uniform float u_squareSize;
    uniform float u_lensDistortion;
    uniform float u_rgbShiftR;
    uniform float u_rgbShiftG;
    uniform float u_rgbShiftB;
    uniform float u_waveFrequency;
    uniform float u_waveStrength;
    uniform float u_waveSpeed;
    uniform float u_randomFrequency;
    uniform float u_randomStrength;
    uniform float u_randomSpeed;
    uniform float u_time;
    uniform float u_hover;
    uniform vec2 u_focalPoint;

    varying vec2 v_uv;

    vec2 getCoverUv(vec2 uv, vec2 meshSize, vec2 textureSize, vec2 focal) {
      vec2 meshRatio = vec2(meshSize.x / max(meshSize.y, 1.0), meshSize.y / max(meshSize.x, 1.0));
      vec2 textureRatio = vec2(textureSize.x / max(textureSize.y, 1.0), textureSize.y / max(textureSize.x, 1.0));
      vec2 resolutionRatio = vec2(
        min(meshRatio.x / max(textureRatio.x, 0.001), 1.0),
        min(meshRatio.y / max(textureRatio.y, 0.001), 1.0)
      );
      vec2 offset = (focal - 0.5) * (1.0 - resolutionRatio);
      return clamp((uv - 0.5) * resolutionRatio + 0.5 + offset, 0.0, 1.0);
    }

    float getCCLensScale(float distortion, float radius2) {
      if (distortion >= 0.0) {
        return 1.0 + distortion * radius2;
      }
      return 1.0 / (1.0 - distortion * radius2);
    }

    vec2 getCCLensUv(vec2 uv, vec2 resolution, float distortion) {
      vec2 centeredUv = uv - 0.5;
      vec2 aspectScale = vec2(resolution.x / max(resolution.y, 1.0), 1.0);
      vec2 centeredPosition = centeredUv * aspectScale;
      float radius2 = dot(centeredPosition, centeredPosition);
      float lensScale = getCCLensScale(distortion, radius2);
      vec2 distortedPosition = centeredPosition * lensScale;
      vec2 distortedCenteredUv = distortedPosition / aspectScale;
      vec2 distortedUv = distortedCenteredUv + 0.5;
      vec2 distortionOffset = distortedUv - uv;
      return uv - distortionOffset;
    }

    vec3 random3(vec3 c) {
      float j = 4096.0 * sin(dot(c, vec3(17.0, 59.4, 15.0)));
      vec3 r;
      r.z = fract(512.0 * j);
      j *= 0.125;
      r.x = fract(512.0 * j);
      j *= 0.125;
      r.y = fract(512.0 * j);
      return r - 0.5;
    }

    void main() {
      vec2 texture2Uv = getCoverUv(v_uv, u_meshSize, u_textureSize2, u_focalPoint);

      vec2 uvSquare = v_uv * 2.0 - 1.0;
      uvSquare -= u_mouse;
      vec2 squareAspectScale = vec2(
        min(u_meshSize.y / max(u_meshSize.x, 1.0), 1.0),
        min(u_meshSize.x / max(u_meshSize.y, 1.0), 1.0)
      );
      uvSquare /= squareAspectScale;

      float wave = sin(texture2Uv.y * u_waveFrequency + u_time * u_waveSpeed) * u_waveStrength;
      texture2Uv.y += wave;
      texture2Uv += random3(vec3(texture2Uv * u_randomFrequency, u_time * u_randomSpeed)).x * u_randomStrength;

      float squareHalfSize = max(u_squareSize, 0.001);
      float edgeDist = max(abs(uvSquare.x), abs(uvSquare.y));

      // Crisp anti-aliased square mask
      float squareMask = 1.0 - smoothstep(squareHalfSize - 0.004, squareHalfSize + 0.004, edgeDist);

      // Subtle outer drop shadow around the floating optical square
      float shadowDist = edgeDist - squareHalfSize;
      float outerShadow = (1.0 - smoothstep(0.0, 0.09, max(shadowDist, 0.0))) * (1.0 - squareMask) * 0.28;

      vec2 squareUv = uvSquare / (squareHalfSize * 2.0) + 0.5;
      vec2 distortedSquareUv = getCCLensUv(squareUv, vec2(1.0), u_lensDistortion);
      vec2 squareLensOffset = distortedSquareUv - squareUv;
      vec2 viewportLensOffset = squareLensOffset * squareHalfSize * squareAspectScale;

      vec2 lensTexture1Uv = getCoverUv(v_uv + viewportLensOffset, u_meshSize, u_textureSize1, u_focalPoint);
      vec2 rgbShiftDirection = (squareUv - 0.5) * 2.0;

      float r = texture2D(u_texture1, lensTexture1Uv + rgbShiftDirection * u_rgbShiftR).r;
      float g = texture2D(u_texture1, lensTexture1Uv + rgbShiftDirection * u_rgbShiftG).g;
      float b = texture2D(u_texture1, lensTexture1Uv + rgbShiftDirection * u_rgbShiftB).b;

      vec4 insideColor = vec4(r, g, b, 1.0);

      // Subtle optical glass diagonal sheen + crisp inner rim
      float sheen = smoothstep(0.55, 0.0, abs((squareUv.x - squareUv.y) + 0.22)) * 0.075 * (0.4 + 0.6 * u_hover);
      insideColor.rgb += sheen;

      float innerRim = smoothstep(squareHalfSize - 0.015, squareHalfSize - 0.002, edgeDist) * squareMask;
      insideColor.rgb = mix(insideColor.rgb, vec3(1.0), innerRim * (0.45 + 0.25 * u_hover));

      // Corner viewfinder ticks
      float cornerMask = step(squareHalfSize * 0.66, min(abs(uvSquare.x), abs(uvSquare.y)));
      float tickRim = smoothstep(squareHalfSize - 0.022, squareHalfSize - 0.006, edgeDist) * cornerMask * squareMask;
      insideColor.rgb = mix(insideColor.rgb, vec3(1.0), tickRim * 0.45);

      vec4 outsideColor = texture2D(u_texture2, texture2Uv);
      outsideColor.rgb *= (1.0 - outerShadow);

      gl_FragColor = mix(outsideColor, insideColor, squareMask);
    }
  `;

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    return program;
  }

  function createTexture(gl, sourceCanvasOrImg) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvasOrImg);
    return tex;
  }

  function makeGrayscaleCanvas(imgCanvas, w, h) {
    const gray = document.createElement('canvas');
    gray.width = w;
    gray.height = h;
    const ctx = gray.getContext('2d');
    if (!ctx) return imgCanvas;
    ctx.filter = 'grayscale(100%) contrast(1.08) brightness(0.92)';
    ctx.drawImage(imgCanvas, 0, 0, w, h);
    ctx.filter = 'none';
    return gray;
  }

  function mountLensInstance(container, options) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    canvas.className = 'square-lens-canvas';
    canvas.setAttribute('aria-hidden', 'true');

    const gl = canvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' });
    if (!gl) return null;

    const program = createProgram(gl);
    if (!program) return null;
    gl.useProgram(program);

    const quad = new Float32Array([
      -1, -1, 0, 0,
       1, -1, 1, 0,
      -1,  1, 0, 1,
       1,  1, 1, 1
    ]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'a_position');
    const uvLoc = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(uvLoc);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 16, 8);

    const uniforms = {
      u_texture1: gl.getUniformLocation(program, 'u_texture1'),
      u_texture2: gl.getUniformLocation(program, 'u_texture2'),
      u_meshSize: gl.getUniformLocation(program, 'u_meshSize'),
      u_textureSize1: gl.getUniformLocation(program, 'u_textureSize1'),
      u_textureSize2: gl.getUniformLocation(program, 'u_textureSize2'),
      u_mouse: gl.getUniformLocation(program, 'u_mouse'),
      u_squareSize: gl.getUniformLocation(program, 'u_squareSize'),
      u_lensDistortion: gl.getUniformLocation(program, 'u_lensDistortion'),
      u_rgbShiftR: gl.getUniformLocation(program, 'u_rgbShiftR'),
      u_rgbShiftG: gl.getUniformLocation(program, 'u_rgbShiftG'),
      u_rgbShiftB: gl.getUniformLocation(program, 'u_rgbShiftB'),
      u_waveFrequency: gl.getUniformLocation(program, 'u_waveFrequency'),
      u_waveStrength: gl.getUniformLocation(program, 'u_waveStrength'),
      u_waveSpeed: gl.getUniformLocation(program, 'u_waveSpeed'),
      u_randomFrequency: gl.getUniformLocation(program, 'u_randomFrequency'),
      u_randomStrength: gl.getUniformLocation(program, 'u_randomStrength'),
      u_randomSpeed: gl.getUniformLocation(program, 'u_randomSpeed'),
      u_time: gl.getUniformLocation(program, 'u_time'),
      u_hover: gl.getUniformLocation(program, 'u_hover'),
      u_focalPoint: gl.getUniformLocation(program, 'u_focalPoint')
    };

    let tex1 = null;
    let tex2 = null;
    let texSize = [1024, 1024];

    function setTexturesFromCanvas(colorCanvas) {
      const grayCanvas = makeGrayscaleCanvas(colorCanvas, colorCanvas.width, colorCanvas.height);
      if (tex1) gl.deleteTexture(tex1);
      if (tex2) gl.deleteTexture(tex2);
      tex1 = createTexture(gl, colorCanvas);
      tex2 = createTexture(gl, grayCanvas);
      texSize = [colorCanvas.width, colorCanvas.height];
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex1);
      gl.uniform1i(uniforms.u_texture1, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex2);
      gl.uniform1i(uniforms.u_texture2, 1);
      gl.uniform2f(uniforms.u_textureSize1, texSize[0], texSize[1]);
      gl.uniform2f(uniforms.u_textureSize2, texSize[0], texSize[1]);
    }

    function setImageSource(src) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const rawW = img.naturalWidth || 1200;
        const rawH = img.naturalHeight || 750;
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
        const w = Math.max(1, Math.round(rawW * scale));
        const h = Math.max(1, Math.round(rawH * scale));
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const ctx = off.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        setTexturesFromCanvas(off);
        container.classList.add('is-lens-ready');
        render(performance.now() * 0.001);
      };
      img.src = src;
    }

    const focal = options.focal || [0.5, 0.5];
    gl.uniform2f(uniforms.u_focalPoint, focal[0], 1.0 - focal[1]);

    let activeSrc = typeof options.getSrc === 'function' ? options.getSrc() : options.src;
    if (activeSrc) {
      setImageSource(activeSrc);
    }

    if (typeof options.getSrc === 'function') {
      const mobileMq = window.matchMedia('(max-width: 820px)');
      const syncSource = () => {
        const nextSrc = options.getSrc();
        if (nextSrc && nextSrc !== activeSrc) {
          activeSrc = nextSrc;
          setImageSource(nextSrc);
        }
      };
      mobileMq.addEventListener?.('change', syncSource);
    }

    container.appendChild(canvas);

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.u_meshSize, w, h);
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let targetMouse = [0, 0];
    const currentMouse = [0, 0];
    let targetSize = options.baseSize ?? 0.34;
    let currentSize = targetSize;
    let targetHover = 0;
    let currentHover = 0;
    let speedEnergy = 0;
    let inView = true;
    let rafId = 0;

    function updatePointer(clientX, clientY) {
      const rect = container.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -(((clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      const jump = Math.hypot(nx - targetMouse[0], ny - targetMouse[1]);
      speedEnergy = Math.min(1, speedEnergy + jump * 0.65);
      targetMouse = [nx, ny];
      targetSize = options.hoverSize ?? 0.52;
      targetHover = 1;
    }

    container.addEventListener('pointermove', (e) => {
      updatePointer(e.clientX, e.clientY);
    }, { passive: true });

    container.addEventListener('pointerdown', (e) => {
      updatePointer(e.clientX, e.clientY);
    }, { passive: true });

    container.addEventListener('pointerleave', () => {
      targetMouse = [0, 0];
      targetSize = options.baseSize ?? 0.34;
      targetHover = 0;
    });

    function render(t) {
      if (!tex1 || !tex2) return;
      gl.useProgram(program);

      // Idle subtle drift when not hovered
      const idleX = targetHover === 0 && !reducedMotion ? Math.sin(t * 0.4) * 0.025 : 0;
      const idleY = targetHover === 0 && !reducedMotion ? Math.cos(t * 0.34) * 0.02 : 0;

      currentMouse[0] += ((targetMouse[0] + idleX) - currentMouse[0]) * 0.13;
      currentMouse[1] += ((targetMouse[1] + idleY) - currentMouse[1]) * 0.13;
      currentSize += (targetSize - currentSize) * 0.11;
      currentHover += (targetHover - currentHover) * 0.1;
      speedEnergy *= 0.91;

      const baseDistortion = options.distortion ?? 0.68;
      const dynamicDistortion = baseDistortion + speedEnergy * 0.045;
      const rgbShift = 0.0015 + currentHover * 0.001 + speedEnergy * 0.002;

      gl.uniform2f(uniforms.u_mouse, currentMouse[0], currentMouse[1]);
      gl.uniform1f(uniforms.u_squareSize, currentSize);
      gl.uniform1f(uniforms.u_lensDistortion, dynamicDistortion);
      gl.uniform1f(uniforms.u_rgbShiftR, rgbShift);
      gl.uniform1f(uniforms.u_rgbShiftG, 0.0);
      gl.uniform1f(uniforms.u_rgbShiftB, -rgbShift);
      gl.uniform1f(uniforms.u_waveFrequency, reducedMotion ? 0.0 : 16.0);
      gl.uniform1f(uniforms.u_waveStrength, reducedMotion ? 0.0 : 0.0004);
      gl.uniform1f(uniforms.u_waveSpeed, 1.5);
      gl.uniform1f(uniforms.u_randomFrequency, 32.0);
      gl.uniform1f(uniforms.u_randomStrength, reducedMotion ? 0.0 : 0.00025);
      gl.uniform1f(uniforms.u_randomSpeed, 0.5);
      gl.uniform1f(uniforms.u_time, t);
      gl.uniform1f(uniforms.u_hover, currentHover);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function tick(now) {
      if (!inView || document.hidden) {
        rafId = 0;
        return;
      }
      render(now * 0.001);
      if (!reducedMotion) rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (!rafId && inView && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    }

    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      if (inView) start();
    }, { threshold: 0.02 });
    io.observe(container);
    document.addEventListener('visibilitychange', start);

    start();
    return { setImageSource };
  }

  function parseFocal(img) {
    const raw = img?.dataset?.focal;
    if (!raw) return [0.5, 0.5];
    const parts = raw.split(',').map(Number);
    if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
      return parts;
    }
    return [0.5, 0.5];
  }

  function resolveResponsiveSrc(img) {
    const isMobile = window.matchMedia('(max-width: 820px)').matches;
    if (isMobile && img.dataset.mobileSrc) return img.dataset.mobileSrc;
    return img.getAttribute('src');
  }

  function initAllLenses() {
    const portraitLenses = [];
    const heroStage = document.getElementById('hero-lens-stage');
    if (heroStage && !heroStage.dataset.lensMounted) {
      const heroImg = heroStage.querySelector('img');
      if (heroImg && heroImg.getAttribute('src')) {
        heroStage.dataset.lensMounted = 'true';
        const lens = mountLensInstance(heroStage, {
          src: resolveResponsiveSrc(heroImg),
          getSrc: () => resolveResponsiveSrc(heroImg),
          focal: parseFocal(heroImg),
          baseSize: 0.34,
          hoverSize: 0.42,
          distortion: 0.2
        });
        if (lens) portraitLenses.push({ img: heroImg, lens });
      }
    }

    document.querySelectorAll('[data-lens-card]').forEach((card) => {
      if (card.dataset.lensMounted) return;
      const img = card.querySelector('img');
      if (!img) return;
      card.dataset.lensMounted = 'true';
      const lens = mountLensInstance(card, {
        src: resolveResponsiveSrc(img),
        getSrc: () => resolveResponsiveSrc(img),
        focal: parseFocal(img),
        baseSize: 0.26,
        hoverSize: 0.34,
        distortion: 0.18
      });
      if (lens) portraitLenses.push({ img, lens });
    });

    if (portraitLenses.length) {
      let remaining = [];
      let previous = '';
      const nextPortrait = () => {
        if (!remaining.length) {
          remaining = [...PORTRAIT_IMAGES].sort(() => Math.random() - 0.5);
          if (remaining.length > 1 && remaining[0] === previous) remaining.reverse();
        }
        previous = remaining.shift();
        portraitLenses.forEach(({ img, lens }) => {
          img.src = previous;
          lens.setImageSource(previous);
        });
      };
      window.setInterval(nextPortrait, 7000);
    }
  }

  window.initSquareLenses = initAllLenses;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllLenses);
  } else {
    initAllLenses();
  }
})();
