import httpStatus from "http-status";
import { prisma } from "../../shared/prisma";
import ApiError from "../../errors/ApiError";
import { paginationHelper, IOptions } from "../../helper/paginationHelper";

const getAllUsers = async (filters: { search?: string }, options: IOptions) => {
  const { skip, limit, page, sortBy, sortOrder } = paginationHelper.calculatePagination(options);

  const where: any = { isDeleted: false, role: "CUSTOMER" };
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search } },
      { email: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [data, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: {
        id: true,
        name: true,
        phone: true,
        whatsapp: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return { data, meta: { page, limit, total } };
};

const getUserById = async (id: string) => {
  const user = await prisma.user.findFirst({
    where: { id, isDeleted: false },
    select: {
      id: true,
      name: true,
      phone: true,
      whatsapp: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      orders: {
        where: { isDeleted: false },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, orderCode: true, total: true, status: true, createdAt: true },
      },
    },
  });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found.");
  return user;
};

const toggleActive = async (id: string) => {
  const user = await prisma.user.findFirst({ where: { id, isDeleted: false } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found.");

  return prisma.user.update({
    where: { id },
    data: { isActive: !user.isActive },
    select: { id: true, name: true, isActive: true },
  });
};

const deleteUser = async (id: string) => {
  const user = await prisma.user.findFirst({ where: { id, isDeleted: false } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found.");
  return prisma.user.update({ where: { id }, data: { isDeleted: true } });
};

export const UserService = { getAllUsers, getUserById, toggleActive, deleteUser };
