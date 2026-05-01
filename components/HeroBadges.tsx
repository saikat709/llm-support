export default function HeroBadges() {
  return (
    <div className="hidden lg:flex flex-col gap-4 absolute right-[10vw] top-1/2 -translate-y-1/2 animate-fadeUp [animation-delay:500ms]">
      <div className="bg-[#0c1614] border border-white/10 rounded-2xl px-6 py-5 w-56 backdrop-blur-md hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,229,192,0.12)] hover:border-primary/30 transition-all duration-300 group">
        <div className="w-10 h-10 bg-primary/10 rounded-xl grid place-items-center mb-3 text-lg transition-colors group-hover:bg-primary/20">💬</div>
        <div className="text-[0.72rem] text-[#7aa49c] uppercase tracking-[0.06em] mb-1 font-medium">Ask About</div>
        <div className="font-heading text-base font-bold text-white">Rules & Format</div>
      </div>
      
      <div className="bg-[#0c1614] border border-white/10 rounded-2xl px-6 py-5 w-56 backdrop-blur-md hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,229,192,0.12)] hover:border-primary/30 transition-all duration-300 group">
        <div className="w-10 h-10 bg-primary/10 rounded-xl grid place-items-center mb-3 text-lg transition-colors group-hover:bg-primary/20">🧠</div>
        <div className="text-[0.72rem] text-[#7aa49c] uppercase tracking-[0.06em] mb-1 font-medium">Topics Covered</div>
        <div className="font-heading text-base font-bold text-white">ML · DL · Python</div>
      </div>
      
      <div className="bg-[#0c1614] border border-white/10 rounded-2xl px-6 py-5 w-56 backdrop-blur-md hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,229,192,0.12)] hover:border-primary/30 transition-all duration-300 group">
        <div className="w-10 h-10 bg-primary/10 rounded-xl grid place-items-center mb-3 text-lg transition-colors group-hover:bg-primary/20">⚡</div>
        <div className="text-[0.72rem] text-[#7aa49c] uppercase tracking-[0.06em] mb-1 font-medium">Response Time</div>
        <div className="font-heading text-base font-bold text-white">Instant Answers</div>
      </div>
    </div>
  );
}
