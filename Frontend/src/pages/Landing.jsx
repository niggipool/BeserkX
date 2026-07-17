import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  createContext,
  useContext,
} from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  FaDumbbell,
  FaChartLine,
  FaFire,
  FaUserShield,
  FaMobileAlt,
  FaWifi,
  FaBolt,
  FaHammer,
  FaBook,
  FaUserCircle,
  FaGithub,
  FaLinkedin,
  FaBars,
  FaTimes,
  FaSun,
  FaMoon,
  FaChevronDown,
  FaAppleAlt,
  FaShareSquare,
  FaPlusSquare,
} from "react-icons/fa";
import {
  GiBroadsword,
  GiCrossedSwords,
  GiAnvil,
  GiFlame,
} from "react-icons/gi";
import "./Landing.css";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, useGLTF } from "@react-three/drei";
import { Suspense } from "react";
import SoloHero from "./SoloHero";
import Lenis from "lenis";

/* ============================================================================
   THEME CONTEXT
   ========================================================================== */

const ThemeContext = createContext({ theme: "dark", toggleTheme: () => {} });
const useTheme = () => useContext(ThemeContext);

/* ============================================================================
   SMALL UTILITIES
   ========================================================================== */

/** Animate a number from 0 to `value` once it scrolls into view. */
function useCountUp(value, { duration = 1.6, inView } = {}) {
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    const start = performance.now();
    const raf = (now) => {
      const progress = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(raf);
      else setDisplay(value);
    };
    requestAnimationFrame(raf);
  }, [inView, value, duration]);

  return display;
}

/** Fires `onEnter` the first time the element scrolls into the viewport. */
function useInView(options = { threshold: 0.3 }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setInView(true);
    }, options);
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [ref, inView];
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  show: (i = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] },
  }),
};

function Reveal({
  children,
  className = "",
  variants = fadeUp,
  custom = 0,
  once = true,
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.25 }}
      variants={variants}
      custom={custom}
    >
      {children}
    </motion.div>
  );
}

/** Wraps a button/link with a cursor-tracked highlight + press feedback. */
function BxButton({
  as: Tag = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  const { theme } = useTheme();
  const onMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty(
      "--rx",
      `${((e.clientX - rect.left) / rect.width) * 100}%`,
    );
    e.currentTarget.style.setProperty(
      "--ry",
      `${((e.clientY - rect.top) / rect.height) * 100}%`,
    );
  };

  const base =
    "bx-ripple relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm sm:text-base tracking-wide transition-all duration-300 select-none";

  const variants = {
    primary:
      theme === "dark"
        ? "bg-gradient-to-r  from-[var(--bx-crimson)] to-[var(--bx-crimson-bright)]  text-white shadow-[0_0_20px_rgba(226,35,63,0.35)] hover:shadow-[0_0_36px_rgba(226,35,63,0.6)] hover:-translate-y-0.5"
        : "bg-gradient-to-r from-[#b8860b] to-[#d4af37] text-white shadow-[0_0_20px_rgba(59,109,240,0.3)] hover:shadow-[0_0_40px_rgba(212,175,55,.35)] hover:-translate-y-0.5",
    ghost:
      theme === "dark"
        ? "border border-[var(--bx-silver-dim)]/40 text-[var(--bx-silver)] hover:border-[var(--bx-crimson-bright)] hover:text-white hover:-translate-y-0.5"
        : "border border-black/15 text-black/70 hover:border-[var(--bx-blue)] hover:text-[var(--bx-gold)] hover:-translate-y-0.5",
  };

  return (
    <Tag
      className={`${base} ${variants[variant]} ${className}`}
      onMouseMove={onMouseMove}
      {...props}
    >
      {children}
    </Tag>
  );
}

/* ============================================================================
   AMBIENT BACKGROUND (fog / embers / moon — dark, clouds / dust — light)
   ========================================================================== */

