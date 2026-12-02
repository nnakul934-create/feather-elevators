import { motion, useTransform, type MotionValue } from 'framer-motion';

export function ElevatorDoors({ closure }: { closure: MotionValue<number> }) {
  const left = useTransform(closure, [0, 1], ['-101%', '0%']);
  const right = useTransform(closure, [0, 1], ['101%', '0%']);
  return (
    <div className="elevator-doors" aria-hidden="true">
      <motion.i style={{ x: left }} />
      <motion.i style={{ x: right }} />
    </div>
  );
}

export default function ElevatorCabin({ position, closure }: {
  position: MotionValue<number>;
  closure: MotionValue<number>;
}) {
  const shaftY = useTransform(position, (value) => value * 112);
  const reflectedY = useTransform(position, (value) => value * -18);
  const intensity = useTransform(closure, [0, 1], [0.36, 0.72]);

  return (
    <div className="elevator-cabin" aria-hidden="true">
      <div className="elevator-aperture">
        <motion.div className="elevator-shaft" style={{ y: shaftY }} />
        <ElevatorDoors closure={closure} />
      </div>
      <div className="elevator-wall elevator-wall-left" />
      <div className="elevator-wall elevator-wall-right" />
      <div className="elevator-ceiling" />
      <motion.div className="elevator-spill" style={{ y: reflectedY, opacity: intensity }} />
    </div>
  );
}
