export default function HeroStats() {
  return (
    <div className="flex flex-wrap gap-10 mt-16 animate-fadeUp [animation-delay:400ms]">
      <div className="flex flex-col gap-1">
        <span className="font-heading text-[1.8rem] font-extrabold text-primary leading-none tracking-tight">24/7</span>
        <span className="text-[0.78rem] text-[#7aa49c] uppercase tracking-widest font-medium">Always Available</span>
      </div>
      <div className="hidden sm:block w-px bg-primary/10 self-stretch" />
      <div className="flex flex-col gap-1">
        <span className="font-heading text-[1.8rem] font-extrabold text-primary leading-none tracking-tight">AI</span>
        <span className="text-[0.78rem] text-[#7aa49c] uppercase tracking-widest font-medium">Powered Assistant</span>
      </div>
      <div className="hidden sm:block w-px bg-primary/10 self-stretch" />
      <div className="flex flex-col gap-1">
        <span className="font-heading text-[1.8rem] font-extrabold text-primary leading-none tracking-tight">Free</span>
        <span className="text-[0.78rem] text-[#7aa49c] uppercase tracking-widest font-medium">For All Participants</span>
      </div>
    </div>
  );
}
