"use client";
import { useGetMyOrdersQuery } from "@/app/redux/features/order/orderApi";
import { useAppSelector } from "@/app/redux/hooks";
import { formatPrice, formatDate } from "@/lib/utils";
import { Package, ShoppingBag } from "lucide-react";
import { Skeleton } from "@/components/ui/primitives";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const statusColor: Record<string,string> = {
  PROCESSED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  HANDED_OVER: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  DELIVERED: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  CANCELLED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export default function CustomerDashboard() {
  const { user } = useAppSelector(s => s.auth);
  const { data, isLoading } = useGetMyOrdersQuery({});
  const orders = (data?.data as any[]) ?? [];

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">My Orders</h2>
          <p className="text-muted-foreground text-sm">Welcome back!</p>
        </div>
        <Link href="/products"><Button size="sm" className="gap-1.5"><ShoppingBag className="h-3.5 w-3.5" />Shop</Button></Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_,i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="font-semibold">No orders yet</p>
          <Link href="/products"><Button variant="outline" className="mt-3">Start Shopping</Button></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order: any) => (
            <div key={order.id} className="p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <p className="font-bold font-mono text-sm">{order.orderCode}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatDate(order.createdAt)} · {order.items?.length} items</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn("text-xs px-2.5 py-1 rounded-full font-medium", statusColor[order.status])}>{order.status.replace("_"," ")}</span>
                  <span className="font-bold text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
