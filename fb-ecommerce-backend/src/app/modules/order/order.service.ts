import httpStatus from "http-status";
import { Prisma } from "@prisma/client";
import { prisma } from "../../shared/prisma";
import ApiError from "../../errors/ApiError";
import { paginationHelper, IOptions } from "../../helper/paginationHelper";
import { generateOrderCode } from "../../helper/slugHelper";

type OrderItem = { productId: string; quantity: number };

type PlaceOrderInput = {
  customerName: string;
  phone: string;
  whatsapp?: string;
  address: string;
  city: string;
  isInsideCity: boolean;
  paymentMethod: "BKASH" | "NAGAD" | "BANK" | "COD";
  transactionId?: string;
  note?: string;
  items: OrderItem[];
  userId?: string;
};

const placeOrder = async (payload: PlaceOrderInput) => {
  // Validate all products exist and are in stock
  const productIds = payload.items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isDeleted: false },
  });

  if (products.length !== productIds.length) {
    throw new ApiError(httpStatus.BAD_REQUEST, "One or more products not found.");
  }

  const outOfStock = products.filter((p) => p.isOutOfStock || p.stock === 0);
  if (outOfStock.length > 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Out of stock: ${outOfStock.map((p) => p.name).join(", ")}`
    );
  }

  // Fetch delivery charge from settings
  const settings = await prisma.siteSettings.findFirst();
  const deliveryCharge = payload.isInsideCity
    ? (settings?.deliveryInside ?? 60)
    : (settings?.deliveryOutside ?? 120);

  // Build order items and calculate subtotal
  const itemsData = payload.items.map((item) => {
    const product = products.find((p) => p.id === item.productId)!;
    const price = product.discountPrice ?? product.price;
    return {
      productId: item.productId,
      productName: product.name,
      price,
      quantity: item.quantity,
      subtotal: price * item.quantity,
    };
  });

  const subtotal = itemsData.reduce((acc, i) => acc + i.subtotal, 0);
  const total = subtotal + deliveryCharge;

  // Generate unique order code with collision retry
  let orderCode = generateOrderCode();
  let attempts = 0;
  while (await prisma.order.findUnique({ where: { orderCode } })) {
    orderCode = generateOrderCode();
    if (++attempts > 5) throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Could not generate order code.");
  }

  // Create order + items + decrement stock in a transaction
  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        orderCode,
        userId: payload.userId,
        customerName: payload.customerName,
        phone: payload.phone,
        whatsapp: payload.whatsapp,
        address: payload.address,
        city: payload.city,
        isInsideCity: payload.isInsideCity,
        deliveryCharge,
        subtotal,
        total,
        paymentMethod: payload.paymentMethod,
        transactionId: payload.transactionId,
        note: payload.note,
        items: { create: itemsData },
      },
      include: { items: true },
    });

    // Decrement stock for each product
    for (const item of payload.items) {
      const product = products.find((p) => p.id === item.productId)!;
      const newStock = product.stock - item.quantity;
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: newStock, isOutOfStock: newStock <= 0 },
      });
    }

    return newOrder;
  });

  // Attach payment instructions
  const paymentInstructions = {
    method: order.paymentMethod,
    bkash: settings?.bkashNumber,
    nagad: settings?.nagadNumber,
    bank: settings?.bankDetails,
  };

  return { order, paymentInstructions };
};

const trackOrder = async (query: { orderId?: string; phone?: string }) => {
  const where: Prisma.OrderWhereInput = { isDeleted: false };

  if (query.orderId) where.orderCode = query.orderId;
  else if (query.phone) where.phone = query.phone;

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        select: {
          id: true,
          productName: true,
          price: true,
          quantity: true,
          subtotal: true,
          product: { select: { slug: true, images: true } },
        },
      },
    },
  });

  if (!orders.length) throw new ApiError(httpStatus.NOT_FOUND, "No orders found.");
  return orders;
};

const getMyOrders = async (userId: string, options: IOptions) => {
  const { skip, limit, page } = paginationHelper.calculatePagination(options);
  const where = { userId, isDeleted: false };

  const [data, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { items: { select: { productName: true, quantity: true, subtotal: true, product: { select: { images: true } } } } },
    }),
    prisma.order.count({ where }),
  ]);

  return { data, meta: { page, limit, total } };
};

// Admin services
const getAllOrders = async (
  filters: { status?: string; search?: string },
  options: IOptions
) => {
  const { skip, limit, page, sortBy, sortOrder } = paginationHelper.calculatePagination(options);
  const where: Prisma.OrderWhereInput = { isDeleted: false };

  if (filters.status) where.status = filters.status as any;
  if (filters.search) {
    where.OR = [
      { customerName: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search } },
      { orderCode: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [data, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        items: { select: { productName: true, quantity: true, price: true, subtotal: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return { data, meta: { page, limit, total } };
};

const getOrderById = async (id: string) => {
  const order = await prisma.order.findFirst({
    where: { id, isDeleted: false },
    include: {
      items: {
        include: { product: { select: { id: true, name: true, slug: true, images: true } } },
      },
    },
  });
  if (!order) throw new ApiError(httpStatus.NOT_FOUND, "Order not found.");
  return order;
};

const updateStatus = async (id: string, status: string) => {
  await getOrderById(id);
  return prisma.order.update({
    where: { id },
    data: { status: status as any },
  });
};

const deleteOrder = async (id: string) => {
  await getOrderById(id);
  return prisma.order.update({ where: { id }, data: { isDeleted: true } });
};

export const OrderService = {
  placeOrder,
  trackOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateStatus,
  deleteOrder,
};
