import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../src/app/shared/prisma";

async function main() {
  console.log("🌱 Starting seed...");

  // ── Admin user ──────────────────────────────────────────────
  const adminPhone = process.env.ADMIN_PHONE || "01700000000";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@1234";

  const existingAdmin = await prisma.user.findUnique({
    where: { phone: adminPhone },
  });

  if (!existingAdmin) {
    const hashed = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
      data: {
        name: "Admin",
        phone: adminPhone,
        password: hashed,
        role: "ADMIN",
      },
    });
    console.log(`✅ Admin created  →  phone: ${adminPhone}`);
  } else {
    console.log("ℹ️  Admin already exists, skipping.");
  }

  // ── Default site settings ───────────────────────────────────
  const existingSettings = await prisma.siteSettings.findFirst();

  if (!existingSettings) {
    await prisma.siteSettings.create({
      data: {
        deliveryInside: 60,
        deliveryOutside: 120,
        heroTitle: "Welcome to Our Store",
        heroSubtitle: "Discover amazing products at great prices",
      },
    });
    console.log("✅ Default site settings created.");
  } else {
    console.log("ℹ️  Site settings already exist, skipping.");
  }

  // ── Demo categories ─────────────────────────────────────────
  const categories = [
    { name: "Men's Clothing", slug: "mens-clothing" },
    { name: "Women's Clothing", slug: "womens-clothing" },
    { name: "Accessories", slug: "accessories" },
    { name: "Footwear", slug: "footwear" },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { ...cat },
    });
  }
  console.log(`✅ ${categories.length} categories seeded.`);

  // ── Demo products ───────────────────────────────────────────
  const allCategories = await prisma.category.findMany();

  const getCategoryId = (slug: string) =>
    allCategories.find((c) => c.slug === slug)?.id;

  const products = [
    {
      name: "Classic Men's T-Shirt",
      slug: "classic-mens-tshirt",
      description: "Comfortable cotton t-shirt for daily wear.",
      price: 499,
      stock: 50,
      images: ["https://via.placeholder.com/300x300.png?text=Mens+Tshirt"],
      categorySlug: "mens-clothing",
    },
    {
      name: "Women's Summer Dress",
      slug: "womens-summer-dress",
      description: "Lightweight and stylish summer dress.",
      price: 899,
      stock: 30,
      images: ["https://via.placeholder.com/300x300.png?text=Summer+Dress"],
      categorySlug: "womens-clothing",
    },
    {
      name: "Leather Wallet",
      slug: "leather-wallet",
      description: "Premium leather wallet with multiple compartments.",
      price: 699,
      stock: 40,
      images: ["https://via.placeholder.com/300x300.png?text=Wallet"],
      categorySlug: "accessories",
    },
    {
      name: "Running Sneakers",
      slug: "running-sneakers",
      description: "Comfortable sneakers for everyday running.",
      price: 1299,
      stock: 25,
      images: ["https://via.placeholder.com/300x300.png?text=Sneakers"],
      categorySlug: "footwear",
    },
  ];

  let createdCount = 0;

  for (const product of products) {
    const categoryId = getCategoryId(product.categorySlug);

    if (!categoryId) continue;

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        stock: product.stock,
        images: product.images,
        categoryId,
      },
    });

    createdCount++;
  }

  console.log(`✅ ${createdCount} products seeded.`);

  console.log("🎉 Seed complete.");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
