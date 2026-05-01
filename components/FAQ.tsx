import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQ() {
  const faqs = [
    {
      q: "What can I ask the AI assistant?",
      a: "You can ask anything related to the BdAIO program — syllabus topics (ML, DL, NLP, RL, AI Search), competition rules, round formats, Python coding help, Kaggle problem-solving tips, eligibility questions, and how to use this platform itself.",
    },
    {
      q: "Can I ask in Bangla?",
      a: "Yes! The assistant understands and responds in both Bangla and English. Feel free to ask in whichever language you're most comfortable with — or even mix both.",
    },
    {
      q: "Is this available during the competition rounds?",
      a: "This assistant is available 24/7 throughout the entire BdAIO 2026 program — before, during, and between rounds. Use it to clarify doubts, understand concepts, or review rules at any time.",
    },
    {
      q: "Will the AI solve competition problems for me?",
      a: "The assistant is here to help you learn and understand — not to do the competition for you. It can explain concepts, walk through approaches, and help you understand why something works, but the solving is yours to do.",
    },
    {
      q: "What is BdAIO?",
      a: "BdAIO (Bangladesh Artificial Intelligence Olympiad) is the national AI competition and official qualification pathway for Bangladeshi students to represent the country at international platforms like IOAI, IAIO, and APOAI.",
    },
    {
      q: "What topics does the BdAIO syllabus cover?",
      a: "The syllabus covers Machine Learning, Deep Learning, Natural Language Processing, Reinforcement Learning, and AI Search — all applied through Python on Kaggle-based challenges. Full details are at bdaio.org/syllabus.",
    },
    {
      q: "What are the competition rounds and dates?",
      a: "BdAIO 2026 has three main phases: the Online Qualifying Round (2–10 May), the National Round hosted at BUBT (16 May), and the Selection Camp for international grooming (18–20 May).",
    },
    {
      q: "Does the AI remember my previous questions?",
      a: "Within a single chat session, the AI maintains full context of your conversation so you can ask follow-up questions naturally. Starting a new chat session begins fresh without memory of previous sessions.",
    },
  ];

  // Split into two columns
  const firstCol = faqs.slice(0, 4);
  const secondCol = faqs.slice(4);

  return (
    <section id="faq" className="relative z-10 py-24 px-6 md:px-[10vw]">
      <div className="text-[0.72rem] font-semibold uppercase text-primary tracking-[0.12em] mb-3">FAQ</div>
      <div className="font-heading text-[clamp(1.8rem,3vw,2.8rem)] font-extrabold text-white mb-16 tracking-tight">Frequently Asked Questions</div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-12 items-start">
        <div className="flex flex-col gap-4">
          <Accordion type="single" collapsible className="w-full space-y-4 border-none">
            {firstCol.map((faq, i) => (
              <AccordionItem 
                key={i} 
                value={`item-${i}`}
                className="bg-[#0c1614] border border-white/10 rounded-2xl px-2 overflow-hidden transition-all duration-200 data-[state=open]:border-primary/40 data-[state=open]:shadow-[0_0_20px_rgba(0,229,192,0.05)]"
              >
                <AccordionTrigger className="text-[0.92rem] font-medium text-white hover:no-underline px-4 py-5 group">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[0.87rem] text-[#7aa49c] leading-relaxed px-4 pb-5">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        
        <div className="flex flex-col gap-4">
          <Accordion type="single" collapsible className="w-full space-y-4 border-none">
            {secondCol.map((faq, i) => (
              <AccordionItem 
                key={i + 4} 
                value={`item-${i + 4}`}
                className="bg-[#0c1614] border border-white/10 rounded-2xl px-2 overflow-hidden transition-all duration-200 data-[state=open]:border-primary/40 data-[state=open]:shadow-[0_0_20px_rgba(0,229,192,0.05)]"
              >
                <AccordionTrigger className="text-[0.92rem] font-medium text-white hover:no-underline px-4 py-5 group">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[0.87rem] text-[#7aa49c] leading-relaxed px-4 pb-5">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
