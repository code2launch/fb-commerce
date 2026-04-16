import httpStatus from "http-status";
import { prisma } from "../../shared/prisma";
import ApiError from "../../errors/ApiError";
import { generateSlug } from "../../helper/slugHelper";
import { cloudinary } from "../../config/cloudinary";

const create = async (
  payload: { name: string; description?: string },
  imageUrl?: string
) => {
  const slug = generateSlug(payload.name);
  const exists = await prisma.category.findUnique({ where: { slug } });
  if (exists) throw new ApiError(httpStatus.CONFLICT, "Category already exists.");

  return prisma.category.create({
    data: { ...payload, slug, image: imageUrl },
  });
};

const getAll = async () => {
  return prisma.category.findMany({
    where: { isDeleted: false, isActive: true },
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
};

const getById = async (id: string) => {
  const category = await prisma.category.findFirst({
    where: { id, isDeleted: false },
    include: { _count: { select: { products: true } } },
  });
  if (!category) throw new ApiError(httpStatus.NOT_FOUND, "Category not found.");
  return category;
};

const update = async (
  id: string,
  payload: { name?: string; description?: string; isActive?: boolean },
  imageUrl?: string
) => {
  await getById(id);
  const data: any = { ...payload };
  if (payload.name) data.slug = generateSlug(payload.name);
  if (imageUrl) data.image = imageUrl;

  return prisma.category.update({ where: { id }, data });
};

const remove = async (id: string) => {
  await getById(id);
  return prisma.category.update({ where: { id }, data: { isDeleted: true } });
};

export const CategoryService = { create, getAll, getById, update, remove };
