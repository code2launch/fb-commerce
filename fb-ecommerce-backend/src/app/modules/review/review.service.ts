import httpStatus from "http-status";
import { prisma } from "../../shared/prisma";
import ApiError from "../../errors/ApiError";
import { paginationHelper, IOptions } from "../../helper/paginationHelper";

type ReviewCreateInput = {
  productId: string;
  name: string;
  rating: number;
  comment?: string;
  userId?: string;
  imageUrl?: string;
};

const create = async (payload: ReviewCreateInput) => {
  const product = await prisma.product.findFirst({
    where: { id: payload.productId, isDeleted: false },
  });
  if (!product) throw new ApiError(httpStatus.NOT_FOUND, "Product not found.");

  return prisma.review.create({
    data: payload,
    select: { id: true, name: true, rating: true, comment: true, imageUrl: true, createdAt: true },
  });
};

const getProductReviews = async (productId: string, options: IOptions) => {
  const { skip, limit, page } = paginationHelper.calculatePagination(options);

  const [data, total] = await prisma.$transaction([
    prisma.review.findMany({
      where: { productId, isVisible: true },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, rating: true, comment: true, imageUrl: true, createdAt: true },
    }),
    prisma.review.count({ where: { productId, isVisible: true } }),
  ]);

  const stats = await prisma.review.aggregate({
    where: { productId, isVisible: true },
    _avg: { rating: true },
    _count: { rating: true },
  });

  return { data, meta: { page, limit, total }, avgRating: stats._avg.rating, totalReviews: stats._count.rating };
};

const getAllReviews = async (options: IOptions) => {
  const { skip, limit, page } = paginationHelper.calculatePagination(options);
  const [data, total] = await prisma.$transaction([
    prisma.review.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { product: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.review.count(),
  ]);
  return { data, meta: { page, limit, total } };
};

const toggleVisibility = async (id: string, isVisible: boolean) => {
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) throw new ApiError(httpStatus.NOT_FOUND, "Review not found.");
  return prisma.review.update({ where: { id }, data: { isVisible } });
};

const deleteReview = async (id: string) => {
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) throw new ApiError(httpStatus.NOT_FOUND, "Review not found.");
  return prisma.review.delete({ where: { id } });
};

export const ReviewService = { create, getProductReviews, getAllReviews, toggleVisibility, deleteReview };
