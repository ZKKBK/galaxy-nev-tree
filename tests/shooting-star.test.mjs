import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Vector3 } from 'three';
import { ShootingStar } from '../src/scene/ShootingStar.js';

const camera = new PerspectiveCamera();
camera.position.set(0, 5, 27);

test('shooting stars can start at separate times and overlap', (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  const stars = [new ShootingStar(1), new ShootingStar(1.5)];
  t.after(() => stars.forEach((star) => star.dispose()));
  const update = (dt, progress = 1) => {
    stars.forEach((star) => star.update(dt, camera, progress));
    return stars.map((star) => star.mesh.visible);
  };

  assert.deepEqual(update(2, 0.97), [false, false]);
  assert.deepEqual(update(0.5), [false, false]);
  assert.deepEqual(update(0.5), [true, false]);
  assert.deepEqual(update(0.5), [true, true]);
});

test('a shooting star uses a slower, longer flight and draws its full trail', (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  const star = new ShootingStar();
  t.after(() => star.dispose());
  for (let i = 0; i < 80 && !star.mesh.visible; i++) star.update(0.05, camera, 1);
  assert.equal(star.mesh.visible, true);

  assert.ok(star.duration >= 2.9, 'meteor flight should be slowed down');
  assert.ok(star.speed <= 14, 'meteor travel speed should be gentler');
  star.update(2.1, camera, 1);
  const tail = new Vector3().fromArray(star.positions, 0).lerp(new Vector3().fromArray(star.positions, 3), 0.5);
  const head = new Vector3().fromArray(star.positions, 6).lerp(new Vector3().fromArray(star.positions, 9), 0.5);
  assert.ok(Math.abs(head.distanceTo(tail) - star.trailLength) < 1e-5);
  star.update(1.0, camera, 1);
  assert.equal(star.mesh.visible, true);
  star.update(0.3, camera, 1);
  assert.equal(star.mesh.visible, false);
});
