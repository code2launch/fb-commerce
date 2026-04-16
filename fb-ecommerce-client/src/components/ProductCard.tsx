"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "@/app/redux/hooks";
import { addToCart } from "@/app/redux/features/cart/cartSlice";
import type { Product } from "@/app/redux/features/product/productApi";
import { formatPrice } from "@/lib/utils";
import { Badge } from "./ui/primitives";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

export default function ProductCard({ product, className }: { product: Product; className?: string }) {
  const dispatch = useAppDispatch();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.isOutOfStock) return;
    dispatch(addToCart({
      id: product.id, name: product.name, slug: product.slug,
      price: product.discountPrice ?? product.price,
      image: product.images[0] ?? "/placeholder.png",
      stock: product.stock,
    }));
    toast.success(`${product.name} added to cart!`);
  };

  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : null;

  return (
    <Link href={`/products/${product.slug}`} className={cn("group block", className)}>
      <div className="relative rounded-xl overflow-hidden bg-card border border-border hover:border-primary/40 hover:shadow-lg transition-all duration-300">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Image
            src={product.images[0] || "/placeholder.png"}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount && <Badge variant="destructive">-{discount}%</Badge>}
            {product.isOutOfStock && <Badge variant="secondary">Out of Stock</Badge>}
            {product.isFeatured && !product.isOutOfStock && <Badge className="bg-amber-500 text-white">Featured</Badge>}
          </div>
          {/* Wishlist */}
          <button className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background">
            <Heart className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500 transition-colors" />
          </button>
        </div>

        {/* Info */}
        <div className="p-3">
          <p className="text-xs text-muted-foreground truncate">{product.category?.name}</p>
          <h3 className="font-medium text-sm mt-0.5 line-clamp-2 leading-snug">{product.name}</h3>

          {/* Rating placeholder */}
          <div className="flex items-center gap-1 mt-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={cn("h-3 w-3", i < 4 ? "fill-amber-400 text-amber-400" : "text-muted-foreground")} />
            ))}
            <span className="text-xs text-muted-foreground ml-1">({product._count?.reviews ?? 0})</span>
          </div>

          {/* Price + CTA */}
          <div className="flex items-center justify-between mt-2 gap-2">
            <div>
              <span className="font-bold text-primary text-sm">{formatPrice(product.discountPrice ?? product.price)}</span>
              {product.discountPrice && (
                <span className="text-xs text-muted-foreground line-through ml-1.5">{formatPrice(product.price)}</span>
              )}
            </div>
            <Button
              size="sm"
              className="h-7 px-2 text-xs gap-1"
              disabled={product.isOutOfStock}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-3 w-3" />
              {product.isOutOfStock ? "N/A" : "Add"}
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
