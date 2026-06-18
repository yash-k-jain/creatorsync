import React, { useEffect, useRef, useState } from "react";
import logo from "../assets/logo.png";

import { Link } from "react-router-dom";

/* ─── Scroll-reveal hook ─── */
function useReveal(threshold = 0.18) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
  threshold,
}) {
  const [ref, visible] = useReveal(threshold);
  return (
    <Tag
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

/* ─── Count-up hook ─── */
function useCountUp(target, visible, duration = 1600) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let startTime, raf;
    const step = (t) => {
      if (!startTime) startTime = t;
      const p = Math.min((t - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(ease * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [visible, target, duration]);
  return val;
}

/* ─── Animated canvas background for hero ─── */
function HeroCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const nodes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 2 + Math.random() * 2.5,
      alpha: 0.3 + Math.random() * 0.5,
    }));

    let t = 0;
    const draw = () => {
      t++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x,
            dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255,255,255,${0.12 * (1 - dist / 160)})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
        const n = nodes[i];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${n.alpha})`;
        ctx.fill();
      }

      // Pulsing globe ring
      const cx = canvas.width / 2,
        cy = canvas.height / 2;
      const pulse = Math.sin(t * 0.018) * 12;
      [220, 280 + pulse, 340].forEach((r, i) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${0.07 - i * 0.015})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/* ─── Floating UI cards in hero ─── */
function FloatingCard({ style, children, delay }) {
  return (
    <div
      className="absolute hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/12 border border-white/20 backdrop-blur-md text-white text-xs font-medium shadow-lg"
      style={{
        ...style,
        animation: `floatCard 4s ease-in-out infinite`,
        animationDelay: delay,
      }}
    >
      {children}
    </div>
  );
}

/* ─── NAV ─── */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const links = [
    "How it works",
    "Features",
    "For brands",
    "For creators",
    "Pricing",
  ];
  return (
    <nav
      className={`fixed top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#0F0A1E]/90 backdrop-blur-xl shadow-lg shadow-black/20"
          : "bg-[#0F0A1E]/90"
      } border-b border-white/5 w-full`}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="text-lg font-bold text-white tracking-tight flex justify-center items-center">
          <img className="h-6 w-6 mr-1" src={logo} alt="logo" />
          Creator<span className="text-rose-400">Sync</span>
        </div>
        <div className="hidden md:flex gap-7">
          {links.map((l) => (
            <a
              key={l}
              href="#"
              className="text-sm font-medium text-white/60 hover:text-white transition-colors duration-200"
            >
              {l}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <Link
            to={"/auth/login"}
            className="text-sm font-semibold text-white/70 hover:text-white transition-colors"
          >
            Log in
          </Link>
          <Link to={"/auth/register"}>
            <button className="px-5 py-2 rounded-full text-sm font-semibold bg-linear-to-r from-violet-500 to-rose-500 text-white shadow-md shadow-violet-500/30 hover:shadow-lg hover:shadow-rose-500/30 hover:-translate-y-0.5 transition-all duration-300 active:scale-95">
              Get started
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
}

/* ─── HERO ─── */
function Hero() {
  return (
    <section className="relative min-h-175 flex items-center justify-center text-center overflow-hidden">
      {/* Gradient bg */}
      <div className="absolute inset-0 bg-linear-to-br from-[#0F0A1E] via-[#1E0A3C] to-[#3D0A2E]" />
      {/* Animated network canvas */}
      <HeroCanvas />
      {/* Radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(139,92,246,0.25),transparent)]" />
      {/* Overlay */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-[#0F0A1E]/70" />

      {/* Floating cards */}
      <FloatingCard style={{ top: "22%", left: "8%" }} delay="0s">
        <span className="w-6 h-6 rounded-full bg-linear-to-br from-violet-400 to-fuchsia-400 flex items-center justify-center text-xs">
          👤
        </span>
        <span>@niharika — 2.4M</span>
      </FloatingCard>
      <FloatingCard style={{ top: "60%", left: "6%" }} delay="1.2s">
        <span>💬</span>
        <span>New campaign match!</span>
      </FloatingCard>
      <FloatingCard style={{ top: "18%", right: "7%" }} delay="0.6s">
        <span>📊</span>
        <span>+340% reach</span>
      </FloatingCard>
      <FloatingCard style={{ top: "62%", right: "6%" }} delay="1.8s">
        <span>✅</span>
        <span>Contract signed</span>
      </FloatingCard>
      <FloatingCard style={{ top: "38%", left: "4%" }} delay="2.4s">
        <span>🎯</span>
        <span>95% match score</span>
      </FloatingCard>

      {/* Hero content */}
      <div className="relative z-10 max-w-3xl px-6 py-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/90 text-xs font-semibold mb-8 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          AI-powered creator matching · Now in beta
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-[1.07] mb-6 tracking-tight">
          Where brands &amp; Creators{" "}
          <span className="bg-linear-to-r from-violet-400 via-fuchsia-400 to-rose-400 bg-clip-text text-transparent">
            Sync
          </span>{" "}
          instantly
        </h1>
        <p className="text-white/70 text-lg md:text-xl max-w-xl mx-auto mb-10 leading-relaxed">
          Tell us your campaign goals. Our AI finds the perfect creator match in
          under 60 seconds — not weeks of cold DMs.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button className="px-8 py-3.5 rounded-full font-semibold text-sm bg-linear-to-r from-violet-500 to-rose-500 text-white shadow-xl shadow-violet-500/40 hover:shadow-rose-500/40 hover:-translate-y-1 transition-all duration-300 active:scale-95">
            Start for free →
          </button>
        </div>
      </div>

      <style>{`
        @keyframes floatCard {
          0%, 100% { transform: translateY(0px); opacity: 0.85; }
          50% { transform: translateY(-8px); opacity: 1; }
        }
      `}</style>
    </section>
  );
}

/* ─── TRUSTED BY ─── */
function TrustedMarquee() {
  const brands = [
    { name: "NIKE", color: "text-violet-600" },
    { name: "NYKAA", color: "text-fuchsia-500" },
    { name: "boAt", color: "text-pink-500" },
    { name: "MAMAEARTH", color: "text-rose-500" },
    { name: "ZOMATO", color: "text-violet-500" },
    { name: "MYNTRA", color: "text-fuchsia-600" },
    { name: "SPOTIFY", color: "text-pink-600" },
    { name: "SUGAR", color: "text-rose-600" },
    { name: "MIVI", color: "text-violet-500" },
    { name: "BEWAKOOF", color: "text-fuchsia-500" },
  ];
  const loop = [...brands, ...brands];
  return (
    <section className="bg-white py-16">
      <Reveal className="text-center mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-400 mb-2">
          Trusted by
        </p>
        <h2 className="text-3xl md:text-4xl font-extrabold text-purple-950">
          India's leading brands
        </h2>
      </Reveal>
      <div className="relative w-full overflow-hidden py-4">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 z-10 bg-linear-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 z-10 bg-linear-to-l from-white to-transparent" />
        <div className="flex w-max animate-[marquee_28s_linear_infinite] gap-14 hover:[animation-play-state:paused]">
          {loop.map((b, i) => (
            <span
              key={i}
              className={`text-2xl md:text-3xl font-black tracking-tight ${b.color} opacity-70 hover:opacity-100 hover:scale-110 transition-all duration-300 select-none cursor-default`}
            >
              {b.name}
            </span>
          ))}
        </div>
        <style>{`@keyframes marquee { from{transform:translateX(0)} to{transform:translateX(-50%)} }`}</style>
      </div>
    </section>
  );
}

/* ─── PROCESS ─── */
function ProcessSection() {
  const steps = [
    {
      emoji: "✏️",
      num: "01",
      title: "Brief your campaign",
      desc: "Tell us your goals, budget, category, and the vibe you're going for. Takes two minutes.",
    },
    {
      emoji: "⚡",
      num: "02",
      title: "AI finds your match",
      desc: "Our model scores thousands of creators against your brief. Top matches ready in 60 seconds.",
    },
    {
      emoji: "🤝",
      num: "03",
      title: "Review & approve",
      desc: "See verified stats, audience breakdown, and sample content before you commit.",
    },
  ];
  return (
    <section className="bg-[#F7EBF5] py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center max-w-2xl mx-auto mb-20">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">
            How it works
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-purple-950 mt-3 mb-4 leading-tight">
            From brief to launch in four steps
          </h2>
          <p className="text-purple-500/80 text-base">
            No spreadsheets, no cold DMs — a guided path from idea to live
            campaign.
          </p>
        </Reveal>
        <div className="relative">
          {/* Connector line desktop */}
          <div className="hidden md:block absolute top-11 left-[12.5%] right-[12.5%] h-0.5 bg-linear-to-r from-violet-300 via-fuchsia-300 to-rose-400" />
          <div className="flex flex-col md:flex-row gap-8 md:gap-6">
            {steps.map((s, i) => (
              <Reveal key={i} delay={i * 130} className="flex-1 group">
                <div className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-white border border-purple-100 shadow-sm hover:shadow-lg hover:shadow-purple-200/50 hover:-translate-y-2 transition-all duration-300 cursor-default h-full">
                  <div className="absolute -top-0.5 left-4 text-[10px] font-black text-purple-300 tracking-widest">
                    {s.num}
                  </div>
                  <div className="w-17 h-17 mb-4 rounded-2xl bg-linear-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 transition-transform duration-300 relative z-10">
                    {s.emoji}
                  </div>
                  <h3 className="text-base font-bold text-purple-950 mb-2">
                    {s.title}
                  </h3>
                  <p className="text-sm text-purple-500/80 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── FEATURES ─── */
function FeatureCard({ gradient, title, desc, delay, visual }) {
  return (
    <Reveal delay={delay} className="h-full">
      <div className="group h-full bg-white rounded-3xl overflow-hidden border border-purple-100 shadow-sm hover:-translate-y-2 hover:shadow-xl hover:shadow-violet-200/60 hover:border-violet-200 transition-all duration-300 cursor-default flex flex-col">
        <div
          className={`relative h-44 flex items-center justify-center overflow-hidden ${gradient}`}
        >
          {visual}
        </div>
        <div className="p-6 flex-1 flex flex-col">
          <h3 className="text-base font-bold text-purple-950 mb-2">{title}</h3>
          <p className="text-sm text-purple-500/80 leading-relaxed flex-1">
            {desc}
          </p>
        </div>
      </div>
    </Reveal>
  );
}

function DiscoveryVisual() {
  const profiles = [
    {
      init: "NR",
      label: "@niharika",
      score: "97%",
      color: "from-violet-400 to-fuchsia-400",
    },
    {
      init: "AK",
      label: "@ankitkumar",
      score: "94%",
      color: "from-fuchsia-400 to-pink-400",
    },
    {
      init: "PR",
      label: "@priyanka",
      score: "91%",
      color: "from-pink-400 to-rose-400",
    },
  ];
  return (
    <div className="flex gap-3 px-4">
      {profiles.map((p, i) => (
        <div key={i} className="flex flex-col items-center gap-1.5 group/card">
          <div
            className={`w-12 h-12 rounded-full bg-linear-to-br ${p.color} flex items-center justify-center text-white text-sm font-bold shadow-md group-hover/card:scale-105 transition-transform`}
          >
            {p.init}
          </div>
          <span className="text-[10px] text-purple-700 font-semibold">
            {p.label}
          </span>
          <span className="text-[9px] bg-violet-100 text-violet-700 font-bold px-2 py-0.5 rounded-full">
            {p.score}
          </span>
        </div>
      ))}
    </div>
  );
}

function ReliabilityVisual() {
  return (
    <div className="relative flex flex-col items-center justify-center gap-3">
      <div className="relative">
        <div className="w-24 h-24 rounded-full border-10 border-fuchsia-200 flex items-center justify-center bg-white/60 backdrop-blur-sm">
          <span className="text-2xl font-extrabold text-fuchsia-600">92</span>
        </div>

        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold shadow-md">
          ✓
        </div>
      </div>

      <div className="flex gap-2">
        <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-violet-100 text-violet-700">
          Consistent
        </span>

        <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-pink-100 text-pink-700">
          Verified
        </span>
      </div>
    </div>
  );
}

function AIVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {[64, 48, 32].map((r, i) => (
        <div
          key={i}
          className="absolute rounded-full border-2 border-fuchsia-300/40"
          style={{ width: r * 2, height: r * 2 }}
        />
      ))}
      <div className="w-10 h-10 rounded-full bg-linear-to-br from-violet-500 to-rose-500 flex items-center justify-center text-white text-lg shadow-lg z-10">
        🤖
      </div>
      {[
        ["👤", "-60px", "-24px"],
        ["🎯", "60px", "-24px"],
        ["📊", "0px", "-70px"],
      ].map(([em, x, y], i) => (
        <div
          key={i}
          className="absolute w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-sm shadow border border-white/60"
          style={{ transform: `translate(${x}, ${y})` }}
        >
          {em}
        </div>
      ))}
    </div>
  );
}

function FeaturesSection() {
  return (
    <section className="bg-white py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">
            Why CreatorSync
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-purple-950 mt-3 mb-4">
            Everything built in
          </h2>
          <p className="text-purple-500/80 text-base font-bold">
            Three pillars that keep brands and creators moving without friction.
          </p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-7">
          <FeatureCard
            gradient="bg-gradient-to-br from-violet-100 to-violet-50 relative"
            title="Smart creator discovery"
            desc="Our AI reads campaign briefs and surfaces creators whose audience and tone genuinely fit — not just follower count."
            delay={0}
            visual={<DiscoveryVisual />}
          />
          <FeatureCard
            gradient="bg-gradient-to-br from-fuchsia-100 to-pink-50 relative"
            title="Creator Reliability Score"
            desc="Rate creators based on consistency, collaboration history, and profile quality. Instantly identify reliable partners before investing your marketing budget."
            delay={150}
            visual={<ReliabilityVisual />}
          />
          <FeatureCard
            gradient="bg-gradient-to-br from-rose-100 to-fuchsia-50 relative"
            title="AI-powered matching engine"
            desc="See real engagement and ROI data before you commit budget — not after the campaign ends."
            delay={300}
            visual={<AIVisual />}
          />
        </div>
      </div>
    </section>
  );
}

/* ─── STATS ─── */
function StatCard({ target, suffix, label, icon, visible, delay }) {
  const val = useCountUp(target, visible);
  return (
    <Reveal delay={delay} className="group cursor-default">
      <div className="relative text-center p-8 rounded-3xl bg-white/8 border border-white/12 backdrop-blur-sm hover:-translate-y-2 hover:bg-white/14 hover:border-white/25 transition-all duration-300 overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-violet-500/10 to-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="text-3xl mb-3">{icon}</div>
        <div className="text-5xl md:text-6xl font-extrabold text-white mb-2 tabular-nums group-hover:scale-105 transition-transform duration-300">
          {val}
          {suffix}
        </div>
        <div className="text-sm text-white/70 font-medium">{label}</div>
      </div>
    </Reveal>
  );
}

function StatsSection() {
  const [ref, visible] = useReveal();
  const stats = [
    { target: 500, suffix: "+", label: "Creators onboarded", icon: "👥" },
    { target: 100, suffix: "+", label: "Brand campaigns live", icon: "🚀" },
    { target: 95, suffix: "%", label: "Match accuracy", icon: "🎯" },
    { target: 60, suffix: "s", label: "Average match time", icon: "⚡" },
  ];
  return (
    <section
      ref={ref}
      className="relative py-24 px-6 overflow-hidden bg-linear-to-br from-[#1E0A3C] via-[#2D0A4E] to-[#0F0A1E]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_50%,rgba(139,92,246,0.18),transparent)]" />
      {/* Decorative particles */}
      {Array.from({ length: 16 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-white/20"
          style={{
            left: `${5 + i * 6}%`,
            top: `${10 + (i % 3) * 30}%`,
            animation: `pulse ${2 + (i % 3)}s ease-in-out infinite`,
            animationDelay: `${i * 0.3}s`,
          }}
        />
      ))}
      <div className="relative max-w-5xl mx-auto">
        <Reveal className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-rose-400">
            By the numbers
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mt-3">
            Match Smarter. Grow Faster.
          </h2>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {stats.map((s, i) => (
            <StatCard key={i} {...s} visible={visible} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── WHO SECTION ─── */
function WhoSection() {
  return (
    <section className="grid md:grid-cols-2 min-h-120">
      <Reveal className="relative bg-linear-to-br from-violet-100 via-purple-50 to-fuchsia-100 px-10 md:px-16 py-20 flex flex-col justify-center overflow-hidden">
        <div className="absolute top-8 right-8 text-6xl opacity-10 select-none pointer-events-none">
          🏢
        </div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 mb-4">
          For brands
        </span>
        <h3 className="text-2xl md:text-3xl font-extrabold text-purple-950 mb-6 leading-snug">
          Find creators who actually convert
        </h3>
        <ul className="space-y-3 mb-8">
          {[
            "AI-matched creators based on your real campaign brief",
            "Verified performance data before you commit spend",
            "Average 3× better ROI vs manual discovery",
          ].map((t, i) => (
            <li key={i} className="flex gap-3 text-sm text-purple-800/90">
              <span className="mt-0.5 w-4 h-4 rounded-full bg-violet-200 flex items-center justify-center text-violet-600 text-[10px] font-bold shrink-0">
                ✓
              </span>
              {t}
            </li>
          ))}
        </ul>
        <Link to={"/auth/register"}>
          <button className="self-start px-7 py-3 rounded-full font-bold text-sm bg-linear-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-300/50 hover:shadow-violet-400/60 hover:scale-105 hover:-translate-y-0.5 transition-all duration-300 active:scale-95">
            Start as a brand →
          </button>
        </Link>
      </Reveal>

      <Reveal
        delay={100}
        className="relative bg-linear-to-br from-rose-100 via-pink-50 to-fuchsia-100 px-10 md:px-16 py-20 flex flex-col justify-center overflow-hidden"
      >
        <div className="absolute top-8 right-8 text-6xl opacity-10 select-none pointer-events-none">
          🎥
        </div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500 mb-4">
          For creators
        </span>
        <h3 className="text-2xl md:text-3xl font-extrabold text-purple-950 mb-6 leading-snug">
          Get matched with brands that fit you
        </h3>
        <ul className="space-y-3 mb-8">
          {[
            "Campaign offers that match your niche and rate card",
            "Transparent briefs before you ever apply",
            "No more chasing invoices or cold DMs",
          ].map((t, i) => (
            <li key={i} className="flex gap-3 text-sm text-rose-800/90">
              <span className="mt-0.5 w-4 h-4 rounded-full bg-rose-200 flex items-center justify-center text-rose-600 text-[10px] font-bold shrink-0">
                ✓
              </span>
              {t}
            </li>
          ))}
        </ul>
        <Link to={"/auth/register"}>
          <button className="self-start px-7 py-3 rounded-full font-bold text-sm bg-linear-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-300/50 hover:shadow-rose-400/60 hover:scale-105 hover:-translate-y-0.5 transition-all duration-300 active:scale-95">
            Start as a creator →
          </button>
        </Link>
      </Reveal>
    </section>
  );
}

/* ─── TESTIMONIALS ─── */
function TestimonialsSection() {
  const cards = [
    {
      quote:
        "We found our ideal nano-influencer pool in under a day. Old way took us three weeks.",
      name: "Aisha M.",
      role: "Growth Lead, SUGAR Cosmetics",
      init: "AM",
      color: "from-violet-400 to-fuchsia-400",
    },
    {
      quote:
        "I used to spend hours searching. Now I get brand briefs that actually match my audience.",
      name: "Rohan K.",
      role: "Creator — 890K followers",
      init: "RK",
      color: "from-fuchsia-400 to-rose-400",
    },
    {
      quote:
        "The ROI tracking alone is worth it. I finally know which creators are actually driving sales.",
      name: "Priya S.",
      role: "Marketing Manager, Nykaa",
      init: "PS",
      color: "from-rose-400 to-pink-400",
    },
  ];
  return (
    <section className="bg-[#F7EBF5] py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">
            Testimonials
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-purple-950 mt-3">
            Loved by brands and creators
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-7">
          {cards.map((c, i) => (
            <Reveal key={i} delay={i * 120}>
              <div className="bg-white rounded-3xl p-8 border border-purple-100 shadow-sm hover:-translate-y-2 hover:shadow-lg hover:shadow-violet-200/50 transition-all duration-300 h-full flex flex-col">
                <div className="text-3xl text-violet-200 font-serif mb-4">
                  "
                </div>
                <p className="text-sm text-purple-800/80 leading-relaxed flex-1 mb-6">
                  {c.quote}
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full bg-linear-to-br ${c.color} flex items-center justify-center text-white text-xs font-bold shrink-0`}
                  >
                    {c.init}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-purple-950">
                      {c.name}
                    </div>
                    <div className="text-xs text-purple-500">{c.role}</div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA BANNER ─── */
