"use client";
import { useEffect, useState } from "react";
import { ArrowUpToLine } from "lucide-react";
import Navbar from "@/components/Navbar";
import HeroBanner from "./HeroBanner";
import FeaturedProducts from "./FeaturedProducts";
import CategoryGrid from "./CategoryGrid";
import HowItWorks from "./HowItWorks";
import Testimonials from "./Testimonials";
import Footer from "@/components/Footer";

export default function Home() {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const fn = () => setShowTop(window.scrollY > 300);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div className="relative">
      <Navbar />
      <div className="pt-16">
        <HeroBanner />
        <CategoryGrid />
        <FeaturedProducts />
        <HowItWorks />
        <Testimonials />
        <Footer />
      </div>
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`fixed bottom-6 right-6 z-50 p-3 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-all duration-300 ${showTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}
        aria-label="Scroll to top"
      >
        <ArrowUpToLine className="h-5 w-5" />
      </button>
    </div>
  );
}
