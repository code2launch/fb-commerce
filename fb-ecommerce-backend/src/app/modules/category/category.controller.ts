import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import { CategoryService } from "./category.service";

const create = catchAsync(async (req: Request, res: Response) => {
  const imageUrl = req.file?.path;
  const result = await CategoryService.create(req.body, imageUrl);
  sendResponse(res, { statusCode: httpStatus.CREATED, success: true, message: "Category created.", data: result });
});

const getAll = catchAsync(async (req: Request, res: Response) => {
  const result = await CategoryService.getAll();
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Categories fetched.", data: result });
});

const getById = catchAsync(async (req: Request, res: Response) => {
  const result = await CategoryService.getById(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Category fetched.", data: result });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const imageUrl = req.file?.path;
  const result = await CategoryService.update(req.params.id, req.body, imageUrl);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Category updated.", data: result });
});

const remove = catchAsync(async (req: Request, res: Response) => {
  await CategoryService.remove(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Category deleted.", data: null });
});

export const CategoryController = { create, getAll, getById, update, remove };
