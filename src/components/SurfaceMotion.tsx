import { useEffect, useRef } from 'react';
import { motion, useSpring } from 'framer-motion';

export default function SurfaceMotion() {
  const cursor = useRef<HTMLDivElement>(null);
  const x = useSpring(-100, { stiffness: 430, damping: 37 });
  const y = useSpring(-100, { stiffness: 430, damping: 37 });

  useEffect(() => {
    const enabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const halo = cursor.current!;
    let active: HTMLElement | null = null;
    const selector = '[data-magnetic], [data-tilt]';

    const reset = () => {
      if (!active) return;
      ['--mag-x', '--mag-y', '--tilt-x', '--tilt-y', '--reflect-x'].forEach((name) => active?.style.removeProperty(name));
      active = null;
    };
    const hide = () => {
      halo.removeAttribute('data-visible');
      reset();
    };
    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) {
        hide();
        return;
      }
      const interactive = event.target.closest('a, button, [role="button"]');
      const surface = event.target.closest<HTMLElement>(selector);
      if (!halo.hasAttribute('data-visible')) {
        x.jump(event.clientX);
        y.jump(event.clientY);
      }
      x.set(event.clientX);
      y.set(event.clientY);
      halo.dataset.visible = 'true';
      halo.dataset.context = interactive ? 'action' : surface ? 'surface' : 'default';

      if (surface !== active) {
        reset();
        active = surface;
      }
      if (!surface) return;
      const bounds = surface.getBoundingClientRect();
      const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
      const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
      if (surface.hasAttribute('data-magnetic')) {
        surface.style.setProperty('--mag-x', horizontal * 11 + 'px');
        surface.style.setProperty('--mag-y', vertical * 8 + 'px');
      } else {
        surface.style.setProperty('--tilt-x', vertical * -5 + 'deg');
        surface.style.setProperty('--tilt-y', horizontal * 6 + 'deg');
        surface.style.setProperty('--reflect-x', (horizontal + 0.5) * 100 + '%');
      }
    };

    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', hide, { passive: true });
    enabled.addEventListener('change', hide);
    return () => {
      hide();
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', hide);
      enabled.removeEventListener('change', hide);
    };
  }, [x, y]);

  return <motion.div ref={cursor} className="feather-cursor" style={{ x, y }} aria-hidden="true"><i /></motion.div>;
}
