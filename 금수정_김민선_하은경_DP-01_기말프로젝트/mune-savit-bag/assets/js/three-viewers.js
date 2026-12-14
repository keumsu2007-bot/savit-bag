(() => {
  'use strict';

  function roundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function stadiumShape(w, h) {
    return roundedRectShape(w, h, h / 2 - 0.001);
  }

  function attachOrbit(canvas, camera, state, onInteract) {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    function updateCamera() {
      state.phi = Math.max(0.16, Math.min(Math.PI - 0.12, state.phi));
      const r = state.radius;
      camera.position.x = state.target.x + r * Math.sin(state.phi) * Math.sin(state.theta);
      camera.position.y = state.target.y + r * Math.cos(state.phi);
      camera.position.z = state.target.z + r * Math.sin(state.phi) * Math.cos(state.theta);
      camera.lookAt(state.target);
    }

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      if (onInteract) onInteract();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.theta -= dx * 0.011;
      state.phi -= dy * 0.01;
      updateCamera();
    });

    const endDrag = () => { dragging = false; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      state.radius = Math.max(state.minRadius, Math.min(state.maxRadius, state.radius + e.deltaY * 0.004));
      updateCamera();
    }, { passive: false });

    updateCamera();
    return updateCamera;
  }

  // Draw live display LCD texture
  function paintLcdCanvas(canvas, { spent, budget, itemCount, lastName, isOver, compact = false }) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = isOver ? '#e46a61' : '#6284cf';
    ctx.font = `bold ${compact ? 18 : 20}px Plus Jakarta Sans, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(isOver ? '예산 초과!' : '실시간 스캔', 24, 40);

    const bx = W - 62;
    const by = 24;
    ctx.strokeStyle = '#1f2430';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx, by, 32, 16);
    ctx.fillStyle = '#1f2430';
    ctx.fillRect(bx + 32, by + 4, 4, 8);
    ctx.fillStyle = '#2b9d63';
    ctx.fillRect(bx + 3, by + 3, 24, 10);

    ctx.fillStyle = isOver ? '#e46a61' : '#1f2430';
    ctx.font = `800 ${compact ? 48 : 54}px Plus Jakarta Sans, sans-serif`;
    ctx.fillText(`₩${spent.toLocaleString('ko-KR')}`, 24, 132);

    ctx.fillStyle = '#586174';
    ctx.font = '600 19px Pretendard, sans-serif';
    ctx.fillText(lastName ? `최근: ${lastName}` : `총 ${itemCount}개 스캔됨`, 24, 178);

    ctx.fillStyle = '#ebf1fd';
    ctx.fillRect(24, 214, W - 48, 16);
    const ratio = Math.min(1, budget > 0 ? spent / budget : 0);
    ctx.fillStyle = isOver ? '#e46a61' : '#6284cf';
    ctx.fillRect(24, 214, Math.round((W - 48) * ratio), 16);

    const diff = budget - spent;
    ctx.fillStyle = isOver ? '#e46a61' : '#6284cf';
    ctx.font = 'bold 21px Pretendard, sans-serif';
    ctx.fillText(
      isOver ? `예산 ₩${Math.abs(diff).toLocaleString('ko-KR')} 초과` : `남은 예산 ₩${diff.toLocaleString('ko-KR')}`,
      24,
      268
    );

    const tabY = 314;
    const tabW = (W - 60) / 3;
    ['지출·예산', '체크리스트', '경고'].forEach((label, idx) => {
      const tx = 24 + idx * (tabW + 6);
      ctx.fillStyle = idx === 0 ? '#1f2430' : '#f4f1ea';
      ctx.fillRect(tx, tabY, tabW, 38);
      ctx.fillStyle = idx === 0 ? '#ffffff' : '#586174';
      ctx.font = 'bold 15px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, tx + tabW / 2, tabY + 24);
    });
    ctx.textAlign = 'left';
  }

  // Create lightweight procedural studio environment for PBR GLB materials
  function createStudioEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xf6f2ea);

    const lightPanelGeo = new THREE.PlaneGeometry(10, 10);
    const topPanel = new THREE.Mesh(lightPanelGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
    topPanel.position.set(0, 8, 0);
    topPanel.rotation.x = Math.PI / 2;
    envScene.add(topPanel);

    const frontPanel = new THREE.Mesh(lightPanelGeo, new THREE.MeshBasicMaterial({ color: 0xfff8ee, side: THREE.DoubleSide }));
    frontPanel.position.set(4, 3, 8);
    frontPanel.lookAt(0, 0, 0);
    envScene.add(frontPanel);

    const sidePanel = new THREE.Mesh(lightPanelGeo, new THREE.MeshBasicMaterial({ color: 0xdce8ff, side: THREE.DoubleSide }));
    sidePanel.position.set(-7, 2, -5);
    sidePanel.lookAt(0, 0, 0);
    envScene.add(sidePanel);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
  }

  // =========================================================
  // 1. REALISTIC 3D GLB SAVIT-BAG VIEWER
  // =========================================================
  function initBagViewer() {
    const canvas = document.getElementById('bag3dCanvas');
    if (!canvas || typeof THREE === 'undefined') return null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.86;

    scene.environment = createStudioEnvironment(renderer);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xe2d8c7, 0.56));
    const keyLight = new THREE.DirectionalLight(0xfff9ef, 0.72);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.40);
    fillLight.position.set(-5, 4, -4);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.30);
    rimLight.position.set(0, 5, -6);
    scene.add(rimLight);

    const bagRoot = new THREE.Group();
    scene.add(bagRoot);

    // Load GLB Model (supports both http/https fetch AND local file:// double-click fallback)
    const loaderEl = document.getElementById('bag3dLoader');
    const loaderTextEl = document.getElementById('bag3dLoaderText');

    function mountGlbScene(gltf) {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const targetSize = 3.25;
      const scale = targetSize / maxDim;
      model.scale.setScalar(scale);

      model.position.x = -center.x * scale;
      model.position.y = -center.y * scale;
      model.position.z = -center.z * scale;

      model.traverse((child) => {
        if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (m.map) m.map.encoding = THREE.sRGBEncoding;
            m.envMapIntensity = 0.52;
            m.needsUpdate = true;
          });
        }
      });

      const modelWrapper = new THREE.Group();
      modelWrapper.rotation.y = -1.08;
      modelWrapper.add(model);
      bagRoot.add(modelWrapper);

      if (loaderEl) loaderEl.hidden = true;
    }

    function loadScript(src) {
      return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }

    function loadFromLocalChunks(gltfLoader) {
      if (loaderTextEl) loaderTextEl.textContent = '3D 모델 불러오는 중...';
      Promise.all([
        loadScript('assets/models/savit-bag-p1.js'),
        loadScript('assets/models/savit-bag-p2.js')
      ]).then(() => {
        const b64 = (window.__SAVIT_BAG_B64_P1__ || '') + (window.__SAVIT_BAG_B64_P2__ || '');
        if (!b64) throw new Error('Empty GLB fallback data');
        const binStr = atob(b64);
        const len = binStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binStr.charCodeAt(i);
        }
        delete window.__SAVIT_BAG_B64_P1__;
        delete window.__SAVIT_BAG_B64_P2__;
        gltfLoader.parse(bytes.buffer, '', mountGlbScene, (err) => {
          console.error('GLB parse error:', err);
          if (loaderTextEl) loaderTextEl.textContent = '3D 모델을 불러오지 못했습니다.';
        });
      }).catch((err) => {
        console.error('GLB fallback error:', err);
        if (loaderTextEl) loaderTextEl.textContent = '3D 모델을 불러오지 못했습니다.';
      });
    }

    if (typeof THREE.GLTFLoader !== 'undefined') {
      const gltfLoader = new THREE.GLTFLoader();
      if (window.location.protocol === 'file:') {
        loadFromLocalChunks(gltfLoader);
      } else {
        gltfLoader.load(
          'assets/models/savit-bag.glb',
          mountGlbScene,
          (xhr) => {
            if (loaderTextEl && xhr.total > 0) {
              const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
              loaderTextEl.textContent = `3D 모델 불러오는 중... ${pct}%`;
            }
          },
          () => {
            loadFromLocalChunks(gltfLoader);
          }
        );
      }
    } else if (loaderTextEl) {
      loaderTextEl.textContent = 'GLTFLoader가 준비되지 않았습니다.';
    }

    const orbitState = {
      theta: 0.25,
      phi: 1.32,
      radius: 7.4,
      minRadius: 3.4,
      maxRadius: 10.5,
      target: new THREE.Vector3(0, -0.34, 0)
    };
    let autoSpin = false;
    const updateCam = attachOrbit(canvas, camera, orbitState, () => { autoSpin = false; });

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || 500;
      const h = parent.clientHeight || 490;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    function animate() {
      requestAnimationFrame(animate);
      if (autoSpin) {
        orbitState.theta += 0.007;
        updateCam();
      }
      renderer.render(scene, camera);
    }
    animate();

    return {
      setDisplayAttached() {},
      updateAttachedScreen() {},
      setAutoSpin(enabled) {
        autoSpin = !!enabled;
      },
      setAngle(preset) {
        autoSpin = false;
        if (preset === 'front') {
          orbitState.theta = 0.25; orbitState.phi = 1.32; orbitState.radius = 7.4;
        } else if (preset === 'side') {
          orbitState.theta = Math.PI / 2; orbitState.phi = 1.32; orbitState.radius = 7.4;
        } else if (preset === 'back') {
          orbitState.theta = Math.PI; orbitState.phi = 1.32; orbitState.radius = 7.4;
        } else if (preset === 'inside') {
          orbitState.theta = 0.08; orbitState.phi = 0.56; orbitState.radius = 5.8;
        }
        updateCam();
      },
      pulseScanner() {}
    };
  }

  // =========================================================
  // 2. 3D CLIP-ON DISPLAY VIEWER (6cm x 6.3cm + USB-C bottom!)
  // =========================================================
  function initDisplayViewer() {
    const canvas = document.getElementById('display3dCanvas');
    if (!canvas || typeof THREE === 'undefined') return null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.82);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xc5d1eb, 0.55);
    rimLight.position.set(-4, -4, -3);
    scene.add(rimLight);

    const dispRoot = new THREE.Group();
    scene.add(dispRoot);

    const dispW = 2.0;
    const dispH = 2.1;
    const skyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x9db7eb).convertSRGBToLinear(),
      roughness: 0.42,
      metalness: 0.08
    });
    const darkBezelMat = new THREE.MeshStandardMaterial({ color: 0x22293a, roughness: 0.3, metalness: 0.15 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3d, roughness: 0.9 });
    const metalPortMat = new THREE.MeshStandardMaterial({ color: 0xd9e0ed, roughness: 0.25, metalness: 0.9 });
    const darkHoleMat = new THREE.MeshStandardMaterial({ color: 0x090c12, roughness: 0.95 });

    const shellGeo = new THREE.ExtrudeGeometry(roundedRectShape(dispW, dispH, 0.28), {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 4
    });
    shellGeo.center();
    dispRoot.add(new THREE.Mesh(shellGeo, skyMat));

    const bezelGeo = new THREE.ExtrudeGeometry(roundedRectShape(dispW - 0.18, dispH - 0.18, 0.2), {
      depth: 0.02,
      bevelEnabled: false
    });
    const bezelMesh = new THREE.Mesh(bezelGeo, darkBezelMat);
    bezelMesh.position.z = 0.115;
    dispRoot.add(bezelMesh);

    const scrCanvas = document.createElement('canvas');
    scrCanvas.width = 360;
    scrCanvas.height = 378;
    const scrTex = new THREE.CanvasTexture(scrCanvas);
    scrTex.encoding = THREE.sRGBEncoding;

    const lcdMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(dispW - 0.34, dispH - 0.34),
      new THREE.MeshBasicMaterial({ map: scrTex })
    );
    lcdMesh.position.z = 0.138;
    dispRoot.add(lcdMesh);

    const backMount = new THREE.Group();
    backMount.position.z = -0.14;

    const baseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.14, 28), skyMat);
    baseCollar.rotation.x = Math.PI / 2;
    backMount.add(baseCollar);

    const ballJoint = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), skyMat);
    ballJoint.position.z = -0.14;
    backMount.add(ballJoint);

    const hingeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 24), skyMat);
    hingeBarrel.rotation.z = Math.PI / 2;
    hingeBarrel.position.set(0, -0.04, -0.34);
    backMount.add(hingeBarrel);

    const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.85), skyMat);
    upperJaw.position.set(0, 0.07, -0.74);
    upperJaw.rotation.x = -0.08;
    backMount.add(upperJaw);

    const upperPad = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.45), rubberMat);
    upperPad.position.set(0, -0.01, -0.88);
    backMount.add(upperPad);

    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.85), skyMat);
    lowerJaw.position.set(0, -0.22, -0.72);
    lowerJaw.rotation.x = 0.32;
    backMount.add(lowerJaw);

    const lowerPad = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.45), rubberMat);
    lowerPad.position.set(0, -0.14, -0.86);
    lowerPad.rotation.x = 0.32;
    backMount.add(lowerPad);

    dispRoot.add(backMount);

    const usbcGroup = new THREE.Group();
    usbcGroup.position.set(0, -(dispH / 2 + 0.035), 0);
    usbcGroup.rotation.x = Math.PI / 2;

    const portOuterRim = new THREE.Mesh(
      new THREE.ExtrudeGeometry(stadiumShape(0.42, 0.15), { depth: 0.025, bevelEnabled: false }),
      metalPortMat
    );
    portOuterRim.position.z = -0.01;
    usbcGroup.add(portOuterRim);

    const portHole = new THREE.Mesh(
      new THREE.ExtrudeGeometry(stadiumShape(0.34, 0.1), { depth: 0.03, bevelEnabled: false }),
      darkHoleMat
    );
    portHole.position.z = -0.005;
    usbcGroup.add(portHole);

    const portTongue = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.026, 0.02), metalPortMat);
    portTongue.position.z = 0.012;
    usbcGroup.add(portTongue);

    dispRoot.add(usbcGroup);
    dispRoot.position.z = 0.22;

    const orbitState = {
      theta: 0.35,
      phi: 1.45,
      radius: 5.2,
      minRadius: 3.2,
      maxRadius: 8.0,
      target: new THREE.Vector3(0, -0.05, -0.1)
    };
    const updateCam = attachOrbit(canvas, camera, orbitState);

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || 320;
      const h = parent.clientHeight || 274;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    function animate() {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    }
    animate();

    return {
      resize,
      updateScreen(data) {
        paintLcdCanvas(scrCanvas, data);
        scrTex.needsUpdate = true;
      },
      setAngle(preset) {
        if (preset === 'front') {
          orbitState.theta = 0; orbitState.phi = 1.5; orbitState.radius = 5.0;
        } else if (preset === 'side') {
          orbitState.theta = Math.PI / 2; orbitState.phi = 1.5; orbitState.radius = 5.2;
        } else if (preset === 'back') {
          orbitState.theta = Math.PI - 0.25; orbitState.phi = 1.42; orbitState.radius = 5.2;
        } else if (preset === 'bottom') {
          orbitState.theta = 0.08; orbitState.phi = 2.88; orbitState.radius = 4.3;
        }
        updateCam();
      }
    };
  }

  window.MUNE3D = {
    initBagViewer,
    initDisplayViewer
  };
})();
