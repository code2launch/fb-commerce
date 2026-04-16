import httpStatus from "http-status";
import { prisma } from "../../shared/prisma";
import ApiError from "../../errors/ApiError";

const toggle = async (userId: string, productId: string) => {
  const product = await prisma.product.findFirst({ where: { id: productId, isDeleted: false } });
  if (!product) throw new ApiError(httpStatus.NOT_FOUND, "Product not found.");

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    await prisma.wishlist.delete({ where: { userId_productId: { userId, productId } } });
    return { wishlisted: false };
  }

  await prisma.wishlist.create({ data: { userId, productId } });
  return { wishlisted: true };
};

const getMyWishlist = async (userId: string) => {
  return prisma.wishlist.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          discountPrice: true,
          images: true,
          isOutOfStock: true,
          category: { select: { name: true } },
        },
      },
    },
  });
};

const clearWishlist = async (userId: string) => {
  return prisma.wishlist.deleteMany({ where: { userId } });
};

export const WishlistService = { toggle, getMyWishlist, clearWishlist };
