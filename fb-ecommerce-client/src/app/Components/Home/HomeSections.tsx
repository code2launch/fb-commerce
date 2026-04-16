"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useGetCategoriesQuery } from "@/app/redux/features/category/categoryApi";
import { useGetFeaturedProductsQuery } from "@/app/redux/features/product/productApi";
import ProductCard from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";

// ── Section title helper ─────────────────────────────────────────
export function SectionTitle({ title, subtitle, cta, ctaHref }: { title: string; subtitle?: string; cta?: string; ctaHref?: string }) {
  return (
    <div className="flex items-end justify-between mb-8">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>}
      </div>
      {cta && ctaHref && (
        <Link href={ctaHref}>
          <Button variant="ghost" size="sm" className="gap-1 hidden sm:flex">{cta} <ArrowRight className="h-3.5 w-3.5" /></Button>
        </Link>
      )}
    </div>
  );
}

// ── Category Grid ────────────────────────────────────────────────
export function CategoryGrid() {
  const { data, isLoading } = useGetCategoriesQuery();
  const categories = data?.data?.slice(0, 6) ?? [];

  return (
    <section className="max-w-7xl mx-auto px-4 py-16">
      <SectionTitle title="Shop by Category" subtitle="Find exactly what you're looking for" cta="All categories" ctaHref="/products" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {isLoading
          ? [...Array(6)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          : categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?categoryId=${cat.id}`}
              className="group flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 text-center"
            >
              {cat.image
                ? <div className="relative w-12 h-12 rounded-full overflow-hidden"><Image src={cat.image} alt={cat.name} fill className="object-cover" /></div>
                : <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">🛒</div>
              }
              <span className="text-xs font-medium line-clamp-2 group-hover:text-primary transition-colors">{cat.name}</span>
              <span className="text-[11px] text-muted-foreground">{cat._count?.products ?? 0} items</span>
            </Link>
          ))}
      </div>
    </section>
  );
}

// ── Featured Products ────────────────────────────────────────────
export function FeaturedProducts() {
  const { data, isLoading } = useGetFeaturedProductsQuery();
  const products = data?.data ?? [];

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <SectionTitle title="Featured Products" subtitle="Hand-picked just for you" cta="View all" ctaHref="/products" />
      {isLoading
        ? <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}</div>
        : products.length === 0
          ? <p className="text-center text-muted-foreground py-12">No featured products yet.</p>
          : <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      }
    </section>
  );
}

// ── How It Works ─────────────────────────────────────────────────
export function HowItWorks() {
  const steps = [
    { step: "01", icon: "🔍", title: "Browse & Discover", desc: "Explore our wide range of products across all categories." },
    { step: "02", icon: "🛒", title: "Add to Cart", desc: "Select items and add them to your cart with one click." },
    { step: "03", icon: "💳", title: "Easy Checkout", desc: "Pay via bKash, Nagad, or bank transfer — fast and secure." },
    { step: "04", icon: "📦", title: "Fast Delivery", desc: "Receive your order right at your doorstep." },
  ];

  return (
    <section className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight">How It Works</h2>
          <p className="text-muted-foreground mt-2">Order in 4 simple steps</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <div key={s.step} className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all">
              {i < steps.length - 1 && <div className="hidden lg:block absolute top-10 left-full w-full h-px bg-gradient-to-r from-border to-transparent z-10" />}
              <div className="text-4xl mb-3">{s.icon}</div>
              <div className="text-xs font-bold text-primary mb-1">STEP {s.step}</div>
              <h3 className="font-semibold mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Testimonials ─────────────────────────────────────────────────
export function Testimonials() {
  const reviews = [
    { name: "Farhan Rahman", location: "Dhaka", text: "Super fast delivery and the product quality was exactly as described. Will definitely order again!", rating: 5, avatar: "👨" },
    { name: "Nadia Islam", location: "Chittagong", text: "Great prices and easy bKash payment. The whole experience was smooth from start to finish.", rating: 5, avatar: "👩" },
    { name: "Rafiq Ahmed", location: "Sylhet", text: "Customer service was very helpful when I had a question about my order. Highly recommended!", rating: 4, avatar: "🧑" },
    { name: "Ritu Begum", location: "Rajshahi", text: "Love the variety of products. Found everything I needed in one place. Packaging was also great.", rating: 5, avatar: "👩‍💼" },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold tracking-tight">What Our Customers Say</h2>
        <p className="text-muted-foreground mt-2">Real reviews from real customers</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {reviews.map((r) => (
          <div key={r.name} className="p-5 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-sm transition-all">
            <div className="flex gap-0.5 mb-3">
              {[...Array(5)].map((_, i) => (
                <span key={i} className={i < r.rating ? "text-amber-400" : "text-muted"}>★</span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">&ldquo;{r.text}&rdquo;</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{r.avatar}</span>
              <div>
                <div className="text-sm font-semibold">{r.name}</div>
                <div className="text-xs text-muted-foreground">{r.location}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default CategoryGrid;
