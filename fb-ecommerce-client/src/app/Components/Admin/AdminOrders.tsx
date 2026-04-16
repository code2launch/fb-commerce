"use client";
import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { useGetAllOrdersQuery, useUpdateOrderStatusMutation } from "@/app/redux/features/order/orderApi";
import { Button } from "@/components/ui/button";
import { Input, Skeleton } from "@/components/ui/primitives";
import { formatPrice, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const STATUSES = ["PROCESSED","HANDED_OVER","DELIVERED","CANCELLED"];
const statusColor: Record<string,string> = {
  PROCESSED:"bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  HANDED_OVER:"bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  DELIVERED:"bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  CANCELLED:"bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

export default function AdminOrders() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string|null>(null);
  const { data, isLoading } = useGetAllOrdersQuery({ search: search||undefined, status: status||undefined, page, limit: 15 });
  const [updateStatus] = useUpdateOrderStatusMutation();

  const orders = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  const handleStatusChange = async (id: string, newStatus: string) => {
    try { await updateStatus({ id, status: newStatus }).unwrap(); toast.success("Status updated!"); }
    catch { toast.error("Failed to update."); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Orders <span className="text-muted-foreground font-normal text-sm">({total})</span></h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name, phone, order ID..." className="pl-9" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace("_"," ")}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[...Array(6)].map((_,i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No orders found.</div>
      ) : (
        <div className="space-y-2">
          {orders.map(order => (
            <div key={order.id} className="rounded-xl bg-card border border-border overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => setExpandedId(expandedId===order.id ? null : order.id)}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold">{order.orderCode}</span>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", statusColor[order.status])}>{order.status.replace("_"," ")}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{order.customerName} · {order.phone} · {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3 ml-auto">
                  <span className="font-bold text-primary">{formatPrice(order.total)}</span>
                  <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", expandedId===order.id && "rotate-180")} />
                </div>
              </div>

              {expandedId === order.id && (
                <div className="border-t border-border p-4 bg-muted/20 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3 text-sm">
                    <div><span className="text-muted-foreground">Address: </span>{order.address}, {order.city}</div>
                    <div><span className="text-muted-foreground">Payment: </span>{order.paymentMethod} {order.transactionId ? `· ${order.transactionId}` : "(COD)"}</div>
                    {order.whatsapp && <div><span className="text-muted-foreground">WhatsApp: </span>{order.whatsapp}</div>}
                    {order.note && <div><span className="text-muted-foreground">Note: </span>{order.note}</div>}
                  </div>
                  <div className="space-y-1">
                    {order.items.map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.productName} ×{item.quantity}</span>
                        <span>{formatPrice(item.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Update Status:</p>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map(s => (
                        <Button key={s} size="sm" variant={order.status===s?"default":"outline"} className="text-xs h-7"
                          onClick={() => handleStatusChange(order.id, s)}>
                          {s.replace("_"," ")}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
