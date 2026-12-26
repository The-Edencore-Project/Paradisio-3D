import { COCKPIT } from './cockpit.js';

export function countSceneTriangles(root) {
  let total = 0;
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const g = o.geometry;
    const per = g.index
      ? g.index.count / 3
      : (g.attributes.position ? g.attributes.position.count / 3 : 0);
    total += per * (o.isInstancedMesh ? o.count : 1);
  });
  return total;
}

function perInstanceTriangles(mesh) {
  if (!mesh || !mesh.geometry) return 0;
  const g = mesh.geometry;
  return g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
}

export function applyBudgetGuard(scene, target, currentTotal) {
  let total = currentTotal;
  const get = (name) => scene.getObjectByName(name);

  // 1) windows — shuffled at build time, so trimming is a uniform subset
  const windows = get('City_Windows');
  if (total > target && windows) {
    const per = perInstanceTriangles(windows);
    if (per > 0) {
      const over = total - target;
      const remove = Math.min(windows.count - 1, Math.ceil(over / per));
      if (remove > 0) {
        windows.count -= remove;
        total -= remove * per;
        console.info(`[Paradisio] budget guard: windows thinned to ${windows.count}`);
      }
    }
  }

  // 2) palms — tail first (park palms were appended after road palms)
  const palmTrunks = get('Palm_Trunks');
  const palmFronds = get('Palm_Fronds');
  if (total > target && palmTrunks && palmFronds) {
    const perTrunk = perInstanceTriangles(palmTrunks);
    const perFrond = perInstanceTriangles(palmFronds);
    const fpp = COCKPIT.palms.frondsPerPalm;
    const perPalm = perTrunk + perFrond * fpp;
    if (perPalm > 0) {
      const over = total - target;
      const remove = Math.min(palmTrunks.count - 1, Math.ceil(over / perPalm));
      if (remove > 0) {
        palmTrunks.count -= remove;
        palmFronds.count = palmTrunks.count * fpp;
        total -= remove * perPalm;
        console.info(`[Paradisio] budget guard: palms thinned to ${palmTrunks.count}`);
      }
    }
  }

  // 3) street lamps — tail first
  const lampPoles = get('Street_Lamp_Poles');
  const lampBulbs = get('Street_Lamp_Bulbs');
  if (total > target && lampPoles && lampBulbs) {
    const perLamp = perInstanceTriangles(lampPoles) + perInstanceTriangles(lampBulbs);
    if (perLamp > 0) {
      const over = total - target;
      const remove = Math.min(lampPoles.count - 1, Math.ceil(over / perLamp));
      if (remove > 0) {
        lampPoles.count -= remove;
        lampBulbs.count -= remove;
        total -= remove * perLamp;
        console.info(`[Paradisio] budget guard: lamps thinned to ${lampPoles.count}`);
      }
    }
  }

  // 4) road dashes — tail first
  const dashes = get('Road_Centre_Dashes');
  if (total > target && dashes) {
    const per = perInstanceTriangles(dashes);
    if (per > 0) {
      const over = total - target;
      const remove = Math.min(dashes.count - 1, Math.ceil(over / per));
      if (remove > 0) {
        dashes.count -= remove;
        total -= remove * per;
        console.info(`[Paradisio] budget guard: dashes thinned to ${dashes.count}`);
      }
    }
  }

  return total;
}