"use client";
import { useState } from "react";
import { Search, Package, Truck, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useTrackOrderQuery } from "@/app/redux/features/order/orderApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/primitives";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const statusConfig: Record<string, { label: string; color: string; icon: any; step: number }> = {
  PROCESSED:   { label: "Order Placed",    color: "bg-blue-500",   icon: Clock,        step: 1 },
  HANDED_OVER: { label: "Handed to Courier", color: "bg-amber-500", icon: Truck,        step: 2 },
  DELIVERED:   { label: "Delivered",       color: "bg-green-500",  icon: CheckCircle2, step: 3 },
  CANCELLED:   { label: "Cancelled",       color: "bg-red-500",    icon: XCircle,      step: 0 },
};

export default function TrackOrderPage() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState<{ orderId?: string; phone?: string } | null>(null);

  const isPhone = /^01/.test(input);
  const { data, isLoading, isFetching, isError } = useTrackOrderQuery(
    query ?? { orderId: "" },
    { skip: !query }
  );

  const handleSearch = () => {
    if (!input.trim()) return;
    setQuery(isPhone ? { phone: input } : { orderId: input });
  };

  const orders = data?.data ?? [];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex p-4 rounded-2xl bg-primary/10 mb-4"><Package className="h-8 w-8 text-primary" /></div>
        <h1 className="text-3xl font-bold">Track Your Order</h1>
        <p className="text-muted-foreground mt-2">Enter your Order ID or phone number to track your order</p>
      </div>

      <div className="flex gap-2 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Order ID (e.g. ORD-2024-12345) or phone number" className="pl-9"
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()} />
        </div>
        <Button onClick={handleSearch} disabled={isLoading || isFetching} className="gap-2">
          {(isLoading||isFetching) ? "Searching..." : "Track"}
        </Button>
      </div>

      {isError && (
        <div className="text-center py-12">
          <XCircle className="h-12 w-12 mx-auto text-destructive mb-3" />
          <p className="font-semibold">No orders found</p>
          <p className="text-sm text-muted-foreground">Check your Order ID or phone number and try again.</p>
        </div>
      )}

      <div className="space-y-6">
        {orders.map(order => {
          const sc = statusConfig[order.status] ?? statusConfig.PROCESSED;
          const Icon = sc.icon;
          return (
            <div key={order.id} className="rounded-2xl bg-card border border-border overflow-hidden">
              {/* Order header */}
              <div className="p-5 border-b border-border flex flex-wrap gap-3 justify-between items-start">
                <div>
                  <p className="text-xs text-muted-foreground">Order ID</p>
                  <p className="font-bold font-mono">{order.orderCode}</p>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(order.createdAt)}</p>
                </div>
                <div className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-sm font-medium", sc.color)}>
                  <Icon className="h-3.5 w-3.5" /> {sc.label}
                </div>
              </div>

              {/* Progress steps */}
              {order.status !== "CANCELLED" && (
                <div className="px-5 py-4 border-b border-border">
                  <div className="flex items-center gap-1">
                    {[{l:"Placed",s:1},{l:"Dispatched",s:2},{l:"Delivered",s:3}].map((step, i) => (
                      <div key={step.l} className="flex items-center flex-1">
                        <div className={cn("flex flex-col items-center flex-1", i>0&&"ml-1")}>
                          <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors",
                            sc.step >= step.s ? "bg-primary border-primary text-primary-foreground" : "border-border text-muted-foreground")}>
                            {sc.step > step.s ? "✓" : step.s}
                          </div>
                          <span className="text-[10px] mt-1 text-muted-foreground whitespace-nowrap">{step.l}</span>
                        </div>
                        {i < 2 && <div className={cn("h-0.5 flex-1 mx-1 rounded", sc.step > step.s ? "bg-primary" : "bg-border")} />}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Items */}
              <div className="p-5 space-y-2">
                {order.items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.productName} ×{item.quantity}</span>
                    <span className="font-medium">{formatPrice(item.subtotal)}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-2 mt-2 space-y-1 text-sm">
                  <div className="flex justify-between text-muted-foreground"><span>Delivery</span><span>{formatPrice(order.deliveryCharge)}</span></div>
                  <div className="flex justify-between font-bold"><span>Total</span><span className="text-primary">{formatPrice(order.total)}</span></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
