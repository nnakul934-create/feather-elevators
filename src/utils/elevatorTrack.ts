export const floors = [
  ['home', 'Lobby'], ['about', 'About'], ['calculator', 'Estimator'],
  ['services', 'Models'], ['specs', 'Comparison'], ['cabins', 'Cabins'],
  ['projects', 'Gallery'], ['testimonials', 'Reviews'], ['faq', 'FAQ'], ['contact', 'Contact'],
] as const;

export function floorNumber(index: number) {
  return String(index + 1).padStart(2, '0');
}

/** Positions are measured at each section's native anchor, in document pixels. */
export function sampleElevator(anchors: readonly number[], scroll: number, viewport: number) {
  const next = anchors.findIndex((anchor) => anchor > scroll);
  if (next <= 0) {
    const floor = next === -1 ? Math.max(0, anchors.length - 1) : 0;
    return { floor, position: floor, closure: 0 };
  }

  const floor = next - 1;
  const distance = anchors[next] - anchors[floor];
  const remaining = anchors[next] - scroll;
  const approach = Math.min(distance * 0.4, viewport * 0.55);
  const progress = 1 - remaining / distance;
  // The doors close and reopen in the approach to a landing. The same curve runs in reverse.
  const phase = approach > 0 ? Math.max(0, 1 - remaining / approach) : 0;
  const closure = Math.sin(Math.PI * phase) ** 2;
  return { floor, position: floor + progress, closure };
}
