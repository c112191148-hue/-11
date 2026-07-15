/**
 * ThreeBG — 共用環境粒子背景模組 v2 (mobile-safe)
 * API:
 *   ThreeBG.setSeason(key)  — spring / summer / autumn / winter / default
 *   ThreeBG.setColor(hex)   — 自訂主色
 */
(function () {
  function waitForThree(cb) {
    if (typeof THREE !== 'undefined') { cb(); }
    else { setTimeout(() => waitForThree(cb), 50); }
  }

  const SEASON_PALETTES = {
    spring:  [0xf5c8c0, 0xf2b4a0, 0xf7d8a0, 0xfae8d0, 0xe8a090],
    summer:  [0xb0c8e0, 0x98b8d8, 0xc0d4e8, 0xa8c4d4, 0x90b0c8],
    autumn:  [0xe8a870, 0xd09058, 0xc07840, 0xe0c090, 0xb87050],
    winter:  [0xa0b8d8, 0x8898c0, 0xb0c0d8, 0xc0c8d8, 0x7888b0],
    default: [0xf5c8c0, 0xb0c8e0, 0xe8a870, 0xa0b8d8, 0xf7d8a0],
  };

  waitForThree(function () {
    const canvas = document.createElement('canvas');
    canvas.id = 'threeBgCanvas';
    /* z-index: -1 確保在所有頁面內容之後，不影響任何元素的 stacking */
    canvas.style.cssText = [
      'position:fixed', 'top:0', 'left:0',
      'width:100%', 'height:100%',
      'z-index:-1',          /* 關鍵：永遠在最底層 */
      'pointer-events:none',
    ].join(';');
    document.body.insertBefore(canvas, document.body.firstChild);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 6;

    const seasonKey = document.body.dataset.season || 'default';
    let palette = SEASON_PALETTES[seasonKey] || SEASON_PALETTES.default;

    const COUNT = 120;
    const geo = new THREE.BufferGeometry();
    const pos  = new Float32Array(COUNT * 3);
    const cols = new Float32Array(COUNT * 3);
    const speeds = [], phases = [];

    for (let i = 0; i < COUNT; i++) {
      pos[i*3]   = (Math.random() - 0.5) * 18;
      pos[i*3+1] = (Math.random() - 0.5) * 14;
      pos[i*3+2] = (Math.random() - 0.5) * 6;
      speeds.push(0.002 + Math.random() * 0.005);
      phases.push(Math.random() * Math.PI * 2);
      const c = new THREE.Color(palette[i % palette.length]);
      cols[i*3] = c.r; cols[i*3+1] = c.g; cols[i*3+2] = c.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(cols, 3));

    const mat = new THREE.PointsMaterial({
      vertexColors: true, size: 0.06,
      transparent: true, opacity: 0.4,
      sizeAttenuation: true,
    });
    scene.add(new THREE.Points(geo, mat));

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const p = geo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        p[i*3+1] += speeds[i];
        if (p[i*3+1] > 7.5) p[i*3+1] = -7.5;
        p[i*3] += Math.sin(t * 0.25 + phases[i]) * 0.0015;
      }
      geo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    });

    window.ThreeBG = {
      setSeason(key) {
        const pal = SEASON_PALETTES[key] || SEASON_PALETTES.default;
        const ca = geo.attributes.color.array;
        for (let i = 0; i < COUNT; i++) {
          const c = new THREE.Color(pal[i % pal.length]);
          ca[i*3] = c.r; ca[i*3+1] = c.g; ca[i*3+2] = c.b;
        }
        geo.attributes.color.needsUpdate = true;
      },
      setColor(hex) {
        const c = new THREE.Color(hex);
        const ca = geo.attributes.color.array;
        for (let i = 0; i < COUNT; i++) {
          ca[i*3]   = c.r * 0.8 + Math.random() * 0.2;
          ca[i*3+1] = c.g * 0.8 + Math.random() * 0.2;
          ca[i*3+2] = c.b * 0.8 + Math.random() * 0.2;
        }
        geo.attributes.color.needsUpdate = true;
      },
    };
  });
})();
