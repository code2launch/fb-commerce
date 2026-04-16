import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import pick from "../../shared/pick";
import { PAGINATION_FIELDS } from "../../constants";
import { UserService } from "./user.service";

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query as any, ["search"]);
  const options = pick(req.query as any, PAGINATION_FIELDS);
  const result = await UserService.getAllUsers(filters as any, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users fetched.",
    meta: result.meta,
    data: result.data,
  });
});

const getUserById = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.getUserById(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "User fetched.", data: result });
});

const toggleActive = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.toggleActive(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "User status toggled.", data: result });
});

const deleteUser = catchAsync(async (req: Request, res: Response) => {
  await UserService.deleteUser(req.params.id);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "User deleted.", data: null });
});

export const UserController = { getAllUsers, getUserById, toggleActive, deleteUser };