function CTASection() {
  return (
    <section className="relative py-28 px-6 overflow-hidden bg-linear-to-br from-[#1E0A3C] to-[#3D0A2E]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_50%_50%,rgba(220,80,140,0.18),transparent)]" />
      <div className="relative max-w-2xl mx-auto text-center">
        <Reveal>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-5 leading-tight">
            Ready to sync your next campaign?
          </h2>
          <p className="text-white/65 text-lg mb-10">
            Join 500+ creators and 100+ brands already on the platform. Free to
            start.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to={"/auth/register"}>
              <button className="px-9 py-4 rounded-full font-bold text-sm bg-linear-to-r from-violet-500 to-rose-500 text-white shadow-xl shadow-violet-500/40 hover:shadow-rose-500/50 hover:-translate-y-1 transition-all duration-300 active:scale-95">
                Get started free →
              </button>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── FOOTER ─── */
function Footer() {
  return (
    <footer className="bg-[#0F0A1E] text-white pt-16 pb-8 px-8 border-t border-white/5">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="text-xl font-bold mb-3">
              Creator<span className="text-rose-400">Sync</span>
            </div>
            <p className="text-sm text-white/50 max-w-xs leading-relaxed">
              CreatorSync tells WHO will actually WORK — and proves it before
              you spend a rupee
            </p>
          </div>
          {[
            {
              h: "Product",
              items: ["How it works", "Features", "Pricing", "Changelog"],
            },
            {
              h: "For brands",
              items: ["Find creators", "Campaign tools", "Analytics"],
            },
            {
              h: "For creators",
              items: ["Browse campaigns", "Get verified", "Payouts"],
            },
          ].map((col) => (
            <div key={col.h}>
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-4">
                {col.h}
              </h4>
              {col.items.map((it) => (
                <a
                  key={it}
                  href="#"
                  className="block text-sm text-white/60 mb-3 hover:text-rose-400 transition-colors duration-200"
                >
                  {it}
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className="border-t border-white/8 pt-6 flex flex-wrap justify-between gap-3 text-xs text-white/35">
          <span>© 2026 CreatorSync AI. All rights reserved.</span>
          <span>hello@creatorsync.ai</span>
        </div>
      </div>
    </footer>
  );
}

/* ─── ROOT ─── */
export default function CreatorSyncAI() {
  return (
    <div className="font-sans antialiased">
      <Nav />
      <Hero />
      <TrustedMarquee />
      <ProcessSection />
      <FeaturesSection />
      <StatsSection />
      <WhoSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </div>
  );
}
