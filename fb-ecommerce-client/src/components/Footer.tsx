import Link from "next/link";
import { Facebook, Instagram, MessageCircle, MapPin, Phone, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-black text-sm">S</span>
            </div>
            <span className="font-bold text-lg">ShopBD</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Bangladesh's trusted e-commerce platform. Quality products, fast delivery, easy payment.
          </p>
          <div className="flex gap-3 mt-4">
            <a href="#" className="p-2 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"><Facebook className="h-4 w-4" /></a>
            <a href="#" className="p-2 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"><Instagram className="h-4 w-4" /></a>
            <a href="#" className="p-2 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"><MessageCircle className="h-4 w-4" /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-semibold mb-4 text-sm">Quick Links</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[["Shop", "/products"], ["Track Order", "/track-order"], ["Cart", "/cart"], ["Login", "/login"]].map(([t, h]) => (
              <li key={h}><Link href={h} className="hover:text-primary transition-colors">{t}</Link></li>
            ))}
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 className="font-semibold mb-4 text-sm">Policies</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[["Return Policy", "#"], ["Privacy Policy", "#"], ["Terms of Service", "#"], ["Shipping Info", "#"]].map(([t, h]) => (
              <li key={t}><a href={h} className="hover:text-primary transition-colors">{t}</a></li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold mb-4 text-sm">Contact</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary" /> Dhaka, Bangladesh</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-primary" /> +880 1700-000000</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-primary" /> support@shopbd.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 px-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ShopBD. All rights reserved.
      </div>
    </footer>
  );
}
