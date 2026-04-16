"use client";
import { useGetDashboardStatsQuery } from "@/app/redux/features/dashboard/dashboardApi";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { TrendingUp, TrendingDown, ShoppingCart, Package, Users, DollarSign, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/primitives";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string,string> = { PROCESSED:"#3b82f6", HANDED_OVER:"#f59e0b", DELIVERED:"#22c55e", CANCELLED:"#ef4444" };

function StatCard({ label, value, sub, growth, icon: Icon, color }: any) {
  const up = growth >= 0;
  return (
    <div className="rounded-xl bg-card border border-border p-5">
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <div className={`p-2 rounded-lg ${color}`}><Icon className="h-4 w-4" /></div>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      {growth !== undefined && (
        <div className={cn("flex items-center gap-1 mt-1 text-xs font-medium", up ? "text-green-600" : "text-red-500")}>
          {up ? <TrendingUp className="h-3 w-3"/> : <TrendingDown className="h-3 w-3"/>}
          {Math.abs(growth)}% vs last month
        </div>
      )}
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const { data, isLoading } = useGetDashboardStatsQuery();
  const stats = data?.data;

  if (isLoading) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(8)].map((_,i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>;
  if (!stats) return <p>Failed to load stats.</p>;

  const { summary, ordersByStatus, recentOrders, lowStockProducts, topProducts, monthlyTrend } = stats;

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={formatPrice(summary.totalRevenue)} sub={`${formatPrice(summary.revenueThisMonth)} this month`} growth={summary.revenueGrowth} icon={DollarSign} color="bg-primary/10 text-primary" />
        <StatCard label="Total Orders" value={summary.totalOrders} sub={`${summary.ordersThisMonth} this month`} growth={summary.ordersGrowth} icon={ShoppingCart} color="bg-blue-100 dark:bg-blue-900/30 text-blue-600" />
        <StatCard label="Products" value={summary.totalProducts} sub={`${summary.outOfStockCount} out of stock`} icon={Package} color="bg-amber-100 dark:bg-amber-900/30 text-amber-600" />
        <StatCard label="Customers" value={summary.totalCustomers} icon={Users} color="bg-green-100 dark:bg-green-900/30 text-green-600" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Monthly trend */}
        <div className="lg:col-span-2 rounded-xl bg-card border border-border p-5">
          <h3 className="font-semibold mb-4">Monthly Orders</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyTrend}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="var(--color-primary)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by status */}
        <div className="rounded-xl bg-card border border-border p-5">
          <h3 className="font-semibold mb-4">Order Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={ordersByStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={70} label={({name,percent}) => `${(percent*100).toFixed(0)}%`} labelLine={false}>
                {ordersByStatus.map((s) => <Cell key={s.status} fill={STATUS_COLORS[s.status] ?? "#94a3b8"} />)}
              </Pie>
              <Legend formatter={(v) => v.replace("_"," ")} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="rounded-xl bg-card border border-border p-5">
          <h3 className="font-semibold mb-4">Recent Orders</h3>
          <div className="space-y-2">
            {(recentOrders as any[]).map((o: any) => (
              <div key={o.id} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                <div>
                  <p className="font-mono text-xs font-medium">{o.orderCode}</p>
                  <p className="text-xs text-muted-foreground">{o.customerName}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary text-xs">{formatPrice(o.total)}</p>
                  <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium", STATUS_COLORS[o.status] ? `bg-[${STATUS_COLORS[o.status]}]/10` : "bg-muted")} style={{ color: STATUS_COLORS[o.status] }}>{o.status.replace("_"," ")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low stock */}
        <div className="rounded-xl bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h3 className="font-semibold">Low Stock Alert</h3>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">All products well-stocked!</p>
          ) : (
            <div className="space-y-2">
              {lowStockProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                  <p className="font-medium line-clamp-1">{p.name}</p>
                  <span className="text-xs font-bold text-amber-600 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">{p.stock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
