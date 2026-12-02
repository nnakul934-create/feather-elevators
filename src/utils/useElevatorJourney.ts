import { useEffect, useState } from 'react';
import { useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { floors, sampleElevator } from './elevatorTrack';

export function useElevatorJourney() {
  const [display, setDisplay] = useState({ floor: 0, direction: 1, travelling: false });
  const reduced = useReducedMotion();
  const position = useMotionValue(0);
  const closure = useMotionValue(0);
  const car = useTransform(position, (value) => (reduced ? Math.floor(value) : value) * 22);

  useEffect(() => {
    const sections = floors.flatMap(([id]) => {
      const section = document.getElementById(id);
      return section ? [section] : [];
    });
    if (sections.length !== floors.length) return;

    let anchors: number[] = [];
    let viewport = 0;
    let previous = Math.max(0, window.scrollY);
    let frame = 0;
    let needsMeasurement = true;

    function update() {
      frame = 0;
      const scroll = Math.max(0, window.scrollY);
      if (needsMeasurement) {
        const topInset = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const maxScroll = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        viewport = window.innerHeight;
        anchors = sections.map((section) => Math.max(0, Math.min(maxScroll,
          section.getBoundingClientRect().top + scroll - topInset)));
        needsMeasurement = false;
      }

      const sample = sampleElevator(anchors, scroll, viewport);
      const direction = scroll === previous ? 0 : scroll > previous ? 1 : -1;
      const travelling = !reduced && sample.closure > 0.04;
      setDisplay((current) => {
        const nextDirection = direction || current.direction;
        return current.floor === sample.floor && current.direction === nextDirection && current.travelling === travelling
          ? current
          : { floor: sample.floor, direction: nextDirection, travelling };
      });
      previous = scroll;
      position.set(reduced ? sample.floor : sample.position);
      closure.set(reduced ? 0 : sample.closure);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function remeasure() {
      needsMeasurement = true;
      schedule();
    }

    const observer = new ResizeObserver(remeasure);
    sections.forEach((section) => observer.observe(section));
    window.addEventListener('resize', remeasure);
    window.addEventListener('scroll', schedule, { passive: true });
    update();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', remeasure);
      window.removeEventListener('scroll', schedule);
    };
  }, [closure, position, reduced]);

  return { ...display, position, closure, car };
}
