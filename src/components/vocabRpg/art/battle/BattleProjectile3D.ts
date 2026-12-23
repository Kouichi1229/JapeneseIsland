import * as THREE from 'three';
import { capSegments } from '../../../../utils/canvasQuality';

export interface BattleProjectileRig {
  group: THREE.Group;
  launch: (ultimate: boolean, origin?: THREE.Vector3) => void;
  burst: (ultimate: boolean) => void;
  update: (elapsed: number) => void;
}

const START = new THREE.Vector3(-1.05, 1.2, 1.28);
const END = new THREE.Vector3(1.55, 1.15, -1.35);
const ARC = new THREE.Vector3(0.25, 2.15, 0.15);
const TRAIL_COUNT = 7;
const PARTICLE_COUNT = 22;

function quadratic(t: number, target: THREE.Vector3, start: THREE.Vector3) {
  const inverse = 1 - t;
  target.set(
    inverse * inverse * start.x + 2 * inverse * t * ARC.x + t * t * END.x,
    inverse * inverse * start.y + 2 * inverse * t * ARC.y + t * t * END.y,
    inverse * inverse * start.z + 2 * inverse * t * ARC.z + t * t * END.z,
  );
  return target;
}

/** 3D 言靈能量球：拖著立體光尾飛越空間，命中妖怪後炸出 3D 四散光球粒子。 */
export function createBattleProjectile(): BattleProjectileRig {
  const group = new THREE.Group();

  const orb = new THREE.Group();
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff7d6, transparent: true, opacity: 0.95 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), coreMat);
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.02, 8, capSegments(32)),
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending }),
  );
  ring.rotation.x = Math.PI / 2.4;
  orb.add(core, halo, ring);
  orb.visible = false;
  group.add(orb);

  const trailMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const trail = Array.from({ length: TRAIL_COUNT }, (_, index) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11 - index * 0.012, 12, 10), trailMat);
    puff.visible = false;
    group.add(puff);
    return puff;
  });

  const particles = Array.from({ length: PARTICLE_COUNT }, (_, index) => {
    const angle = (index / PARTICLE_COUNT) * Math.PI * 2;
    const lift = 0.25 + ((index * 7) % 10) / 12;
    const speed = 1.4 + ((index * 3) % 7) / 4;
    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(0.05 + ((index * 5) % 4) * 0.014, 10, 8),
      new THREE.MeshBasicMaterial({ color: index % 3 === 0 ? 0xfff7d6 : 0xfbbf24, transparent: true, opacity: 0 }),
    );
    particle.visible = false;
    group.add(particle);
    return {
      mesh: particle,
      velocity: new THREE.Vector3(Math.cos(angle) * speed, lift * 2.1, Math.sin(angle) * speed),
      start: -1,
    };
  });

  let startedAt = -1;
  let duration = 0.55;
  let ultimateRun = false;
  const origin = START.clone();

  const launch = (ultimate: boolean, launchOrigin?: THREE.Vector3) => {
    if (launchOrigin) origin.copy(launchOrigin);
    else origin.copy(START);
    startedAt = -1;
    ultimateRun = ultimate;
    duration = ultimate ? 0.78 : 0.55;
    orb.visible = true;
    orb.scale.setScalar(ultimate ? 1.7 : 1);
    trail.forEach((puff) => { puff.visible = true; });
  };

  const burst = (ultimate: boolean) => {
    particles.forEach((particle, index) => {
      particle.start = -1;
      particle.mesh.visible = true;
      particle.mesh.scale.setScalar(ultimate ? 1.5 : 1);
      particle.mesh.position.copy(END);
      particle.mesh.material.opacity = 1;
      const angle = (index / PARTICLE_COUNT) * Math.PI * 2;
      const speed = (ultimate ? 2.3 : 1.6) + ((index * 3) % 7) / 5;
      particle.velocity.set(Math.cos(angle) * speed, 1.2 + ((index * 7) % 10) / 6, Math.sin(angle) * speed * 0.7);
    });
  };

  const update = (elapsed: number) => {
    if (startedAt < 0 && orb.visible) startedAt = elapsed;
    if (startedAt >= 0) {
      const t = (elapsed - startedAt) / duration;
      if (t >= 1) {
        orb.visible = false;
        trail.forEach((puff) => { puff.visible = false; });
        startedAt = -1;
      } else {
        quadratic(t, orb.position, origin);
        orb.rotation.y = elapsed * 9;
        orb.rotation.z = elapsed * 5;
        trail.forEach((puff, index) => {
          const lag = Math.max(0, t - (index + 1) * 0.045);
          quadratic(lag, puff.position, origin);
          puff.scale.setScalar((1 - index / TRAIL_COUNT) * (ultimateRun ? 1.6 : 1));
        });
      }
    }

    particles.forEach((particle) => {
      if (!particle.mesh.visible) return;
      if (particle.start < 0) particle.start = elapsed;
      const age = elapsed - particle.start;
      if (age > 0.85) {
        particle.mesh.visible = false;
        return;
      }
      particle.velocity.y -= 4.2 * 0.016;
      particle.mesh.position.addScaledVector(particle.velocity, 0.016);
      particle.mesh.material.opacity = 1 - age / 0.85;
    });
  };

  return { group, launch, burst, update };
}
