import HeroStats from "./HeroStats";
import HeroBadges from "./HeroBadges";

export default function Hero() {
  return (
    <section id="hero" className="relative z-10 min-h-screen flex flex-col justify-center px-6 md:px-[10vw] pt-32 pb-20 overflow-hidden">
      <div className="max-w-4xl relative z-10">
        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/25 rounded-full px-4 py-1.5 text-[0.78rem] font-bold text-primary uppercase tracking-widest mb-7 animate-fadeUp font-heading">
          <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
          _official_ai_support_v1.0
        </div>

        <h1 className="font-heading text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[1.05] tracking-tight text-white mb-6 animate-fadeUp [animation-delay:100ms]">
          Ask AI. Get<br />
          <span className="text-primary">Instant Help</span>
        </h1>

        <p className="text-base md:text-[1.15rem] text-[#7aa49c] leading-relaxed max-w-[540px] mb-11 font-light animate-fadeUp [animation-delay:200ms]">
          Your dedicated AI assistant for BdAIO 2026 — ask anything about the syllabus, rules, competition format, Python concepts, ML topics, or how to use this platform. Available 24/7 during the entire program.
        </p>

        <div className="flex flex-wrap items-center gap-4 animate-fadeUp [animation-delay:300ms]">
          <a href="/chat" className="bg-primary text-[#050e0c] px-9 py-4 rounded-full font-heading font-bold text-base inline-flex items-center gap-2 no-underline hover:shadow-[0_0_40px_rgba(0,229,192,0.45)] hover:-translate-y-1 transition-all duration-200">
            Get Started
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </a>
          <a href="#how-it-works" className="border border-white/10 text-white px-7 py-4 rounded-full font-heading font-semibold text-base no-underline hover:border-primary hover:text-primary transition-all duration-200">How It Works</a>
        </div>

        <HeroStats />
      </div>

      <HeroBadges />
    </section>
  );
}
