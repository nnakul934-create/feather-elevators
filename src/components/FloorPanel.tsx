import { useRef, useState } from 'react';
import { motion, type MotionValue } from 'framer-motion';
import { ChevronDown, ChevronUp, PanelTop } from 'lucide-react';

import { floorNumber, floors } from '../utils/elevatorTrack';

interface FloorPanelProps {
  floor: number;
  direction: number;
  travelling: boolean;
  car: MotionValue<number>;
}

export default function FloorPanel({ floor, direction, travelling, car }: FloorPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <nav className="floor-panel" aria-label="Elevator floor navigation" onKeyDown={(event) => {
      if (event.key === 'Escape' && expanded) {
        setExpanded(false);
        toggle.current?.focus();
        event.stopPropagation();
      }
    }}>
      <div className="floor-display" data-travelling={travelling} aria-hidden="true">
        <div className="floor-direction">
          <ChevronUp data-lit={direction === 1} size={12} />
          <ChevronDown data-lit={direction === -1} size={12} />
        </div>
        {floorNumber(floor)}
      </div>
      <button ref={toggle} type="button" className="floor-toggle" aria-expanded={expanded}
        aria-controls="floor-stops" aria-label={'Floor ' + floorNumber(floor) + ', ' + floors[floor][1] + '. Choose a floor'}
        onClick={() => setExpanded(!expanded)}>
        <PanelTop size={15} aria-hidden="true" />
        {direction === 1 ? <ChevronUp size={12} aria-hidden="true" /> : <ChevronDown size={12} aria-hidden="true" />}
        {floorNumber(floor)}
      </button>
      <div id="floor-stops" className="floor-stops" data-expanded={expanded}>
        <div className="floor-shaft" aria-hidden="true"><motion.i style={{ y: car }} /></div>
        {floors.map(([id, name], index) => (
          <a key={id} href={'#' + id} aria-current={floor === index ? 'location' : undefined}
            onClick={() => {
              if (expanded) {
                setExpanded(false);
                toggle.current?.focus();
              }
            }}>
            <span className="floor-number">{floorNumber(index)}</span><span className="floor-name">{name}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
