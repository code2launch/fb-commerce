import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import { WishlistService } from "./wishlist.service";

const toggle = catchAsync(async (req: Request, res: Response) => {
  const result = await WishlistService.toggle(req.user!.id, req.params.productId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.wishlisted ? "Added to wishlist." : "Removed from wishlist.",
    data: result,
  });
});

const getMyWishlist = catchAsync(async (req: Request, res: Response) => {
  const result = await WishlistService.getMyWishlist(req.user!.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Wishlist fetched.", data: result });
});

const clearWishlist = catchAsync(async (req: Request, res: Response) => {
  await WishlistService.clearWishlist(req.user!.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Wishlist cleared.", data: null });
});

export const WishlistController = { toggle, getMyWishlist, clearWishlist };
