import { prisma } from "../../shared/prisma";

type SettingsInput = {
  deliveryInside?: number;
  deliveryOutside?: number;
  bkashNumber?: string;
  nagadNumber?: string;
  bankDetails?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroBannerUrl?: string;
};

const get = async () => {
  let settings = await prisma.siteSettings.findFirst();
  if (!settings) {
    settings = await prisma.siteSettings.create({ data: {} });
  }
  return settings;
};

const update = async (payload: SettingsInput, heroBannerUrl?: string) => {
  const existing = await prisma.siteSettings.findFirst();
  const data: any = { ...payload };
  if (heroBannerUrl) data.heroBannerUrl = heroBannerUrl;

  if (existing) {
    return prisma.siteSettings.update({ where: { id: existing.id }, data });
  }
  return prisma.siteSettings.create({ data });
};

export const SettingsService = { get, update };
