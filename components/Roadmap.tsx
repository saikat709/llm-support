export default function Roadmap() {
  const steps = [
    {
      node: "1",
      title: "Open the Chat",
      date: "One Click",
      desc: 'Hit "Get Started" to open your personal AI chat session — no login needed',
    },
    {
      node: "2",
      title: "Ask Anything",
      date: "Natural Language",
      desc: "Type your question in Bangla or English — syllabus, code help, rules, concepts",
    },
    {
      node: "3",
      title: "Get an Answer",
      date: "Instantly",
      desc: "The AI responds with clear explanations, code snippets, or references",
    },
    {
      node: "4",
      title: "Keep Exploring",
      date: "Follow-up",
      desc: "Ask follow-up questions — the assistant remembers the context of your conversation",
    },
    {
      node: "5",
      title: "Compete Better 🏆",
      date: "Your Edge",
      desc: "Use your gained clarity to solve problems faster and score higher in BdAIO",
    },
  ];
  
  return (
    <section id="how-it-works" className="relative z-10 py-24 px-6 md:px-[10vw] overflow-hidden bg-white/[0.01]">
      <div className="text-[0.72rem] font-semibold uppercase text-primary tracking-[0.12em] mb-3">Getting Started</div>
      <div className="font-heading text-[clamp(1.8rem,3vw,2.8rem)] font-extrabold text-white mb-16 tracking-tight">How the AI Assistant Works</div>
      
      <div className="flex flex-col md:flex-row gap-8 md:gap-0 relative">
        {/* Connection Line (Desktop only) */}
        <div className="absolute top-7 left-7 right-7 h-[1px] bg-gradient-to-r from-primary via-primary/50 to-primary/10 z-0 hidden md:block" />
        
        {steps.map((step, i) => (
          <div key={i} className="flex-1 flex flex-row md:flex-col items-center md:items-center text-left md:text-center relative z-10 group">
            <div className="w-14 h-14 shrink-0 bg-[#0c1614] border-2 border-primary rounded-full grid place-items-center font-heading font-extrabold text-lg text-primary mb-0 md:mb-6 mr-4 md:mr-0 transition-all duration-300 group-hover:bg-primary group-hover:text-[#050e0c] group-hover:shadow-[0_0_30px_rgba(0,229,192,0.5)]">
              {step.node}
            </div>
            <div className="flex flex-col md:items-center">
              <div className="font-heading text-[0.95rem] font-bold text-white mb-1">{step.title}</div>
              <div className="text-[0.78rem] text-primary mb-1 font-medium">{step.date}</div>
              <div className="text-[0.78rem] text-[#7aa49c] leading-relaxed max-w-[200px] md:max-w-[120px]">{step.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
