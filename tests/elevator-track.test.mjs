import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/utils/elevatorTrack.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { floors, floorNumber, sampleElevator } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputText).toString('base64')
);

const stops = [0, 800, 1700];
const sample = (scroll, viewport = 600) => sampleElevator(stops, scroll, viewport);

test('keeps the doors open at every landing and outside the route', () => {
  assert.deepEqual(sample(-20), { floor: 0, position: 0, closure: 0 });
  assert.deepEqual(sample(800), { floor: 1, position: 1, closure: 0 });
  assert.deepEqual(sample(1700), { floor: 2, position: 2, closure: 0 });
  assert.deepEqual(sample(2200), sample(1700));
  assert.deepEqual(sampleElevator([], 0, 600), { floor: 0, position: 0, closure: 0 });
});

test('moves the car continuously and closes the doors only near the next landing', () => {
  assert.deepEqual(sample(400), { floor: 0, position: 0.5, closure: 0 });
  assert.deepEqual(sample(640), { floor: 0, position: 0.8, closure: 1 });
  assert.ok(sample(780).closure < sample(700).closure);
  assert.ok(sample(799).position < sample(800).position);
});

test('fits short viewport and short landing gaps without carrying motion past a stop', () => {
  const short = (scroll) => sampleElevator([0, 100], scroll, 200);
  assert.equal(short(50).closure, 0);
  assert.equal(short(80).closure, 1);
  assert.equal(short(100).closure, 0);
  assert.equal(sample(700, 200).floor, 0);
  assert.ok(sample(700, 200).closure < sample(700, 600).closure);
});

test('uses the final landing when adjacent anchors are clamped to the same scroll limit', () => {
  assert.deepEqual(sampleElevator([0, 100, 100], 100, 600), { floor: 2, position: 2, closure: 0 });
  assert.equal(new Set(floors.map(([id]) => id)).size, floors.length);
  assert.equal(floorNumber(0), '01');
  assert.equal(floorNumber(floors.length - 1), '10');
});
