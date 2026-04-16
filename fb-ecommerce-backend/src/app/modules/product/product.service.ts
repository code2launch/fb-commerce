import httpStatus from "http-status";
import { Prisma } from "@prisma/client";
import { prisma } from "../../shared/prisma";
import ApiError from "../../errors/ApiError";
import { paginationHelper, IOptions } from "../../helper/paginationHelper";
import { generateSlug } from "../../helper/slugHelper";

type ProductCreateInput = {
  name: string;
  description?: string;
  price: number;
  discountPrice?: number;
  stock?: number;
  categoryId: string;
  isFeatured?: boolean;
  relatedProducts?: string[];
};

type ProductFilters = {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: string;
  isFeatured?: string;
};

const create = async (payload: ProductCreateInput, imageUrls: string[]) => {
  const slug = generateSlug(payload.name);

  const category = await prisma.category.findFirst({
    where: { id: payload.categoryId, isDeleted: false },
  });
  if (!category) throw new ApiError(httpStatus.NOT_FOUND, "Category not found.");

  // Ensure unique slug
  const existing = await prisma.product.findUnique({ where: { slug } });
  const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

  return prisma.product.create({
    data: {
      ...payload,
      slug: finalSlug,
      images: imageUrls,
      stock: payload.stock ?? 0,
      relatedProducts: payload.relatedProducts ?? [],
    },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });
};

const getAll = async (filters: ProductFilters, options: IOptions) => {
  const { skip, limit, page, sortBy, sortOrder } = paginationHelper.calculatePagination(options);

  const where: Prisma.ProductWhereInput = { isDeleted: false };

  if (filters.search) {
    where.name = { contains: filters.search, mode: "insensitive" };
  }
  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {
      ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
      ...(filters.maxPrice !== undefined && { lte: filters.maxPrice }),
    };
  }
  if (filters.inStock === "true") {
    where.isOutOfStock = false;
    where.stock = { gt: 0 };
  }
  if (filters.isFeatured === "true") {
    where.isFeatured = true;
  }

  const [data, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { reviews: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return { data, meta: { page, limit, total } };
};

const getBySlug = async (slug: string) => {
  const product = await prisma.product.findFirst({
    where: { slug, isDeleted: false },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      reviews: {
        where: { isVisible: true },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { id: true, name: true, rating: true, comment: true, imageUrl: true, createdAt: true },
      },
      _count: { select: { reviews: true } },
    },
  });
  if (!product) throw new ApiError(httpStatus.NOT_FOUND, "Product not found.");

  // Fetch related products
  let related: any[] = [];
  if (product.relatedProducts.length > 0) {
    related = await prisma.product.findMany({
      where: { id: { in: product.relatedProducts }, isDeleted: false },
      select: { id: true, name: true, slug: true, price: true, discountPrice: true, images: true, isOutOfStock: true },
    });
  } else {
    // Fallback: same category
    related = await prisma.product.findMany({
      where: { categoryId: product.categoryId, isDeleted: false, id: { not: product.id } },
      take: 6,
      select: { id: true, name: true, slug: true, price: true, discountPrice: true, images: true, isOutOfStock: true },
    });
  }

  return { ...product, related };
};

const getById = async (id: string) => {
  const product = await prisma.product.findFirst({
    where: { id, isDeleted: false },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });
  if (!product) throw new ApiError(httpStatus.NOT_FOUND, "Product not found.");
  return product;
};

const update = async (
  id: string,
  payload: Partial<ProductCreateInput> & { isOutOfStock?: boolean },
  newImageUrls?: string[]
) => {
  const product = await getById(id);

  const data: any = { ...payload };
  if (payload.name) data.slug = generateSlug(payload.name);

  // Append new images or keep existing
  if (newImageUrls && newImageUrls.length > 0) {
    data.images = [...product.images, ...newImageUrls];
  }

  // Auto manage out-of-stock flag
  if (data.stock !== undefined) {
    data.isOutOfStock = data.stock === 0;
  }

  return prisma.product.update({
    where: { id },
    data,
    include: { category: { select: { id: true, name: true, slug: true } } },
  });
};

const remove = async (id: string) => {
  await getById(id);
  return prisma.product.update({ where: { id }, data: { isDeleted: true } });
};

const updateStock = async (id: string, stock: number) => {
  await getById(id);
  return prisma.product.update({
    where: { id },
    data: { stock, isOutOfStock: stock === 0 },
  });
};

const getFeatured = async () => {
  return prisma.product.findMany({
    where: { isDeleted: false, isFeatured: true, isOutOfStock: false },
    take: 8,
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, slug: true, price: true, discountPrice: true, images: true, isOutOfStock: true, category: { select: { name: true } } },
  });
};

export const ProductService = { create, getAll, getBySlug, getById, update, remove, updateStock, getFeatured };
