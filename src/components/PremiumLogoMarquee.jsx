import { useRef, useEffect, useMemo, useState, memo } from 'react';
import { motion, useMotionValue, useAnimationFrame, useReducedMotion } from 'framer-motion';

/**
 * PremiumLogoMarquee — cinematic, seamless client-logo showcase.
 *
 * Assets: ONLY the files in /public/pbh-logos (copied verbatim from "PBH LOGOS").
 *
 * • Sits on the existing dark page background (no white strip).
 * • Logos are OPTICALLY normalized: each `h` (px) is tuned per asset so the
 *   *visible* mark lands ~52–64px regardless of the transparent padding baked
 *   into the source file (height also reserves correct horizontal space, so
 *   nothing overlaps). Equal CSS sizes ≠ equal perceived size — hence per-logo h.
 * • Default = uniform white monochrome @ 0.7 (elegant on dark). Hover restores
 *   full brand colour + lift + scale + soft radial glow.
 * • Motion = Framer Motion frame loop (no CSS marquee hacks): infinite, seamless,
 *   extremely slow, eases to ~70% on hover (never pauses).
 */

const EASE = [0.16, 1, 0.3, 1];

// Uniform sizing — every logo rendered at the same height (object-contain).
const LOGOS = [
  { src: '/clients/logos/hero_lectro/hero_lectro_transparent.png', name: 'Hero Lectro' },
  { src: '/pbh-logos/arise-ventures.png',     name: 'Arise Ventures' },
  { src: '/pbh-logos/firefox.png',            name: 'Firefox' },
  { src: '/pbh-logos/leverage-edu.png',       name: 'Leverage Edu' },
  { src: '/pbh-logos/ebt.png',                name: 'EcoBiotraps' },
  { src: '/pbh-logos/nse.png',                name: 'NSE' },
  { src: '/pbh-logos/earthy-souls.png',       name: 'Earthy Souls' },
  { src: '/pbh-logos/navankur.png',           name: 'Navankur' },
  { src: '/pbh-logos/snow-leopard-trust.png', name: 'Snow Leopard Trust' },
  { src: '/pbh-logos/back-to-roots.png',      name: 'Back To Roots' },
  { src: '/pbh-logos/orf.png',                name: 'ORF' },
  { src: '/pbh-logos/param.png',              name: 'Param Science Centre' },
  { src: '/pbh-logos/veauli.png',             name: 'Veauli Techniks' },
  { src: '/pbh-logos/igf.png',                name: 'India Global Forum' },
  { src: '/pbh-logos/sayre.png',              name: 'Sayre Therapeutics' },
  { src: '/pbh-logos/kanti-sweets.png',       name: 'Kanti Sweets' },
  { src: '/pbh-logos/artboard6.png',          name: 'Bella Vita' },
  { src: '/pbh-logos/novus.png',              name: 'IIT Delhi' },
  { src: '/pbh-logos/nzii.png',               name: 'Net Zero India Initiative' },
  { src: '/pbh-logos/cepora.png',             name: 'CEPoRA - IIT Delhi' },
];

