// Paradisio — Diagnostic main.js
// Every import is dynamic so module-load errors are caught and shown on screen.

const statsEl = document.getElementById('stats');
const flightHudEl = document.getElementById('flightHud');
const btnAudio = document.getElementById('btnAudio');

function setStatus(msg) {
  if (statsEl) statsEl.textContent = msg;
  console.log('[Paradisio]', msg);
}

function showFatal(msg) {
  console.error('[Paradisio FATAL]', msg);
  let overlay = document.getElementById('fatalOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'fatalOverlay';
    overlay.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:99999',
      'background:rgba(40,0,0,0.96)', 'color:#fff',
      'padding:18px', 'font-family:monospace', 'font-size:12px',
      'line-height:1.45', 'white-space:pre-wrap', 'overflow:auto',
      'border:4px solid #ff3344'
    ].join(';');
    document.body.appendChild(overlay);
  }
  overlay.textContent = 'PARADISIO DIAGNOSTIC\n\n' + msg + '\n\n(Copy this text and send back)';
  if (statsEl) statsEl.textContent = 'FATAL — see red overlay';
}

window.addEventListener('error', (e) => {
  const loc = (e.filename || '') + ':' + (e.lineno || '') + ':' + (e.colno || '');
  showFatal('window.error\n' + (e.message || e.error || e) + '\n' + loc);
});

window.addEventListener('unhandledrejection', (e) => {
  const r = e.reason;
  showFatal('unhandledrejection\n' + (r?.message || r) + '\n' + (r?.stack || ''));
});

