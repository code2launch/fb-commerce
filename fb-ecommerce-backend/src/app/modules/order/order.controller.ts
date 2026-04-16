import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import pick from "../../shared/pick";
import { PAGINATION_FIELDS } from "../../constants";
import { OrderService } from "./order.service";

const placeOrder = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const result = await OrderService.placeOrder({ ...req.body, userId });
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Order placed successfully.",
    data: result,
  });
});

const trackOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.trackOrder(req.query as any);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Order(s) found.", data: result });
});

const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query as any, PAGINATION_FIELDS);
  const result = await OrderService.getMyOrders(req.user!.id, options);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Your orders fetched.", meta: result.meta, data: result.data });
});

const getAllOrders = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query as any, ["status", "search"]);
  const options = pick(req.query as any, PAGINATION_FIELDS);
  const result = await OrderService.getAllOrders(filters as any, options);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "All orders fetched.", meta: result.meta, data: result.data });
});

const getOrderById = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.getOrderById(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Order fetched.", data: result });
});

const updateStatus = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.updateStatus(req.params.id, req.body.status);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Order status updated.", data: result });
});

const deleteOrder = catchAsync(async (req: Request, res: Response) => {
  await OrderService.deleteOrder(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Order deleted.", data: null });
});

export const OrderController = {
  placeOrder,
  trackOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateStatus,
  deleteOrder,
};
