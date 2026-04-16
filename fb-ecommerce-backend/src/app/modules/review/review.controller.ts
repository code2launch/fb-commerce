import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import pick from "../../shared/pick";
import { PAGINATION_FIELDS } from "../../constants";
import { ReviewService } from "./review.service";

const create = catchAsync(async (req: Request, res: Response) => {
  const imageUrl = req.file?.path;
  const userId = req.user?.id;
  const result = await ReviewService.create({ ...req.body, userId, imageUrl });
  sendResponse(res, { statusCode: httpStatus.CREATED, success: true, message: "Review submitted.", data: result });
});

const getProductReviews = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query as any, PAGINATION_FIELDS);
  const result = await ReviewService.getProductReviews(req.params.productId, options);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Reviews fetched.", meta: result.meta, data: result });
});

const getAllReviews = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query as any, PAGINATION_FIELDS);
  const result = await ReviewService.getAllReviews(options);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "All reviews fetched.", meta: result.meta, data: result.data });
});

const toggleVisibility = catchAsync(async (req: Request, res: Response) => {
  const result = await ReviewService.toggleVisibility(req.params.id, req.body.isVisible);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Review visibility updated.", data: result });
});

const deleteReview = catchAsync(async (req: Request, res: Response) => {
  await ReviewService.deleteReview(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Review deleted.", data: null });
});

export const ReviewController = { create, getProductReviews, getAllReviews, toggleVisibility, deleteReview };