// Empty (transparent) space inside each logo file, measured from the image itself:
// [width / height, then the empty fraction on the left, right, top, bottom].
// Each logo keeps its tuned height, but the strip crops the empty space off its
// left and right, so the gap you see between any two logos is identical whatever
// padding the source file has. Re-measure when a logo is added or replaced.
const LOGO_TRIM = {
  '/clients/logos/hero_lectro/hero_lectro_transparent.png': [1, 0.0525, 0.0525, 0.4375, 0.4387],
  '/pbh-logos/arise-ventures.png': [2.3831, 0, 0.0118, 0.1424, 0.0633],
  '/pbh-logos/firefox.png': [1, 0.0725, 0.0575, 0.35, 0.3488],
  '/pbh-logos/leverage-edu.png': [1, 0.145, 0.13, 0.3738, 0.2625],
  '/pbh-logos/ebt.png': [2, 0.0539, 0.0184, 0.3273, 0.3094],
  '/pbh-logos/nse.png': [2.9457, 0, 0, 0, 0],
  '/pbh-logos/earthy-souls.png': [1, 0.135, 0.1212, 0.1325, 0.13],
  '/pbh-logos/navankur.png': [1, 0.08, 0.066, 0.212, 0.216],
  '/pbh-logos/snow-leopard-trust.png': [1.2134, 0.0616, 0.0616, 0.053, 0.0545],
  '/pbh-logos/back-to-roots.png': [0.7046, 0.2454, 0.1979, 0.1987, 0.2241],
  '/pbh-logos/orf.png': [2.0294, 0.083, 0.0764, 0.1471, 0.1203],
  '/pbh-logos/param.png': [1, 0.078, 0.062, 0.328, 0.328],
  '/pbh-logos/veauli.png': [1, 0.064, 0.048, 0.398, 0.398],
  '/pbh-logos/igf.png': [1, 0.126, 0.114, 0.262, 0.188],
  '/pbh-logos/sayre.png': [1.4139, 0.2814, 0.2731, 0.4228, 0.3813],
  '/pbh-logos/kanti-sweets.png': [1, 0.0352, 0.0664, 0.418, 0.375],
  '/pbh-logos/artboard6.png': [1, 0.0829, 0.0829, 0.4426, 0.4416],
  '/pbh-logos/novus.png': [1, 0.082, 0.134, 0.418, 0.386],
  '/pbh-logos/nzii.png': [2.1638, 0, 0, 0, 0],
  '/pbh-logos/cepora.png': [4.5198, 0.0063, 0.0037, 0.0254, 0.0621],
};

const getLogoBox = (src) => {
  const trim = LOGO_TRIM[src];
  if (!trim) return null;
  const [aspect, left, right] = trim;
  const shareX = Math.max(0.05, 1 - left - right);
  return {
    // width of the visible mark relative to the image's full height
    aspect: aspect * shareX,
    image: { width: `${100 / shareX}%`, height: '100%', left: `${-(left / shareX) * 100}%`, top: 0 },
  };
};

// ── Logos added in Sanity ──
// Nobody hand-tunes these, so the browser measures the empty space around each
// uploaded logo and crops it away. That gives them exactly the same gap as the
// built-in logos, and a height picked from the logo's own shape.
const CMS_SIZE_SCALE = { small: 0.8, medium: 1, large: 1.25 };
const NO_TRIM = { left: 0, right: 0, top: 0, bottom: 0, opaque: false };
const trimJobs = new Map();

