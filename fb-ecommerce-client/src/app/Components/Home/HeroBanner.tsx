"use client";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Truck, Shield, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetSettingsQuery } from "@/app/redux/features/settings/settingsApi";

const perks = [
  { icon: Truck, label: "Fast Delivery" },
  { icon: Shield, label: "Secure Payment" },
  { icon: Headphones, label: "24/7 Support" },
];

export default function HeroBanner() {
  const { data: settings } = useGetSettingsQuery();

  return (
    <section className="relative overflow-hidden min-h-[88vh] flex items-center">
      {/* Background gradient blobs */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary font-medium">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-primary" /></span>
              New arrivals every week
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              {settings?.data?.heroTitle || "Shop Smarter,"}
              <br />
              <span className="gradient-text">Live Better</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
              {settings?.data?.heroSubtitle || "Discover thousands of quality products. Easy ordering, fast delivery, and secure payment — all in one place."}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/products">
                <Button size="lg" className="gap-2 rounded-full shadow-lg shadow-primary/25">
                  <ShoppingBag className="h-5 w-5" /> Shop Now
                </Button>
              </Link>
              <Link href="/track-order">
                <Button variant="outline" size="lg" className="gap-2 rounded-full">
                  Track Order <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Perks */}
            <div className="flex flex-wrap gap-4 pt-2">
              {perks.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="p-1.5 rounded-lg bg-primary/10"><Icon className="h-3.5 w-3.5 text-primary" /></div>
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Right — visual collage */}
          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              {[
                { bg: "from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30", emoji: "👗", label: "Fashion" },
                { bg: "from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30", emoji: "👟", label: "Footwear" },
                { bg: "from-green-100 to-teal-100 dark:from-green-900/30 dark:to-teal-900/30", emoji: "💍", label: "Accessories" },
                { bg: "from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30", emoji: "🛍️", label: "New Arrivals" },
              ].map((c, i) => (
                <div
                  key={c.label}
                  className={`bg-gradient-to-br ${c.bg} rounded-2xl p-8 flex flex-col items-center justify-center gap-2 hover:scale-105 transition-transform duration-300 cursor-pointer ${i === 0 ? "mt-8" : ""} ${i === 3 ? "-mt-8" : ""}`}
                >
                  <span className="text-5xl">{c.emoji}</span>
                  <span className="text-sm font-semibold text-foreground/80">{c.label}</span>
                </div>
              ))}
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-card border border-border rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3">
              <div className="flex -space-x-2">
                {["🧑", "👩", "👨"].map((e, i) => <span key={i} className="text-lg">{e}</span>)}
              </div>
              <div>
                <div className="text-xs font-bold">2,400+ happy customers</div>
                <div className="text-[11px] text-muted-foreground">⭐ 4.8 average rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
