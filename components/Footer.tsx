export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/5 py-10 px-6 md:px-[10vw] flex flex-col md:flex-row items-center justify-between text-[#7aa49c] text-[0.82rem] gap-6 md:gap-0">
      <div className="text-center md:text-left">
        © 2026 BdAIO AI Assistant · Built for 
        <a href="https://bdaio.org" target="_blank" className="text-primary hover:text-primary/80 transition-colors ml-1">BdAIO</a> participants
      </div>
      
      <div className="flex flex-wrap justify-center md:justify-end gap-3 md:gap-4 font-medium">
        <a href="https://bdaio.org/rules/" target="_blank" className="text-primary hover:text-primary/80 transition-colors">Rules</a>
        <span className="opacity-30">&middot;</span>
        <a href="https://bdaio.org/syllabus/" target="_blank" className="text-primary hover:text-primary/80 transition-colors">Syllabus</a>
        <span className="opacity-30">&middot;</span>
        <a href="https://bdaio.org/contact-us/" target="_blank" className="text-primary hover:text-primary/80 transition-colors">Contact</a>
        <span className="opacity-30">&middot;</span>
        <a href="/chat" className="text-primary hover:text-primary/80 transition-colors">Open Chat</a>
      </div>
    </footer>
  );
}