const measureLogoTrim = (src) => {
  if (trimJobs.has(src)) return trimJobs.get(src);
  const job = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) { resolve(null); return; }
        const scale = Math.min(1, 512 / Math.max(w, h));
        const cw = Math.max(1, Math.round(w * scale));
        const ch = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, cw, ch);
        const { data } = ctx.getImageData(0, 0, cw, ch);
        let minX = cw, minY = ch, maxX = -1, maxY = -1, clear = 0;
        for (let y = 0; y < ch; y += 1) {
          for (let x = 0; x < cw; x += 1) {
            if (data[(y * cw + x) * 4 + 3] > 24) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            } else {
              clear += 1;
            }
          }
        }
        if (maxX < 0) { resolve(null); return; }
        resolve({
          aspect: w / h,
          left: minX / cw,
          right: (cw - 1 - maxX) / cw,
          top: minY / ch,
          bottom: (ch - 1 - maxY) / ch,
          opaque: clear === 0,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  trimJobs.set(src, job);
  return job;
};

// A logo moved into Sanity from the original hand-tuned set carries its measured
// empty space with it, valid for as long as its picture is the one it was measured
// from. It is then drawn exactly where the hand-tuned version sat.
const storedTrim = (logo) => {
  const t = logo.trim;
  if (!t || !t.assetRef || t.assetRef !== logo.assetRef || !(t.aspect > 0)) return null;
  return { aspect: t.aspect, left: t.left || 0, right: t.right || 0, top: t.top || 0, bottom: t.bottom || 0, opaque: false, stored: true };
};

const useCmsLogoBox = (logo) => {
  const fixed = logo.fromCMS ? storedTrim(logo) : null;
  const src = logo.fromCMS && !fixed ? logo.src : null;
  const [trim, setTrim] = useState(null);

  useEffect(() => {
    if (!src) return undefined;
    let alive = true;
    measureLogoTrim(src).then((result) => { if (alive) setTrim(result); });
    return () => { alive = false; };
  }, [src]);

  if (!logo.fromCMS) return null;
  // Until the measurement arrives (or if it cannot be made) the whole image is shown.
  const t = fixed || trim || { ...NO_TRIM, aspect: logo.aspect || 1.5 };
  const shareX = Math.max(0.05, 1 - t.left - t.right);
  const shareY = Math.max(0.05, 1 - t.top - t.bottom);
  const aspect = (t.aspect * shareX) / shareY;

  // Height of the visible logo. "Custom" uses the numbers typed in Sanity;
  // otherwise wide wordmarks sit shorter and compact marks taller.
  let height;
  let heightMobile;
  if (logo.size === 'custom' && logo.heightDesktop > 0) {
    height = logo.heightDesktop;
    heightMobile = logo.heightMobile > 0 ? logo.heightMobile : height * 0.72;
  } else {
    const natural = Math.min(120, Math.max(44, 150 / Math.sqrt(aspect)));
    height = Math.round(natural * (CMS_SIZE_SCALE[logo.size] || 1));
    heightMobile = height * 0.72;
  }

  return {
    aspect,
    opaque: t.opaque,
    height,
    heightMobile,
    // Keeps a hand-tuned logo at the exact height it always sat at in the strip.
    shiftY: t.stored ? ((t.top - t.bottom) / 2 / shareY) * 100 : 0,
    image: {
      width: `${100 / shareX}%`,
      height: `${100 / shareY}%`,
      left: `${-(t.left / shareX) * 100}%`,
      top: `${-(t.top / shareY) * 100}%`,
    },
  };
};

const CMS_STYLE_CLASS = {
  standard: 'pbh-logo',
  grey: 'pbh-logo-grayscale',
  invert: 'pbh-logo-vector-black-cutout',
  contrast: 'pbh-logo-vector-white-cutout',
};

// Asks Sanity for a picture just large enough to stay sharp on a high-density screen.
const cmsLogoUrl = (logo) => {
  const src = logo.src;
  if (!/cdn\.sanity\.io/.test(src) || /\.svg$/i.test(src)) return src;
  const t = storedTrim(logo);
  let h = 600;
  if (t && logo.size === 'custom' && logo.heightDesktop > 0) {
    const shareY = Math.max(0.05, 1 - t.top - t.bottom);
    h = Math.min(1600, Math.ceil(((logo.heightDesktop / shareY) * 2) / 50) * 50);
  }
  return `${src}?h=${h}&fit=max&auto=format`;
};

const LOGO_CASE_STUDY_ALIASES = {
  'Hero Lectro': ['hero lectro'],
  'Arise Ventures': ['arise ventures'],
  Firefox: ['firefox', 'firefox bikes', 'firefox bicycles'],
  'Leverage Edu': ['leverage edu'],
  EcoBiotraps: ['ecobiotraps', 'eco biotraps', 'ebt'],
  NSE: ['nse', 'national stock exchange'],
  'Earthy Souls': ['earthy souls'],
  Navankur: ['navankur'],
  'Snow Leopard Trust': ['snow leopard trust', 'snow leopard'],
  'Back To Roots': ['back to roots'],
  ORF: ['orf', 'observer research found', 'observer research foundation', 'observer research'],
  'Param Science Centre': ['param science centre', 'param innovation', 'param'],
  'Veauli Techniks': ['veauli techniks', 'veauli'],
  'India Global Forum': ['india global forum', 'igf'],
  'Sayre Therapeutics': ['sayre therapeutics', 'sayre'],
  'Kanti Sweets': ['kanti sweets'],
  'Bella Vita': ['bella vita'],
  'IIT Delhi': ['iit delhi'],
};

const BASE_SPEED = 140;   // px / second — faster cinematic pace
const SLOW_FACTOR = 0.4; // Slower on hover for readability

const normalizeMatchText = (value) => (
  (value || '')
    .toString()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
);

const compactMatchText = (value) => normalizeMatchText(value).replace(/\s+/g, '');

const matchAlias = (caseStudy, alias) => {
  const needle = normalizeMatchText(alias);
  const compactNeedle = compactMatchText(alias);
  if (!needle) return false;

  const haystacks = [
    normalizeMatchText(caseStudy?.client),
    normalizeMatchText(caseStudy?.title),
    normalizeMatchText(caseStudy?.id),
  ].filter(Boolean);

  return haystacks.some((haystack) => {
    const compactHaystack = haystack.replace(/\s+/g, '');
    return (
      haystack === needle ||
      haystack.includes(needle) ||
      compactHaystack === compactNeedle ||
      compactHaystack.includes(compactNeedle)
    );
  });
};

const findCaseStudyForLogo = (logo, caseStudies = []) => {
  const aliases = LOGO_CASE_STUDY_ALIASES[logo.name] || [logo.name];
  return aliases.reduce((match, alias) => match || caseStudies.find((caseStudy) => matchAlias(caseStudy, alias)), null);
};

const Logo = memo(({ logo, i, reduce, navigate, isClone = false }) => {
  const canNavigate = Boolean(navigate && logo.caseStudy?.id);
  const cmsBox = useCmsLogoBox(logo);

  const openCaseStudy = () => {
    if (canNavigate) navigate(`work/${logo.caseStudy.id}`);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openCaseStudy();
    }
  };

  const getSizeClass = (name) => {
    if (logo.fromCMS) return 'h-[140px] md:h-[200px]'; // Standardized size for CMS images
    
    const customSizes = {
      // BUMPED UP further per request
      'Sayre Therapeutics': 'h-[200px] md:h-[280px]',
      'IIT Delhi': 'h-[240px] md:h-[320px]',
      'Net Zero India Initiative': 'h-[90px] md:h-[125px]',
      'CEPoRA - IIT Delhi': 'h-[52px] md:h-[72px]',
      'Navankur': 'h-[160px] md:h-[220px]',
      
      'Kanti Sweets': 'h-[180px] md:h-[260px]',
      'Hero Lectro': 'h-[180px] md:h-[260px]',
      
      'Param Science Centre': 'h-[170px] md:h-[240px]',
      'Back To Roots': 'h-[170px] md:h-[240px]',
      'Bella Vita': 'h-[170px] md:h-[240px]',

      'Firefox': 'h-[145px] md:h-[200px]',
      'Leverage Edu': 'h-[145px] md:h-[200px]',
      'Veauli Techniks': 'h-[145px] md:h-[200px]',

      'Snow Leopard Trust': 'h-[130px] md:h-[180px]',
      'Earthy Souls': 'h-[130px] md:h-[180px]',
      'India Global Forum': 'h-[130px] md:h-[180px]',

      // REDUCED per request
      'EcoBiotraps': 'h-[100px] md:h-[130px]',

      'Arise Ventures': 'h-[65px] md:h-[85px]',
      'ORF': 'h-[65px] md:h-[85px]',
      'NSE': 'h-[50px] md:h-[70px]',
    };

    return (customSizes[name] || 'h-[75px] md:h-[100px]');
  };

  const getFilterClass = (name) => {
    if (logo.fromCMS) {
      if (logo.style && logo.style !== 'standard' && CMS_STYLE_CLASS[logo.style]) return CMS_STYLE_CLASS[logo.style];
      if (logo.invert) return 'pbh-logo-vector-black-cutout';
      // A logo with no transparent background would turn into a solid block.
      if (cmsBox?.opaque) return 'pbh-logo-grayscale';
      return 'pbh-logo';
    }

    if (name === 'Firefox') {
      return 'pbh-logo-vector-black-cutout';
    }
    if (['NSE', 'Arise Ventures'].includes(name)) {
      return 'pbh-logo-grayscale';
    }
    if (['Param Science Centre'].includes(name)) {
      return 'pbh-logo-vector-white-cutout';
    }
    return 'pbh-logo';
  };

  const box = logo.fromCMS ? cmsBox : (!logo.centerCrop ? getLogoBox(logo.src) : null);

  return (
    <motion.div
      className={`pbh-slot group relative shrink-0 flex items-center justify-center h-full ${canNavigate ? 'cursor-pointer' : ''}`}
      animate={reduce ? undefined : { y: [0, i % 2 ? -3.5 : 3.5, 0] }}
      transition={{ duration: 5.5 + (i % 5) * 0.6, repeat: Infinity, ease: 'easeInOut', delay: (i % 6) * 0.4 }}
      role={canNavigate ? 'link' : undefined}
      tabIndex={canNavigate && !isClone ? 0 : undefined}
      aria-label={canNavigate ? `View ${logo.caseStudy?.client || logo.name} case study` : undefined}
      onClick={canNavigate ? openCaseStudy : undefined}
      onKeyDown={canNavigate && !isClone ? handleKeyDown : undefined}
    >
      <div className="pbh-hover relative flex items-center justify-center h-full w-full">
        <span className="pbh-glow" aria-hidden="true" />
        {box ? (
          // A window exactly as wide as the visible mark; the image is placed so its
          // empty left and right edges fall outside the window.
          <span
            className={`pbh-logo-box relative z-10 block shrink-0 overflow-hidden ${logo.fromCMS ? 'pbh-cms-box' : getSizeClass(logo.name)}`}
            style={logo.fromCMS
              ? {
                  aspectRatio: String(box.aspect),
                  '--logo-h': `${box.height}px`,
                  '--logo-h-m': `${box.heightMobile}px`,
                  transform: box.shiftY ? `translateY(${box.shiftY}%)` : undefined,
                }
              : { aspectRatio: String(box.aspect) }}
          >
            <img
              src={logo.src}
              alt={logo.name}
              loading="lazy"
              decoding="async"
              draggable="false"
              className={`absolute max-w-none select-none ${getFilterClass(logo.name)}`}
              style={box.image}
            />
          </span>
        ) : (
        <img
          src={logo.src}
          alt={logo.name}
          loading="lazy"
          decoding="async"
          draggable="false"
          className={`relative z-10 w-auto max-w-none select-none ${logo.centerCrop ? 'object-cover w-[180px] h-[180px] rounded-full' : 'object-contain'} ${logo.centerCrop ? '' : getSizeClass(logo.name)} ${getFilterClass(logo.name)}`}
        />
        )}
      </div>
    </motion.div>
  );
});

