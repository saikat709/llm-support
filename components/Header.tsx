"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      id="header"
      className={cn(
        "fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 md:px-12 h-[68px] transition-all duration-300 border-b border-white/5 backdrop-blur-md",
        isScrolled ? "bg-[#070e0d]/95" : "bg-[#070e0d]/70"
      )}
    >
      <Link href="/" className="flex items-center gap-2.5 font-heading font-extrabold text-xl text-white no-underline tracking-tight group">
        <div className="w-9 h-9 bg-primary rounded-xl grid place-items-center group-hover:rotate-6 transition-transform">
          <svg viewBox="0 0 24 24" fill="none" stroke="#050e0c" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-5.5 h-5.5">
            <polyline points="16 18 22 12 16 6"></polyline>
            <polyline points="8 6 2 12 8 18"></polyline>
          </svg>
        </div>
        <span>BdAIO<span className="text-primary">.py</span></span>
      </Link>
      
      <nav className="hidden lg:flex items-center gap-8">
        <Link href="#" className="text-[#7aa49c] hover:text-primary text-sm font-medium transition-colors">Home</Link>
        <Link href="#how-it-works" className="text-[#7aa49c] hover:text-primary text-sm font-medium transition-colors">How It Works</Link>
        <Link href="#faq" className="text-[#7aa49c] hover:text-primary text-sm font-medium transition-colors">FAQ</Link>
        <Link href="https://bdaio.org/syllabus/" target="_blank" className="text-[#7aa49c] hover:text-primary text-sm font-medium transition-colors">Syllabus</Link>
        <Link href="https://bdaio.org/about/" target="_blank" className="text-[#7aa49c] hover:text-primary text-sm font-medium transition-colors">About BdAIO</Link>
      </nav>

      <Link 
        href="/chat" 
        className="bg-primary text-[#050e0c] px-6 py-2.5 rounded-full font-heading font-bold text-sm no-underline hover:shadow-[0_0_28px_rgba(0,229,192,0.4)] hover:-translate-y-0.5 transition-all duration-200"
      >
        Ask AI →
      </Link>
    </header>
  );
}
