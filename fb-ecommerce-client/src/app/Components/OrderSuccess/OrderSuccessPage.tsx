"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrderSuccessPage() {
  const params = useSearchParams();
  const code = params.get("code");
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
        </div>
      </div>
      <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
      <p className="text-muted-foreground mb-6">Thank you! Your order has been received and is being processed.</p>
      {code && (
        <div className="p-4 rounded-xl bg-card border border-border mb-6">
          <p className="text-sm text-muted-foreground">Your Order ID</p>
          <p className="text-2xl font-bold font-mono text-primary mt-1">{code}</p>
          <p className="text-xs text-muted-foreground mt-1">Save this to track your order</p>
        </div>
      )}
      <div className="p-4 rounded-xl bg-muted/50 text-sm text-left mb-6 space-y-1.5">
        <p className="font-medium">What happens next?</p>
        <p className="text-muted-foreground">1. We verify your payment transaction ID.</p>
        <p className="text-muted-foreground">2. Your order is prepared and handed to delivery.</p>
        <p className="text-muted-foreground">3. You receive your order at your doorstep!</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href={`/track-order`} className="flex-1">
          <Button variant="outline" className="w-full gap-2"><Package className="h-4 w-4" /> Track Order</Button>
        </Link>
        <Link href="/products" className="flex-1">
          <Button className="w-full gap-2">Continue Shopping <ArrowRight className="h-4 w-4" /></Button>
        </Link>
      </div>
    </div>
  );
}