function AmbientBackground() {
  const { theme } = useTheme();

  const embers = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        delay: Math.random() * 12,
        duration: 9 + Math.random() * 10,
        drift: `${(Math.random() - 0.5) * 80}px`,
      })),
    [],
  );

  const dust = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 3 + Math.random() * 3,
        delay: Math.random() * 6,
      })),
    [],
  );

  if (theme === "dark") {
    return (
      <div className="absolute inset-0 -z-10 overflow-hidden bg-[var(--bx-black)]">
        {/* moon */}
        {/* fog layers */}
        <div className="bx-fog-a absolute -left-1/4 top-1/3 h-[60vh] w-[140%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(70,10,20,0.35),transparent_65%)] blur-2xl" />
        <div className="bx-fog-b absolute -left-1/3 top-2/3 h-[50vh] w-[140%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(20,20,25,0.5),transparent_60%)] blur-2xl" />
        {/* embers */}

        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0)_0%,rgba(0,0,0,0.6)_100%)]" />
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 -z-10 overflow-hidden "
      style={{
        background: `
linear-gradient(
180deg,
#faf8f4 0%,
#f3ede4 100%
)
`,
      }}
    >
      <div className="bx-cloud absolute -top-10 left-0 h-64 w-[70%] rounded-full bg-[#fff7df] blur-3xl" />
      <div className="bx-cloud absolute top-24 right-[-10%] h-52 w-[60%] rounded-full bg-[#f5ead0] blur-3xl [animation-direction:alternate-reverse]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,154,61,0.10),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(59,109,240,0.10),transparent_45%)]" />
      {dust.map((d) => (
        <span
          key={d.id}
          className="bx-float-slow absolute rounded-full bg-[var(--bx-gold)]/50"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ============================================================================
   NAVBAR
   ========================================================================== */

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Screenshots", href: "#showcase" },
  { label: "Progress", href: "#progress" },
  { label: "Download", href: "#download" },
  { label: "FAQ", href: "#faq" },
];

function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#top");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const sections = NAV_LINKS.map((link) => ({
        id: link.href,
        element: document.querySelector(link.href),
      }));

      let current = "#top";

      for (const section of sections) {
        if (!section.element) continue;

        const rect = section.element.getBoundingClientRect();

        if (rect.top <= 120 && rect.bottom >= 120) {
          current = section.id;
          break;
        }
      }

      setActive(current);
    };

    window.addEventListener("scroll", onScroll);
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const surface =
    theme === "dark"
      ? scrolled
        ? "bg-black border-white/10"
        : "bg-transparent border-transparent"
      : scrolled
        ? "bg-[#fff7df] border-black/10"
        : "bg-transparent border-transparent";

  return (
    <header className="fixed top-5 left-1/2 z-50 -translate-x-1/2 w-[95%] max-w-7xl">
      <div
        className={`
      w-full max-w-7xl
      rounded-2xl border
      transition-all duration-500
      backdrop-blur-2xl

      ${
        theme === "dark"
          ? "border-white/10 bg-black/40 shadow-[0_0_40px_rgba(139,0,0,.15)]"
          : "border-black/10 bg-white/70 shadow-xl"
      }

      ${scrolled ? "py-3 px-6" : "py-4 px-8"}
    `}
      >
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between transition-all duration-500 ${
            scrolled ? "py-1" : "py-2"
          }`}
        >
          <a
            href="#top"
            className="bx-display flex items-center gap-2 text-xl font-bold tracking-wide"
          >
            <h1 className="bx-display flex items-center text-2xl font-bold tracking-[0.15em]">
              <span className={theme === "dark" ? "text-white" : "text-black"}>
                Berserk
              </span>

              <span
                className="
      ml-1
      text-[var(--bx-crimson-bright)]
      drop-shadow-[0_0_12px_rgba(220,38,38,.9)]
    "
              >
                X
              </span>
            </h1>
          </a>

          <ul className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`group relative px-1 py-2 text-sm font-medium tracking-wide transition-all duration-300 ${
                    active === link.href
                      ? theme === "dark"
                        ? "text-white font-semibold"
                        : "text-black font-semibold"
                      : theme === "dark"
                        ? "text-[var(--bx-silver)]/80 hover:text-white"
                        : "text-black/70 hover:text-black"
                  }`}
                >
                  {link.label}

                  <span
                    className={`absolute left-0 -bottom-1 h-[2px] w-full origin-left rounded-full transition-transform duration-300 ${
                      active === link.href
                        ? "scale-x-100 bg-[var(--bx-crimson-bright)]"
                        : "scale-x-0 group-hover:scale-x-100 bg-[var(--bx-crimson-bright)]"
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-3 lg:flex">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className={`grid h-10 w-10 place-items-center rounded-full border transition-colors ${
                theme === "dark"
                  ? "border-white/15 text-[var(--bx-silver)] hover:border-white/40"
                  : "border-black/15 text-black/70 hover:border-black/40"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {theme === "dark" ? <FaMoon /> : <FaSun />}
                </motion.span>
              </AnimatePresence>
            </button>
            <BxButton
              as="a"
              href="signin"
              variant="ghost"
              className="px-5 py-2.5 text-sm"
            >
              Sign In
            </BxButton>
            <BxButton
              as="a"
              href="signup"
              variant="primary"
              className="px-5 py-2.5 text-sm"
            >
              Get Started
            </BxButton>
          </div>

          <button
            className={`lg:hidden ${theme === "dark" ? "text-white" : "text-black"}`}
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <FaTimes size={22} /> : <FaBars size={22} />}
          </button>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`overflow-hidden border-t lg:hidden ${theme === "dark" ? "border-white/10 bg-black/90" : "border-black/10 bg-white/90"}`}
            >
              <div className="flex flex-col gap-4 px-6 py-6">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={
                      theme === "dark"
                        ? "text-[var(--bx-silver)]"
                        : "text-black/80"
                    }
                  >
                    {link.label}
                  </a>
                ))}
                <div className="mt-2 flex items-center gap-3">
                  <button
                    onClick={toggleTheme}
                    className={`grid h-10 w-10 place-items-center rounded-full border ${theme === "dark" ? "border-white/15 text-white" : "border-black/15 text-black"}`}
                  >
                    {theme === "dark" ? <FaMoon /> : <FaSun />}
                  </button>
                  <BxButton
                    as="a"
                    href="signin"
                    variant="ghost"
                    className="flex-1 text-sm"
                  >
                    Sign In
                  </BxButton>
                  <BxButton
                    as="a"
                    href="signup"
                    variant="primary"
                    className="flex-1 text-sm"
                  >
                    Get Started
                  </BxButton>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