(async () => {
  try {
    setStatus('Loading three...');
    const THREE = await import('three');

    setStatus('Loading cockpit...');
    const { COCKPIT } = await import('./cockpit.js');

    setStatus('Loading world modules...');
    const { prepareRoadNetwork } = await import('./world/roadNetwork.js');
    const { countSceneTriangles, applyBudgetGuard } = await import('./budgetGuard.js');
    const { createIsland } = await import('./world/createIsland.js');
    const { createRoads } = await import('./world/createRoads.js');
    const { createPavements } = await import('./world/createPavements.js');
    const { createSeating } = await import('./world/createSeating.js');
    const { createBuildings } = await import('./world/createBuildings.js');
    const { createAtmosphere } = await import('./world/createAtmosphere.js');
    const { createWater } = await import('./world/createWater.js');
    const { createParks } = await import('./world/createParks.js');
    const { createHarbour } = await import('./world/createHarbour.js');
    const { createStreetFurniture } = await import('./world/createStreetFurniture.js');
    const { createNeon } = await import('./world/createNeon.js');
    const { createCruiseShips } = await import('./world/createCruiseShips.js');
    const { createPalms } = await import('./world/createPalms.js');
    const { createParticles } = await import('./world/createParticles.js');

    setStatus('Loading flight modules...');
    const { createControls } = await import('./flight/controls.js');
    const { createHelicopter } = await import('./flight/helicopter.js');
    const { createHelicopterAudio } = await import('./flight/helicopterAudio.js');

    setStatus('Fetching world.json...');
    const response = await fetch('./data/world.json');
    if (!response.ok) throw new Error('world.json HTTP ' + response.status);
    const worldData = await response.json();

    setStatus('Preparing road network...');
    worldData.roads = prepareRoadNetwork(worldData.roads);

    setStatus('Creating renderer...');
    const canvas = document.getElementById('world');
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, COCKPIT.renderer.maxPixelRatio));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    let contextLost = false;
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      contextLost = true;
      setTimeout(() => { if (contextLost) window.location.reload(); }, COCKPIT.renderer.contextLossReloadMs);
    }, false);
    canvas.addEventListener('webglcontextrestored', () => { contextLost = false; }, false);

    setStatus('Creating scene...');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(worldData.night.skyColour);

    const camera = new THREE.PerspectiveCamera(
      worldData.camera.fov,
      window.innerWidth / window.innerHeight,
      COCKPIT.renderer.cameraNear,
      COCKPIT.renderer.cameraFar
    );

    setStatus('Atmosphere...');
    const atmosphere = createAtmosphere(worldData);
    scene.fog = atmosphere.userData.fog;
    scene.add(atmosphere);

    setStatus('Water...');
    scene.add(createWater(worldData));

    setStatus('Island...');
    const island = createIsland(worldData);
    scene.add(island);
    const topY = island.userData.topY;

    setStatus('Parks...');
    scene.add(createParks(worldData, topY));

    setStatus('Roads...');
    const roads = createRoads(worldData, topY);
    scene.add(roads);

    setStatus('Pavements...');
    scene.add(createPavements(worldData, topY));

    setStatus('Seating...');
    scene.add(createSeating(worldData, topY));

    setStatus('Buildings...');
    const buildings = createBuildings(worldData, topY);
    scene.add(buildings);

    setStatus('Palms...');
    const palms = createPalms(worldData, topY);
    scene.add(palms);

    setStatus('Harbour...');
    const harbour = createHarbour(worldData, topY);
    scene.add(harbour);

    setStatus('Cruise ships...');
    scene.add(createCruiseShips(worldData));

    setStatus('Street furniture...');
    const streetFurniture = createStreetFurniture(worldData, topY);
    scene.add(streetFurniture);

    setStatus('Neon...');
    const neon = createNeon(worldData, topY, buildings.userData.buildings);
    scene.add(neon.group);

    setStatus('Particles...');
    const particles = createParticles(worldData, topY);
    scene.add(particles.group);

    setStatus('Budget guard...');
    let sceneTriangles = countSceneTriangles(scene);
    if (sceneTriangles > COCKPIT.budgets.targetTriangles) {
      const before = sceneTriangles;
      sceneTriangles = applyBudgetGuard(scene, COCKPIT.budgets.targetTriangles, sceneTriangles);
      console.info(`[Paradisio] budget guard: ${before} -> ${Math.round(sceneTriangles)}`);
    }

    setStatus('Controls + helicopter...');
    const controls = createControls();
    const heli = createHelicopter(worldData);
    scene.add(heli.group);

    setStatus('Audio...');
    const audio = createHelicopterAudio();
    if (btnAudio) btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';

    let audioUnlocked = false;
    function unlockAudioOnce() {
      if (audioUnlocked) return;
      audioUnlocked = true;
      audio.unlock();
      if (btnAudio) btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';
    }
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, unlockAudioOnce, { passive: true });
    });
    if (btnAudio) {
      btnAudio.addEventListener('pointerdown', (e) => e.stopPropagation());
      btnAudio.addEventListener('click', (e) => {
        e.stopPropagation();
        audioUnlocked = true;
        audio.unlock();
        const next = !audio.isEnabled();
        audio.setEnabled(next);
        btnAudio.textContent = next ? '🔊' : '🔇';
      });
    }

    const palmTrunks = palms.getObjectByName('Palm_Trunks');
    const palmCount = palmTrunks ? palmTrunks.count : 0;
    const dashMesh = roads.getObjectByName('Road_Centre_Dashes');
    const dashCount = dashMesh ? dashMesh.count : 0;
    const lampPoles = streetFurniture.getObjectByName('Street_Lamp_Poles');
    const lampCount = lampPoles ? lampPoles.count : 0;

    const buildingList = buildings.userData.buildings || [];
    let towerCount = 0, homeCount = 0, villaCount = 0, shedCount = 0;
    let hotelCount = 0, apartmentCount = 0, houseCount = 0;
    for (const b of buildingList) {
      if (b.kind === 'tower') towerCount++;
      else if (b.kind === 'home') homeCount++;
      else if (b.kind === 'villa') villaCount++;
      else if (b.kind === 'shed') shedCount++;
      else if (b.kind === 'hotel') hotelCount++;
      else if (b.kind === 'apartment') apartmentCount++;
      else if (b.kind === 'house') houseCount++;
    }
    const civicCount = buildings.userData.civicCount || 0;
    const portCount = harbour.userData.ports || 0;

    const lookTarget = new THREE.Vector3();
    function placeChaseCamera(dt, snap) {
      const yaw = heli.group.rotation.y;
      const hx = heli.group.position.x;
      const hy = heli.group.position.y;
      const hz = heli.group.position.z;

      const desiredX = hx + Math.sin(yaw) * COCKPIT.camera.followBack;
      const desiredY = hy + COCKPIT.camera.followUp;
      const desiredZ = hz + Math.cos(yaw) * COCKPIT.camera.followBack;

      if (snap) {
        camera.position.set(desiredX, desiredY, desiredZ);
      } else {
        const k = 1 - Math.exp(-COCKPIT.camera.lerp * dt);
        camera.position.x += (desiredX - camera.position.x) * k;
        camera.position.y += (desiredY - camera.position.y) * k;
        camera.position.z += (desiredZ - camera.position.z) * k;
      }

      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      lookTarget.set(
        hx + fwdX * COCKPIT.camera.lookForward,
        hy + COCKPIT.camera.lookUp,
        hz + fwdZ * COCKPIT.camera.lookForward
      );
      camera.lookAt(lookTarget);
    }
    placeChaseCamera(0, true);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let lastStatsTime = performance.now();
    let lastFlightHudTime = performance.now();
    let frameCount = 0;
    let fps = 0;

    function updateStats() {
      if (!statsEl) return;
      const tris = renderer.info.render.triangles;
      const pts = renderer.info.render.points;
      statsEl.textContent =
        `Palms ${palmCount} · Dashes ${dashCount} · Homes ${homeCount} · Apts ${apartmentCount} · Houses ${houseCount} · Hotels ${hotelCount} · Towers ${towerCount} · Villas ${villaCount} · Civic ${civicCount} · Ports ${portCount} · Lamps ${lampCount} · Tris ${Math.round(tris / 1000)}k · Pts ${(pts / 1000).toFixed(1)}k · FPS ${fps} · Draws ${renderer.info.render.calls}`;
    }
    function updateFlightHud() {
      if (!flightHudEl) return;
      const t = heli.getTelemetry();
      const mph = Math.round(t.speed * 2.23694);
      flightHudEl.textContent = `Height ${Math.round(t.altitude)} m · Speed ${mph} mph`;
    }

    updateStats();
    updateFlightHud();

    setStatus('Starting render loop...');

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      heli.update(dt, controls.state, elapsed);
      neon.update(elapsed);
      particles.update(elapsed);
      placeChaseCamera(dt, false);

      const telemetry = heli.getTelemetry();
      const distFromCentre = Math.hypot(heli.group.position.x, heli.group.position.z);
      const overWater = distFromCentre > worldData.island.radiusX * 0.985;
      audio.update(telemetry, heli.group.position.y, overWater);

      renderer.render(scene, camera);

      frameCount++;
      if (now - lastStatsTime >= COCKPIT.renderer.statsIntervalMs) {
        fps = Math.round((frameCount * 1000) / (now - lastStatsTime));
        frameCount = 0;
        lastStatsTime = now;
        updateStats();
      }
      if (now - lastFlightHudTime >= COCKPIT.renderer.flightHudIntervalMs) {
        lastFlightHudTime = now;
        updateFlightHud();
      }
    }

    animate();
  } catch (e) {
    const step = statsEl ? statsEl.textContent : 'unknown';
    showFatal('BOOT FAILED at step: ' + step + '\n\n' + (e?.message || e) + '\n\n' + (e?.stack || ''));
  }
})();