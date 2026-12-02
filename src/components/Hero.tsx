import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowDown, Calculator, CheckCircle2, FileText } from 'lucide-react';
import { ElevatorDoors } from './ElevatorCabin';
import { sitePath } from '../utils/sitePath';

const scenes = [
  { name: 'Penthouse lift', image: 'hero-penthouse.webp' },
  { name: 'Private lobby', image: 'hero-lobby.webp' },
  { name: 'Cabin interior', image: 'hero-cabin.webp' },
];

const pillars = [
  ['Zero Pit / 100mm', 'No digging required'],
  ['Whisper-Quiet <45dB', 'Serene home acoustics'],
  ['100% ARD Safety', 'Automatic power backup'],
  ['Single Phase 220V', 'Runs on standard power'],
];

export default function Hero({ closure }: { closure: MotionValue<number> }) {
  const [scene, setScene] = useState(0);
  const [loadedScenes, setLoadedScenes] = useState([0]);
  const currentRequest = useRef(0);

  async function selectScene(index: number) {
    const request = ++currentRequest.current;
    if (!loadedScenes.includes(index)) {
      const image = new Image();
      image.src = sitePath(scenes[index].image);
      try {
        await image.decode();
      } catch {
        return;
      }
      if (request !== currentRequest.current) return;
      setLoadedScenes((loaded) => loaded.includes(index) ? loaded : [...loaded, index]);
    }
    setScene(index);
  }
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const parallax = useTransform(scrollY, [0, 900], [0, 100]);

  return (
    <section id="home" className="feather-hero" aria-labelledby="hero-title">
      <motion.div className="hero-scenes" style={{ y: reduced ? 0 : parallax }} aria-hidden="true">
        {scenes.map(({ image }, index) => loadedScenes.includes(index) && (
          <motion.img key={image} src={sitePath(image)} alt="" decoding="async"
            srcSet={index === 0 ? sitePath('hero-penthouse-small.webp') + ' 900w, ' + sitePath(image) + ' 1800w' : undefined}
            sizes={index === 0 ? '100vw' : undefined}
            initial={index === 0 || reduced ? false : { opacity: 0, scale: 1.045 }}
            animate={{ opacity: scene === index ? 1 : 0, scale: reduced || scene === index ? 1 : 1.045 }}
            transition={{ duration: reduced ? 0 : 0.72, ease: 'easeInOut' }}
            style={{ zIndex: scene === index ? 1 : 0 }} />
        ))}
      </motion.div>
      <ElevatorDoors closure={closure} />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-architecture" aria-hidden="true" />
      {!reduced && <div className="hero-doors" aria-hidden="true"><i /><i /></div>}

      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow hero-reveal">Architectural Residential Elevators <span>·</span> German Precision</p>
          <h1 id="hero-title" className="hero-title hero-reveal">
            Quiet Elegance.<br /><em>Effortless Motion.</em>
          </h1>
          <p className="hero-description hero-reveal">
            Crafting luxury home lifts for private residences, villas, and duplexes.
            Whisper-quiet hydraulics, seamless glass panoramic shafts, and bespoke Italian interiors.
          </p>
          <div className="hero-actions hero-reveal">
            <a href="#calculator" className="metal-action" data-magnetic>
              <Calculator size={17} aria-hidden="true" /> Calculate Lift Price
            </a>
            <a href="#contact" className="glass-action" data-magnetic>Book Site Survey</a>
            <a href={sitePath('/quotation')} className="portal-action">
              <FileText size={16} aria-hidden="true" /> Client Portal
            </a>
          </div>
        </div>
        <div className="hero-scene-controls" role="group" aria-label="Hero photography">
          {scenes.map(({ name }, index) => (
            <button key={name} type="button" aria-pressed={scene === index}
              onClick={() => void selectScene(index)}>
              {name}
            </button>
          ))}
        </div>
        <div className="hero-pillar-row">
          <ul className="hero-pillars">
            {pillars.map(([title, desc]) => (
              <li key={title}>
                <CheckCircle2 size={16} aria-hidden="true" />
                <div><strong>{title}</strong><span>{desc}</span></div>
              </li>
            ))}
          </ul>
          <a href="#about" className="hero-explore">Explore <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
