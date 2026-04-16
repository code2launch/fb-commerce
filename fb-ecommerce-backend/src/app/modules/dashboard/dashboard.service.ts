import { prisma } from "../../shared/prisma";

const getStats = async () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [
    totalOrders,
    ordersThisMonth,
    ordersLastMonth,
    totalRevenue,
    revenueThisMonth,
    revenueLastMonth,
    totalProducts,
    lowStockProducts,
    outOfStockCount,
    totalCustomers,
    recentOrders,
    ordersByStatus,
    topProducts,
  ] = await prisma.$transaction([
    // Total orders
    prisma.order.count({ where: { isDeleted: false } }),

    // Orders this month
    prisma.order.count({
      where: { isDeleted: false, createdAt: { gte: startOfMonth } },
    }),

    // Orders last month
    prisma.order.count({
      where: {
        isDeleted: false,
        createdAt: { gte: startOfLastMonth, lte: endOfLastMonth },
      },
    }),

    // Total revenue (delivered orders only)
    prisma.order.aggregate({
      where: { isDeleted: false, status: "DELIVERED" },
      _sum: { total: true },
    }),

    // Revenue this month
    prisma.order.aggregate({
      where: { isDeleted: false, status: "DELIVERED", createdAt: { gte: startOfMonth } },
      _sum: { total: true },
    }),

    // Revenue last month
    prisma.order.aggregate({
      where: {
        isDeleted: false,
        status: "DELIVERED",
        createdAt: { gte: startOfLastMonth, lte: endOfLastMonth },
      },
      _sum: { total: true },
    }),

    // Total active products
    prisma.product.count({ where: { isDeleted: false } }),

    // Low stock (1–5 units)
    prisma.product.findMany({
      where: { isDeleted: false, stock: { gt: 0, lte: 5 } },
      select: { id: true, name: true, slug: true, stock: true, images: true },
      orderBy: { stock: "asc" },
      take: 10,
    }),

    // Out of stock count
    prisma.product.count({ where: { isDeleted: false, isOutOfStock: true } }),

    // Total registered customers
    prisma.user.count({ where: { role: "CUSTOMER", isDeleted: false } }),

    // Recent orders
    prisma.order.findMany({
      where: { isDeleted: false },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        orderCode: true,
        customerName: true,
        phone: true,
        total: true,
        status: true,
        paymentMethod: true,
        createdAt: true,
      },
    }),

    // Orders grouped by status
    prisma.order.groupBy({
      by: ["status"],
      where: { isDeleted: false },
      _count: { status: true },
    }),

    // Top selling products (by order item quantity sum)
    prisma.orderItem.groupBy({
      by: ["productId", "productName"],
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  // Monthly order trend (last 6 months)
  const monthlyTrend = await getMonthlyTrend();

  return {
    summary: {
      totalOrders,
      ordersThisMonth,
      ordersGrowth: calcGrowth(ordersThisMonth, ordersLastMonth),
      totalRevenue: totalRevenue._sum.total ?? 0,
      revenueThisMonth: revenueThisMonth._sum.total ?? 0,
      revenueGrowth: calcGrowth(
        revenueThisMonth._sum.total ?? 0,
        revenueLastMonth._sum.total ?? 0
      ),
      totalProducts,
      outOfStockCount,
      totalCustomers,
    },
    ordersByStatus: ordersByStatus.map((s) => ({
      status: s.status,
      count: s._count.status,
    })),
    recentOrders,
    lowStockProducts,
    topProducts: topProducts.map((p) => ({
      productId: p.productId,
      productName: p.productName,
      totalQty: p._sum.quantity ?? 0,
      totalRevenue: p._sum.subtotal ?? 0,
    })),
    monthlyTrend,
  };
};

const getMonthlyTrend = async () => {
  const months: { month: string; orders: number; revenue: number }[] = [];

  for (let i = 5; i >= 0; i--) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

    const [orderCount, revenueData] = await prisma.$transaction([
      prisma.order.count({
        where: { isDeleted: false, createdAt: { gte: start, lte: end } },
      }),
      prisma.order.aggregate({
        where: { isDeleted: false, status: "DELIVERED", createdAt: { gte: start, lte: end } },
        _sum: { total: true },
      }),
    ]);

    months.push({
      month: start.toLocaleString("default", { month: "short", year: "2-digit" }),
      orders: orderCount,
      revenue: revenueData._sum.total ?? 0,
    });
  }

  return months;
};

const calcGrowth = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};

export const DashboardService = { getStats };
