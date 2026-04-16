import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import pick from "../../shared/pick";
import { PAGINATION_FIELDS } from "../../constants";
import { ProductService } from "./product.service";

const FILTER_FIELDS = ["search", "categoryId", "minPrice", "maxPrice", "inStock", "isFeatured"];

const create = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];
  const imageUrls = files?.map((f) => f.path) ?? [];
  const result = await ProductService.create(req.body, imageUrls);
  sendResponse(res, { statusCode: httpStatus.CREATED, success: true, message: "Product created.", data: result });
});

const getAll = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query as any, FILTER_FIELDS);
  const options = pick(req.query as any, PAGINATION_FIELDS);
  const result = await ProductService.getAll(filters as any, options);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Products fetched.", meta: result.meta, data: result.data });
});

const getFeatured = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.getFeatured();
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Featured products fetched.", data: result });
});

const getBySlug = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.getBySlug(req.params.slug);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Product fetched.", data: result });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];
  const newImageUrls = files?.map((f) => f.path);
  const result = await ProductService.update(req.params.id, req.body, newImageUrls);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Product updated.", data: result });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  await ProductService.remove(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Product deleted.", data: null });
});

const updateStock = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.updateStock(req.params.id, Number(req.body.stock));
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Stock updated.", data: result });
});

export const ProductController = { create, getAll, getFeatured, getBySlug, update, remove, updateStock };