/* ============================================================================
   HERO — pseudo-3D sword via CSS transforms + Framer Motion (no Three.js)
   ========================================================================== */

function Hero() {
  const { theme } = useTheme();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const yText = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const ySword = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.2]);

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-12 sm:pt-24 lg:min-h-screen"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-5 sm:px-8 lg:grid-cols-2 lg:gap-10">
        {" "}
        {/* Left Side */}
        <motion.div
          style={{ y: yText, opacity }}
          className="order-2 lg:order-1 text-center lg:text-left"
        >
          <Reveal>
            <span
              className={`mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] ${
                theme === "dark"
                  ? "border-[var(--bx-crimson)]/40 text-[var(--bx-crimson-bright)]"
                  : "border-[var(--bx-blue)]/30 text-[var(--bx-gold)]"
              }`}
            >
              <GiFlame /> Train without limits
            </span>
          </Reveal>

          <Reveal custom={1}>
            <h1
              className={`bx-display text-3xl font-extrabold leading-tight text-center lg:text-left sm:text-5xl lg:text-6xl${
                theme === "dark" ? "text-white" : "text-black"
              }`}
            >
              Forge Your Body.
              <br />
              <span
                className={
                  theme === "dark"
                    ? "text-[var(--bx-crimson-bright)]"
                    : "text-[var(--bx-gold)]"
                }
              >
                Conquer Your Limits.
              </span>
            </h1>
          </Reveal>

          <Reveal custom={2}>
            <p
              className={`mt-6 max-w-lg text-base sm:text-lg ${
                theme === "dark"
                  ? "text-[var(--bx-silver)]/85"
                  : "text-black/60"
              }`}
            >
              BerserkX turns your workouts into an immersive journey — precise
              tracking, real analytics, macro logging, and an app that installs
              like it belongs on your phone.
            </p>
          </Reveal>

          <Reveal custom={3} className="mt-9 flex flex-wrap gap-4">
            <BxButton as="a" href="signup" variant="primary">
              Get Started
            </BxButton>

            <BxButton as="a" href="#features" variant="ghost">
              Explore Features
            </BxButton>
          </Reveal>
        </motion.div>
        {/* Right Side */}
      </div>
      <motion.div
        style={{ y: ySword }}
        className=" right-0 z-0 w-full lg:w-[60%] h-[700px] absolute "
      >
        <SoloHero />
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute bottom-8 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.3em] ${
          theme === "dark" ? "text-[var(--bx-silver)]/50" : "text-black/40"
        }`}
      >
        Scroll
      </motion.div>
    </section>
  );
}

/* ============================================================================
   FEATURES
   ========================================================================== */

const FEATURES = [
  {
    icon: FaDumbbell,
    title: "Workout Tracking",
    desc: "Log every set, rep, and rest period without breaking your rhythm.",
  },
  {
    icon: FaHammer,
    title: "Workout Builder",
    desc: "Assemble routines from scratch or remix templates built for your goals.",
  },
  {
    icon: FaBook,
    title: "Exercise Library",
    desc: "Hundreds of movements with form cues, so you always train with intent.",
  },
  {
    icon: FaChartLine,
    title: "Progress Analytics",
    desc: "Watch strength, volume, and consistency trend upward over time.",
  },
  {
    icon: FaFire,
    title: "Macro & Calorie Tracking",
    desc: "Fuel your training with a food log that stays out of your way.",
  },
  {
    icon: FaUserCircle,
    title: "User Profiles",
    desc: "Your history, records, and goals, kept in one focused place.",
  },
  {
    icon: GiBroadsword,
    title: "Dark Berserk Theme",
    desc: "A visual identity built for people who train like it's a calling.",
  },
  {
    icon: FaMobileAlt,
    title: "Installable PWA",
    desc: "Add it to your home screen and open it like any native app.",
  },
  {
    icon: FaUserShield,
    title: "Secure Authentication",
    desc: "Your data stays yours, protected behind modern auth standards.",
  },
  {
    icon: FaShareSquare,
    title: "Responsive Mobile Design",
    desc: "Every screen adapts, from a phone at the gym to a desktop at home.",
  },
  {
    icon: FaWifi,
    title: "Offline Support",
    desc: "Lose signal in the gym basement — your session keeps logging.",
  },
  {
    icon: FaBolt,
    title: "Fast Performance",
    desc: "Built lean, so nothing stands between you and your next set.",
  },
];

function FeatureCard({ feature, i }) {
  const { theme } = useTheme();
  const Icon = feature.icon;
  return (
    <motion.div
      variants={fadeUp}
      custom={i % 6}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      whileHover={{ y: -6 }}
      className={`group relative overflow-hidden rounded-2xl border p-6 transition-colors duration-300 ${
        theme === "dark"
          ? "border-white/10 bg-white/[0.03] hover:border-[var(--bx-crimson)]/50"
          : "border-[#d4af37]/20 bg-[#faf8f4]/80 backdrop-blur-xl hover:border-[#d4af37]/50 hover:shadow-xl"
      }`}
    >
      <div
        className={`mb-4 grid h-12 w-12 place-items-center rounded-xl text-xl transition-transform duration-300 group-hover:scale-110 ${
          theme === "dark"
            ? "bg-[var(--bx-crimson)]/15 text-[var(--bx-crimson-bright)]"
            : "bg-[#d4af37]/10  text-[var(--bx-gold)]"
        }`}
      >
        <Icon />
      </div>
      <h3
        className={`bx-display mb-2 text-lg font-semibold ${theme === "dark" ? "text-white" : "text-black/90"}`}
      >
        {feature.title}
      </h3>
      <p
        className={`text-sm leading-relaxed ${theme === "dark" ? "text-[var(--bx-silver)]/75" : "text-black/55"}`}
      >
        {feature.desc}
      </p>
      <div
        className={`absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100 ${
          theme === "dark" ? "bg-[var(--bx-crimson)]" : "bg-[var(--bx-blue)]"
        }`}
      />
    </motion.div>
  );
}

function Features() {
  const { theme } = useTheme();
  return (
    <section
      id="features"
      className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
    >
      <Reveal className="mx-auto max-w-2xl text-center">
        <span
          className={`text-xs font-semibold uppercase tracking-[0.25em] ${theme === "dark" ? "text-[var(--bx-crimson-bright)]" : "text-[var(--bx-gold)]"}`}
        >
          Everything you need
        </span>
        <h2
          className={`bx-display mt-3 text-3xl font-bold sm:text-4xl ${theme === "dark" ? "text-white" : "text-black/90"}`}
        >
          Built for the way you actually train
        </h2>
      </Reveal>
      <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <FeatureCard key={f.title} feature={f} i={i} />
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
   SHOWCASE — floating phone mockups (CSS-drawn screens, no external images)
   ========================================================================== */

const SCREENS = [
  { name: "Dashboard", accent: "from-[var(--bx-crimson)] to-transparent" },
  {
    name: "Workout Builder",
    accent: "from-[var(--bx-crimson-bright)] to-transparent",
  },
  { name: "Workout Logger", accent: "from-[var(--bx-silver)] to-transparent" },
  {
    name: "Progress Charts",
    accent: "from-[var(--bx-crimson)] to-transparent",
  },
  { name: "Macros", accent: "from-[var(--bx-crimson-bright)] to-transparent" },
  { name: "Profile", accent: "from-[var(--bx-silver)] to-transparent" },
];

function PhoneMockup({ screen, i }) {
  const { theme } = useTheme();
  return (
    <motion.div
      variants={scaleIn}
      custom={i}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      className="bx-float-slow flex flex-col items-center"
      style={{ animationDelay: `${i * 0.4}s` }}
    >
      <div
        className={`relative h-72 w-40 overflow-hidden rounded-[1.6rem] border-4 shadow-2xl sm:h-80 sm:w-44 ${
          theme === "dark"
            ? "border-[#2a2a2e] bg-[#0d0d0f]"
            : "border-[#dfe1e6] bg-white"
        }`}
      >
        <div
          className={`absolute left-1/2 top-1.5 h-1.5 w-10 -translate-x-1/2 rounded-full ${theme === "dark" ? "bg-black/60" : "bg-black/10"}`}
        />
        <div
          className={`h-full w-full bg-gradient-to-b ${screen.accent} ${theme === "dark" ? "opacity-20" : "opacity-10"}`}
        >
          <div className="flex h-full flex-col gap-2 p-4 pt-8">
            <div
              className={`h-2 w-16 rounded ${theme === "dark" ? "bg-white/20" : "bg-black/15"}`}
            />
            <div
              className={`mt-1 h-14 w-full rounded-lg ${theme === "dark" ? "bg-white/10" : "bg-black/5"}`}
            />
            <div
              className={`h-8 w-full rounded-lg ${theme === "dark" ? "bg-white/10" : "bg-black/5"}`}
            />
            <div
              className={`h-8 w-3/4 rounded-lg ${theme === "dark" ? "bg-white/10" : "bg-black/5"}`}
            />
            <div className="mt-auto flex gap-2">
              <div
                className={`h-6 w-6 rounded-full ${theme === "dark" ? "bg-[var(--bx-crimson)]/60" : "bg-[var(--bx-blue)]/50"}`}
              />
              <div
                className={`h-6 flex-1 rounded-full ${theme === "dark" ? "bg-white/10" : "bg-black/5"}`}
              />
            </div>
          </div>
        </div>
      </div>
      <p
        className={`mt-4 text-sm font-medium ${theme === "dark" ? "text-[var(--bx-silver)]" : "text-black/70"}`}
      >
        {screen.name}
      </p>
    </motion.div>
  );
}

function Showcase() {
  const { theme } = useTheme();
  return (
    <section
      id="showcase"
      className={`relative py-24 sm:py-32 ${theme === "dark" ? "bg-black/30" : "bg-white/40"}`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span
            className={`text-xs font-semibold uppercase tracking-[0.25em] ${theme === "dark" ? "text-[var(--bx-crimson-bright)]" : "text-[var(--bx-gold)]"}`}
          >
            Inside the app
          </span>
          <h2
            className={`bx-display mt-3 text-3xl font-bold sm:text-4xl ${theme === "dark" ? "text-white" : "text-black/90"}`}
          >
            Every screen, considered
          </h2>
        </Reveal>
        <div className="mt-16 grid grid-cols-2 justify-center gap-8 sm:grid-cols-3 lg:grid-cols-6">
          {SCREENS.map((s, i) => (
            <PhoneMockup key={s.name} screen={s} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   WHY BERSERKX — comparison
   ========================================================================== */

const COMPARISON = [
  { label: "Immersive UI", them: false, us: true },
  { label: "Beautiful Design", them: false, us: true },
  { label: "Fast Performance", them: true, us: true },
  { label: "Gamified Feel", them: false, us: true },
  { label: "Installable PWA", them: false, us: true },
  { label: "Workout Analytics", them: true, us: true },
];

function WhyBerserkX() {
  const { theme } = useTheme();
  return (
    <section
      id="progress"
      className="mx-auto max-w-5xl px-5 py-24 sm:px-8 sm:py-32"
    >
      <Reveal className="mx-auto max-w-2xl text-center">
        <span
          className={`text-xs font-semibold uppercase tracking-[0.25em] ${theme === "dark" ? "text-[var(--bx-crimson-bright)]" : "text-[var(--bx-gold)]"}`}
        >
          Why BerserkX
        </span>
        <h2
          className={`bx-display mt-3 text-3xl font-bold sm:text-4xl ${theme === "dark" ? "text-white" : "text-black/90"}`}
        >
          Not another spreadsheet with a login screen
        </h2>
      </Reveal>

      <Reveal
        custom={1}
        className={`mt-14 overflow-hidden rounded-2xl border ${theme === "dark" ? "border-white/10" : "border-black/10"}`}
      >
        <div
          className={`grid grid-cols-3 px-6 py-4 text-sm font-semibold uppercase tracking-wide ${
            theme === "dark"
              ? "bg-white/[0.04] text-[var(--bx-silver)]/70"
              : "bg-black/[0.03] text-black/50"
          }`}
        >
          <span></span>
          <span className="text-center">Traditional Apps</span>
          <span
            className={`text-center ${theme === "dark" ? "text-[var(--bx-crimson-bright)]" : "text-[var(--bx-gold)]"}`}
          >
            BerserkX
          </span>
        </div>
        {COMPARISON.map((row, i) => (
          <motion.div
            key={row.label}
            variants={fadeUp}
            custom={i}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            className={`grid grid-cols-3 items-center px-6 py-4 text-sm sm:text-base ${
              theme === "dark"
                ? "border-t border-white/5 text-[var(--bx-silver)]"
                : "border-t border-black/5 text-black/70"
            }`}
          >
            <span className="font-medium">{row.label}</span>
            <span className="text-center text-lg">{row.them ? "✓" : "—"}</span>
            <span
              className={`text-center text-lg font-bold ${theme === "dark" ? "text-[var(--bx-crimson-bright)]" : "text-[var(--bx-gold)]"}`}
            >
              {row.us ? "✓" : "—"}
            </span>
          </motion.div>
        ))}
      </Reveal>
    </section>
  );
}

/* ============================================================================
   ANIMATED STATS
   ========================================================================== */

const STATS = [
  { value: 10000, suffix: "+", label: "Workouts Logged" },
  { value: 50, suffix: "+", label: "Exercises" },
  { value: 99, suffix: "%", label: "Performance Score" },
  { value: 100, suffix: "%", label: "Responsive" },
];

function StatItem({ stat }) {
  const { theme } = useTheme();
  const [ref, inView] = useInView({ threshold: 0.4 });
  const count = useCountUp(stat.value, { inView });
  return (
    <div ref={ref} className="text-center">
      <div
        className={`bx-display text-4xl font-extrabold sm:text-5xl ${theme === "dark" ? "text-white" : "text-black/90"}`}
      >
        {count.toLocaleString()}
        <span
          className={
            theme === "dark"
              ? "text-[var(--bx-crimson-bright)]"
              : "text-[var(--bx-gold)]"
          }
        >
          {stat.suffix}
        </span>
      </div>
      <p
        className={`mt-2 text-sm uppercase tracking-wide ${theme === "dark" ? "text-[var(--bx-silver)]/60" : "text-black/50"}`}
      >
        {stat.label}
      </p>
    </div>
  );
}

function Stats() {
  const { theme } = useTheme();
  return (
    <section
      className={`py-20 ${theme === "dark" ? "bg-black/2" : "bg-white/30"}`}
    >
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-10 px-5 sm:grid-cols-4 sm:px-8">
        {STATS.map((s) => (
          <StatItem key={s.label} stat={s} />
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
   PWA SECTION
   ========================================================================== */

function PWASection() {
  const { theme } = useTheme();
  return (
    <section
      id="download"
      className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
        <Reveal>
          <span
            className={`text-xs font-semibold uppercase tracking-[0.25em] ${theme === "dark" ? "text-[var(--bx-crimson-bright)]" : "text-[var(--bx-gold)]"}`}
          >
            Install once, train anywhere
          </span>
          <h2
            className={`bx-display mt-3 text-3xl font-bold sm:text-4xl ${theme === "dark" ? "text-white" : "text-black/90"}`}
          >
            Put Berserk{" "}
            <span
              className="
     
      text-[var(--bx-crimson-bright)]
      drop-shadow-[0_0_12px_rgba(220,38,38,.9)]
    "
            >
              X
            </span>{" "}
            on your home screen
          </h2>
          <p
            className={`mt-5 max-w-md ${theme === "dark" ? "text-[var(--bx-silver)]/80" : "text-black/60"}`}
          >
            BerserkX installs directly from your browser and runs like a native
            app — no store, no update prompts you didn't ask for.
          </p>
          <ul
            className={`mt-8 space-y-4 ${theme === "dark" ? "text-[var(--bx-silver)]" : "text-black/70"}`}
          >
            {[
              "Works offline once installed",
              "Loads instantly, even on slow connections",
              "Push notifications ready when you need them",
              "One tap to add — no app store required",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span
                  className={`grid h-6 w-6 flex-shrink-0 place-items-center rounded-full text-xs ${theme === "dark" ? "bg-[var(--bx-crimson)]/20 text-[var(--bx-crimson-bright)]" : "bg-[var(--bx-blue)]/15 text-[var(--bx-gold)]"}`}
                >
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal custom={1} className="flex justify-center">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className={`relative h-80 w-48 rounded-[2rem] border-[6px] p-3 shadow-2xl ${theme === "dark" ? "border-[#2a2a2e] bg-[#0d0d0f]" : "border-[#dfe1e6] bg-white"}`}
          >
            <div
              className={`flex h-full flex-col items-center justify-center gap-4 rounded-xl ${theme === "dark" ? "bg-white/[0.03]" : "bg-black/[0.02]"}`}
            >
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={`grid h-16 w-16 place-items-center rounded-2xl text-2xl ${theme === "dark" ? "bg-[var(--bx-crimson)] text-white" : "bg-[var(--bx-blue)] text-white"}`}
              >
                <GiBroadsword />
              </motion.div>
              <FaPlusSquare
                className={
                  theme === "dark"
                    ? "text-[var(--bx-silver)]/60"
                    : "text-black/40"
                }
              />
              <p
                className={`text-xs ${theme === "dark" ? "text-[var(--bx-silver)]/60" : "text-black/40"}`}
              >
                Add to Home Screen
              </p>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================================
   TESTIMONIALS
   ========================================================================== */

/*const TESTIMONIALS = [
  {
    name: "Rhea Nakamura",
    role: "Powerlifter",
    quote:
      "BerserkX is the first tracker that actually makes me want to open it between sets.",
  },
  {
    name: "Owen Marsh",
    role: "Hybrid Athlete",
    quote:
      "The analytics finally show me what's working instead of just what I did.",
  },
  {
    name: "Priya Deshmukh",
    role: "Coach",
    quote:
      "I moved my whole roster onto this. The offline mode alone earned its keep.",
  },
];

/*function Testimonials() {
  const { theme } = useTheme();
  return (
    <section
      className={`py-24 sm:py-32 ${theme === "dark" ? "bg-black/30" : "bg-white/40"}`}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span
            className={`text-xs font-semibold uppercase tracking-[0.25em] ${theme === "dark" ? "text-[var(--bx-crimson-bright)]" : "text-[var(--bx-gold)]"}`}
          >
            From the community
          </span>
          <h2
            className={`bx-display mt-3 text-3xl font-bold sm:text-4xl ${theme === "dark" ? "text-white" : "text-black/90"}`}
          >
            Trusted by people who train hard
          </h2>
        </Reveal>
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              variants={fadeUp}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              whileHover={{ y: -5 }}
              className={`rounded-2xl border p-7 ${theme === "dark" ? "border-white/10 bg-white/[0.03]" : "border-black/10 bg-white shadow-sm"}`}
            >
              <p
                className={`text-sm leading-relaxed ${theme === "dark" ? "text-[var(--bx-silver)]" : "text-black/70"}`}
              >
                "{t.quote}"
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div
                  className={`grid h-10 w-10 place-items-center rounded-full text-sm font-bold ${theme === "dark" ? "bg-[var(--bx-crimson)]/20 text-[var(--bx-crimson-bright)]" : "bg-[var(--bx-blue)]/15 text-[var(--bx-gold)]"}`}
                >
                  {t.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p
                    className={`text-sm font-semibold ${theme === "dark" ? "text-white" : "text-black/90"}`}
                  >
                    {t.name}
                  </p>
                  <p
                    className={`text-xs ${theme === "dark" ? "text-[var(--bx-silver)]/60" : "text-black/50"}`}
                  >
                    {t.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
} */

/* ============================================================================
   FAQ — animated accordion
   ========================================================================== */

const FAQS = [
  {
    q: "Can I install BerserkX like a real app?",
    a: "Yes. BerserkX is a Progressive Web App — add it to your home screen from your browser and it opens full-screen, like any installed app.",
  },
  {
    q: "Does it work without an internet connection?",
    a: "Core tracking works offline. Your sessions sync automatically the next time you're connected.",
  },
  {
    q: "Who can see my workout data?",
    a: "Only you, by default. Your data is tied to your account and protected behind standard authentication.",
  },
  {
    q: "Is my data stored securely?",
    a: "Yes — data is encrypted in transit and access is gated behind secure authentication.",
  },
  {
    q: "Can I track more than just lifting?",
    a: "BerserkX covers strength, conditioning, and macro/calorie tracking, all in one profile.",
  },
];

function FAQItem({ item, index, openIndex, setOpenIndex }) {
  const { theme } = useTheme();
  const isOpen = openIndex === index;
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      className={`overflow-hidden rounded-xl border ${theme === "dark" ? "border-white/10" : "border-black/10"}`}
    >
      <button
        onClick={() => setOpenIndex(isOpen ? -1 : index)}
        className={`flex w-full items-center justify-between px-6 py-5 text-left text-sm font-semibold sm:text-base ${
          theme === "dark"
            ? "text-white hover:bg-white/[0.03]"
            : "text-black/90 hover:bg-black/[0.02]"
        }`}
        aria-expanded={isOpen}
      >
        {item.q}
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className={
            theme === "dark"
              ? "text-[var(--bx-crimson-bright)]"
              : "text-[var(--bx-gold)]"
          }
        >
          <FaChevronDown />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <p
              className={`px-6 pb-5 text-sm leading-relaxed ${theme === "dark" ? "text-[var(--bx-silver)]/80" : "text-black/60"}`}
            >
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FAQ() {
  const { theme } = useTheme();
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="mx-auto max-w-xl text-center">
        <span
          className={`text-xs font-semibold uppercase tracking-[0.25em] ${theme === "dark" ? "text-[var(--bx-crimson-bright)]" : "text-[var(--bx-gold)]"}`}
        >
          Questions
        </span>
        <h2
          className={`bx-display mt-3 text-3xl font-bold sm:text-4xl ${theme === "dark" ? "text-white" : "text-black/90"}`}
        >
          Everything you're wondering
        </h2>
      </Reveal>
      <div className="mt-12 space-y-4">
        {FAQS.map((item, i) => (
          <FAQItem
            key={item.q}
            item={item}
            index={i}
            openIndex={openIndex}
            setOpenIndex={setOpenIndex}
          />
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
   FINAL CTA
   ========================================================================== */

function FinalCTA() {
  const { theme } = useTheme();
  return (
    <section
      id="get-started"
      className="relative mx-auto max-w-5xl px-5 py-24 sm:px-8 sm:py-32"
    >
      <Reveal
        className={`relative overflow-hidden rounded-3xl border px-8 py-16 text-center sm:py-24 ${
          theme === "dark"
            ? "border-white/10 bg-gradient-to-br from-[var(--bx-charcoal)] to-black"
            : "border-black/10 bg-gradient-to-br from-white to-[var(--bx-fog)]"
        }`}
      >
        <div
          className={`bx-glow-pulse absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${
            theme === "dark"
              ? "text-[var(--bx-crimson)]"
              : "text-[var(--bx-gold)]"
          }`}
          style={{ background: "currentColor", opacity: 0.25 }}
        />
        <h2
          className={`bx-display relative text-3xl font-bold sm:text-5xl ${theme === "dark" ? "text-white" : "text-black/90"}`}
        >
          Ready to Begin Your Journey?
        </h2>
        <p
          className={`relative mx-auto mt-4 max-w-md ${theme === "dark" ? "text-[var(--bx-silver)]/80" : "text-black/60"}`}
        >
          Every legend starts with a first set. Start logging yours today.
        </p>
        <div className="relative mt-9 flex flex-wrap items-center justify-center gap-4">
          <BxButton as="a" href="signup" variant="primary">
            Get Started
          </BxButton>
          <BxButton as="a" href="signin" variant="ghost">
            Sign In
          </BxButton>
        </div>
      </Reveal>
    </section>
  );
}

/* ============================================================================
   FOOTER
   ========================================================================== */

function Footer() {
  const { theme } = useTheme();
  return (
    <footer
      className={`border-t px-5 py-12 sm:px-8 ${theme === "dark" ? "border-white/10" : "border-black/10"}`}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 sm:flex-row">
        <div className="bx-display flex items-center gap-2 text-lg font-bold">
          <span className="bx-display flex items-center gap-2 text-xl font-bold tracking-wide">
            <h1 className="bx-display flex items-center text-2xl font-bold tracking-[0.15em]">
              <span className={theme === "dark" ? "text-white" : "text-black"}>
                Berserk
              </span>

              <span
                className="
      ml-1
      text-[var(--bx-crimson-bright)]
      drop-shadow-[0_0_12px_rgba(220,38,38,.9)]
    "
              >
                X
              </span>
            </h1>
          </span>
        </div>

        <ul
          className={`flex flex-wrap items-center gap-6 text-sm ${
            theme === "dark" ? "text-[var(--bx-silver)]/70" : "text-black/55"
          }`}
        >
          {[
            { name: "Features", href: "#features" },
            { name: "Screenshots", href: "#showcase" },
            { name: "Progress", href: "#progress" },
            { name: "Download", href: "#download" },
            { name: "FAQ", href: "#faq" },
          ].map((item) => (
            <li key={item.name}>
              <a
                href={item.href}
                className="transition-colors duration-300 hover:text-[var(--bx-crimson-bright)]"
              >
                {item.name}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <a
            href="https://github.com/niggipool"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className={`
    grid h-10 w-10 place-items-center rounded-full
    border transition-all duration-300
    ${
      theme === "dark"
        ? "border-white/10 text-[var(--bx-silver)] hover:border-[var(--bx-crimson-bright)] hover:text-white hover:bg-[rgba(220,38,38,.12)]"
        : "border-black/10 text-black/60 hover:border-[var(--bx-crimson-bright)] hover:text-[var(--bx-crimson-bright)]"
    }
  `}
          >
            <FaGithub />
          </a>
          <a
            href="https://www.linkedin.com/in/yash-k-1a9489301/"
            aria-label="LinkedIn"
            className={
              theme === "dark"
                ? "text-[var(--bx-silver)]/70 hover:text-white"
                : "text-black/50 hover:text-black"
            }
          >
            <FaLinkedin size={18} />
          </a>
        </div>
      </div>
      <p
        className={`mt-8 text-center text-xs ${theme === "dark" ? "text-[var(--bx-silver)]/40" : "text-black/35"}`}
      >
        © {new Date().getFullYear()} BerserkX. All rights reserved.
      </p>
    </footer>
  );
}

/* ============================================================================
   ROOT COMPONENT
   ========================================================================== */

export default function Landing() {
  const [theme, setTheme] = useState("dark");
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const { scrollYProgress } = useScroll();

  const value = useMemo(() => ({ theme, toggleTheme }), [theme]);
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      anchors: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);
  return (
    <ThemeContext.Provider value={value}>
      <div
        className={`bx-root relative isolate min-h-screen w-full overflow-x-hidden ${
          theme === "dark"
            ? "bg-[#050505] text-[var(--bx-silver)]"
            : "bg-[#f6edd3] text-black/80"
        }`}
      >
        <AmbientBackground />
        <Navbar />
        <main>
          <Hero />
          <Features />
          <Showcase />
          <WhyBerserkX />
          <Stats />
          <PWASection />

          <FAQ />
          <FinalCTA />
        </main>
        <Footer />
      </div>
    </ThemeContext.Provider>
  );
}
