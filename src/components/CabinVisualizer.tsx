import { useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { sitePath } from '../utils/sitePath';

const cabinThemes = [
  {
    id: 'gold',
    name: 'The Imperial Gold',
    category: 'Signature Luxury',
    image: sitePath('600.jpg'),
    description:
      'Brushed champagne gold stainless steel with warm perimeter illumination and mirror-finish accents.',
    specifications: {
      walls: 'Hairline Champagne Gold PVD Stainless Steel',
      ceiling: 'Laser-cut geometric pattern with indirect ambient LED',
      floor: 'Imported Italian Botticino Marble',
      handrail: 'Ergonomic round brass anodized rail',
      panel: 'Capacitive black glass touch COP with floor indicator',
    },
  },
  {
    id: 'glass',
    name: 'The Crystal Panorama',
    category: 'Architectural Glass',
    image: sitePath('e200.webp'),
    description:
      'Curved and flat laminated safety glass creating an airy, light-filled focal point inside your residence.',
    specifications: {
      walls: '10+10 mm Toughened & Laminated Ultra-Clear Glass',
      ceiling: 'Ultra-thin circular starlight LED panel',
      floor: 'White Statuario Marble inlay',
      handrail: 'Floating stainless steel rail with hidden bracket',
      panel: 'Slimline column glass COP with white OLED display',
    },
  },
  {
    id: 'noir',
    name: 'The Modern Noir',
    category: 'Contemporary Minimalist',
    image: sitePath('500.jpg'),
    description:
      'Deep titanium black with moody atmospheric lighting, designed for contemporary architectural duplexes.',
    specifications: {
      walls: 'Matte Black Titanium Hairline with Charcoal Mirrors',
      ceiling: 'Black powder-coated frame with warm 3000K downlights',
      floor: 'Nero Marquina Quartz with golden veins',
      handrail: 'Matte black architectural tubular bar',
      panel: 'Minimalist integrated push buttons with gold backlit rings',
    },
  },
  {
    id: 'bespoke',
    name: 'The Villa Heritage',
    category: 'Bespoke Custom',
    image: sitePath('residential-optimized.webp'),
    description:
      'Rich natural Burmese teak wood veneer harmonized with warm bronze detailing and soft fabric textures.',
    specifications: {
      walls: 'Natural Teak & Walnut fluted panels with brass trim',
      ceiling: 'Cove-lit acoustic wood-slat design',
      floor: 'Custom parquet hardwood or natural stone',
      handrail: 'Hand-stitched leather wrapped handrail',
      panel: 'Vintage bronze finish faceplate with chime speaker',
    },
  },
];

export default function CabinVisualizer() {
  const [selectedCabin, setSelectedCabin] = useState(cabinThemes[0]);

  const reducedMotion = useReducedMotion();
  const currentRequest = useRef(0);

  async function selectCabin(cabin: typeof selectedCabin) {
    const request = ++currentRequest.current;
    if (cabin === selectedCabin) return;
    const image = new Image();
    image.src = cabin.image;
    try {
      await image.decode();
    } catch {
      return;
    }
    if (request === currentRequest.current) setSelectedCabin(cabin);
  }

  return (
    <section id="cabins" className="relative px-4 sm:px-6 lg:px-12 py-20 bg-[#09080b] border-t border-white/10">
      <div className="mx-auto max-w-6xl">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-brand-gold font-semibold mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Interior Aesthetics</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-white font-bold leading-tight">
            Curated Cabin Collections
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#d1c2af]">
            Every Feather elevator cabin is an architectural gallery piece designed to seamlessly complement your interior decor.
          </p>
        </div>

        <div className="cabin-studio p-4 sm:p-8 lg:p-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mb-6 sm:mb-9" role="group" aria-label="Cabin finishes">
            {cabinThemes.map((cabin) => (
              <button key={cabin.id} type="button" aria-pressed={selectedCabin.id === cabin.id}
                onClick={() => void selectCabin(cabin)}
                className="rounded-md border border-white/15 bg-white/5 px-3 py-3 text-sm font-semibold text-white transition-colors hover:border-brand-gold">
                {cabin.name}
              </button>
            ))}
          </div>
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="cabin-image lg:col-span-7 relative overflow-hidden rounded-md border border-white/15 bg-[#1b1510]">
              <AnimatePresence initial={false}>
                <motion.img key={selectedCabin.id} src={selectedCabin.image} alt=""
                  loading={selectedCabin === cabinThemes[0] ? 'lazy' : 'eager'} decoding="async"
                  initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.42 }}
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6">
                <span className="text-xs uppercase tracking-wider text-brand-gold font-bold">{selectedCabin.category}</span>
                <h3 className="text-2xl sm:text-3xl text-white">{selectedCabin.name}</h3>
              </div>
            </div>
            {/* Specifications Details (5 Cols) */}
            <div className="lg:col-span-5 space-y-6" aria-live="polite">
              <div>
                <span className="text-xs uppercase tracking-[0.2em] text-brand-gold font-semibold">
                  Architectural Specifications
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif text-white font-bold mt-1">
                  {selectedCabin.name}
                </h3>
                <p className="text-sm text-[#d0c2af] mt-2 leading-relaxed">{selectedCabin.description}</p>
              </div>

              {/* Spec list */}
              <div className="space-y-3.5 border-t border-b border-white/10 py-5 text-xs">
                {Object.entries(selectedCabin.specifications).map(([key, val]) => (
                  <div key={key} className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-2">
                    <span className="text-white/60 capitalize font-medium">{key}:</span>
                    <span className="text-white font-semibold sm:text-right">{val}</span>
                  </div>
                ))}
              </div>

              {/* Action */}
              <div className="pt-2">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 w-full rounded-2xl bg-gradient-to-r from-[#ECC876] via-[#C4A664] to-[#A3823A] py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#0a0a0b] shadow-gold hover:scale-[1.02] active:scale-98 transition"
                >
                  <span>Request Finish Samples</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