const PremiumLogoMarquee = ({ navigate, caseStudies = [], clientLogos = [], hiddenLogos = [], title }) => {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const setWidth = useRef(0);
  const firstSet = useRef(null);
  const trackRef = useRef(null);
  const mobileMarquee = useRef(false);
  // PERF: track whether the marquee is in the viewport so we can pause the
  // useAnimationFrame loop when it is scrolled out of view.
  const isVisible = useRef(false);
  const sectionRef = useRef(null);

  const logos = useMemo(() => {
    // The strip is the list kept in Sanity, in that order. The built-in set is only
    // the fallback for when Sanity has no logos (or cannot be reached).
    const hidden = new Set((hiddenLogos || []).filter(Boolean));
    const fromSanity = (clientLogos || [])
      .filter((cl) => cl && cl.src)
      .map((cl) => {
        const logo = { ...cl, name: cl.name || 'Partner', centerCrop: false, fromCMS: true };
        return { ...logo, src: cmsLogoUrl(logo) };
      });
    const activeLogos = (fromSanity.length > 0 ? fromSanity : LOGOS).filter((logo) => !hidden.has(logo.name));
    return activeLogos.map((logo) => ({
      ...logo,
      caseStudy: findCaseStudyForLogo(logo, caseStudies),
    }));
  }, [clientLogos, hiddenLogos, caseStudies]);

  const speedTarget = useRef(1);
  const speedCurrent = useRef(1);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    mobileMarquee.current = mobileQuery.matches;
    const measure = () => {
      mobileMarquee.current = mobileQuery.matches;
      if (firstSet.current) {
        setWidth.current = firstSet.current.offsetWidth;
        if (setWidth.current > 0 && trackRef.current) {
          trackRef.current.style.setProperty('--pbh-mobile-marquee-duration', `${setWidth.current / BASE_SPEED}s`);
        }
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (firstSet.current) ro.observe(firstSet.current);
    window.addEventListener('resize', measure);

    // PERF: IntersectionObserver — pause RAF when not visible
    const io = new IntersectionObserver(
      ([entry]) => { isVisible.current = entry.isIntersecting; },
      { rootMargin: '200px' } // Start slightly before it enters viewport
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useAnimationFrame((_, delta) => {
    // Mobile uses a native CSS transform loop, independent of the RAF/visibility gate.
    if (reduce || mobileMarquee.current) return;
    // PERF: skip RAF work when off-screen
    if (!isVisible.current) return;
    const w = setWidth.current;
    if (!w) return;
    speedCurrent.current += (speedTarget.current - speedCurrent.current) * Math.min(1, delta / 260);
    let next = x.get() - (BASE_SPEED * speedCurrent.current * delta) / 1000;
    if (next <= -w) next += w;      // seamless wrap
    else if (next > 0) next -= w;
    x.set(next);
  });

  return (
    <motion.section
      ref={sectionRef}
      className="relative w-full overflow-hidden py-20 md:py-28"
      initial={{ opacity: 0, y: 40, filter: 'blur(16px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      <svg className="hidden absolute w-0 h-0" aria-hidden="true">
        <filter id="pbh-smart-white-cutout">
          <feColorMatrix type="matrix" values="
            0.2126 0.7152 0.0722 0 0
            0.2126 0.7152 0.0722 0 0
            0.2126 0.7152 0.0722 0 0
            0 0 0 1 0
          " />
          <feComponentTransfer>
            <feFuncR type="linear" slope="20" intercept="-19" />
            <feFuncG type="linear" slope="20" intercept="-19" />
            <feFuncB type="linear" slope="20" intercept="-19" />
          </feComponentTransfer>
        </filter>
        <filter id="pbh-smart-black-cutout">
          <feColorMatrix type="matrix" values="
            0.2126 0.7152 0.0722 0 0
            0.2126 0.7152 0.0722 0 0
            0.2126 0.7152 0.0722 0 0
            0 0 0 1 0
          " />
          <feComponentTransfer>
            <feFuncR type="linear" slope="-10" intercept="1.5" />
            <feFuncG type="linear" slope="-10" intercept="1.5" />
            <feFuncB type="linear" slope="-10" intercept="1.5" />
          </feComponentTransfer>
        </filter>
      </svg>

      {/* Heading */}
      <motion.div
        className="text-center mb-12 md:mb-16 px-6"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
      >
        <h2 className="t-display text-white/90 mb-4">
          {title || 'Our Partners'}
        </h2>
      </motion.div>

      {/* Marquee — contained light panel so the logos read clearly */}
      <div className="w-full border-y border-black/10">
        <div
          className="relative w-full h-[160px] md:h-[190px] overflow-hidden"
          style={{ backgroundColor: '#d4cefc' }}
          onMouseEnter={() => { speedTarget.current = SLOW_FACTOR; }}
          onMouseLeave={() => { speedTarget.current = 1; }}
        >
          {/* Edge fades into the panel */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-16 md:w-40" style={{ background: 'linear-gradient(to right, #d4cefc, rgba(212,206,252,0))' }} />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 md:w-40" style={{ background: 'linear-gradient(to left, #d4cefc, rgba(212,206,252,0))' }} />

          {/* Track — two identical sets translated by a single motion value */}
          <motion.div ref={trackRef} className="pbh-partner-marquee-track absolute top-0 left-0 h-full flex w-max items-center will-change-transform" style={{ x }}>
            <div ref={firstSet} className="flex items-center gap-16 md:gap-28 shrink-0 pl-16 md:pl-28">
              {logos.map((logo, i) => <Logo key={`a-${i}`} logo={logo} i={i} reduce={reduce} navigate={navigate} />)}
            </div>
            <div className="flex items-center gap-16 md:gap-28 shrink-0 pl-16 md:pl-28" aria-hidden="true">
              {logos.map((logo, i) => <Logo key={`b-${i}`} logo={logo} i={i} reduce={reduce} navigate={navigate} isClone />)}
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        .pbh-logo {
          filter: brightness(0);
          opacity: 0.7;
          transition: filter 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-logo { 
          filter: brightness(1);
          opacity: 1; 
        }

        .pbh-logo-vector-white-cutout {
          filter: url(#pbh-smart-white-cutout);
          opacity: 0.7;
          transition: filter 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-logo-vector-white-cutout { 
          filter: none;
          opacity: 1;
        }

        .pbh-logo-grayscale {
          filter: grayscale(100%) contrast(1.5) brightness(0.6);
          opacity: 0.8;
          transition: filter 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-logo-grayscale { 
          filter: grayscale(0%) contrast(1) brightness(1);
          opacity: 1;
        }

        .pbh-logo-vector-black-cutout {
          filter: url(#pbh-smart-black-cutout);
          opacity: 0.7;
          transition: filter 520ms cubic-bezier(0.16,1,0.3,1), opacity 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-logo-vector-black-cutout { 
          filter: none;
          opacity: 1;
        }

        /* Logos added in Sanity: height comes from the logo's own shape. */
        .pbh-cms-box { height: var(--logo-h-m); }
        @media (min-width: 768px) { .pbh-cms-box { height: var(--logo-h); } }

        .pbh-hover {
          transition: transform 0.3s ease;
        }
        .pbh-slot:hover .pbh-hover { transform: translateY(-5px) scale(1.06); }

        .pbh-glow {
          position: absolute;
          left: 50%; top: 50%;
          width: 200px; height: 130px;
          transform: translate(-50%,-50%) scale(0.7);
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%);
          filter: blur(26px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 520ms cubic-bezier(0.16,1,0.3,1),
                      transform 520ms cubic-bezier(0.16,1,0.3,1);
        }
        .pbh-slot:hover .pbh-glow { opacity: 1; transform: translate(-50%,-50%) scale(1); }

        /* Two identical logo sets: the second replaces the first at -50%.
           Native mobile animation avoids a stalled JS frame loop on touch browsers. */
        @keyframes pbh-mobile-partner-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        @media (max-width: 767px) and (prefers-reduced-motion: no-preference) {
          .pbh-partner-marquee-track {
            animation: pbh-mobile-partner-marquee var(--pbh-mobile-marquee-duration, 40s) linear infinite;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .pbh-logo, .pbh-hover, .pbh-glow { transition: none; }
        }
      `}</style>
    </motion.section>
  );
};

export default PremiumLogoMarquee;
