import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";
import { SettingsService } from "./settings.service";

const get = catchAsync(async (req: Request, res: Response) => {
  const result = await SettingsService.get();
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Settings fetched.", data: result });
});

const update = catchAsync(async (req: Request, res: Response) => {
  const heroBannerUrl = req.file?.path;
  const result = await SettingsService.update(req.body, heroBannerUrl);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Settings updated.", data: result });
});

export const SettingsController = { get, update };
