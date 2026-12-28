import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createNightLife(buildings, worldData) {
  const NL = COCKPIT.nightLife;
  const noop = { update: () => {} };

  if (!NL || !NL.enabled) return noop;

  const windowsMesh = buildings?.userData?.windowsMesh;
  const windowItems = buildings?.userData?.windowItems;

  if (!windowsMesh || !windowItems || windowItems.length === 0) return noop;

  let lastUpdate = -1;
  const tmp = new THREE.Color();
  const duration = NL.durationSeconds;

  function update(time) {
    if (time - lastUpdate < NL.toggleEverySeconds) return;
    lastUpdate = time;

    const progress = Math.min(1, time / duration);
    const count = windowsMesh.count;

    for (let i = 0; i < count; i++) {
      const w = windowItems[i];
      if (!w) continue;

      if (w.state === undefined) w.state = true;

      if (progress > w.sleepAt) {
        w.state = false;
      } else if (Math.random() < NL.toggleChance) {
        w.state = !w.state;
      }

      tmp.copy(w.color);
      if (!w.state) tmp.multiplyScalar(NL.offDim);
      windowsMesh.setColorAt(i, tmp);
    }

    if (windowsMesh.instanceColor) {
      windowsMesh.instanceColor.needsUpdate = true;
    }
  }

  return { update };
}