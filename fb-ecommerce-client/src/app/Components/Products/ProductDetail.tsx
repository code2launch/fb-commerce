"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Heart, Minus, Plus, Star, ArrowLeft, Truck, Shield, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useGetProductBySlugQuery } from "@/app/redux/features/product/productApi";
import { useAppDispatch } from "@/app/redux/hooks";
import { addToCart } from "@/app/redux/features/cart/cartSlice";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/primitives";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function ProductDetail({ slug }: { slug: string }) {
  const dispatch = useAppDispatch();
  const { data, isLoading } = useGetProductBySlugQuery(slug);
  const product = data?.data;
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);

  if (isLoading) return (
    <div className="max-w-7xl mx-auto px-4 py-10 grid lg:grid-cols-2 gap-10">
      <Skeleton className="aspect-square rounded-2xl" />
      <div className="space-y-4">{[...Array(6)].map((_,i) => <Skeleton key={i} className="h-6 rounded" />)}</div>
    </div>
  );

  if (!product) return (
    <div className="flex flex-col items-center justify-center py-24">
      <span className="text-6xl mb-4">😕</span>
      <h2 className="text-xl font-bold">Product not found</h2>
      <Link href="/products"><Button variant="outline" className="mt-4 gap-2"><ArrowLeft className="h-4 w-4"/>Back to Shop</Button></Link>
    </div>
  );

  const price = product.discountPrice ?? product.price;
  const discount = product.discountPrice ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : null;

  const handleAdd = () => {
    dispatch(addToCart({ id: product.id, name: product.name, slug: product.slug, price, image: product.images[0] ?? "/placeholder.png", stock: product.stock, quantity: qty }));
    toast.success(`${qty}× ${product.name} added to cart!`);
  };

  const perks = [
    { icon: Truck, text: "Fast delivery across Bangladesh" },
    { icon: Shield, text: "Secure bKash / Nagad payment" },
    { icon: RefreshCw, text: "Easy return policy" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link href="/products" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Link>

      <div className="grid lg:grid-cols-2 gap-10 mb-16">
        {/* Images */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border">
            <Image src={product.images[activeImg] || "/placeholder.png"} alt={product.name} fill className="object-cover" />
            {discount && <Badge variant="destructive" className="absolute top-3 left-3">-{discount}%</Badge>}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={cn("relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border-2 transition-colors", activeImg===i ? "border-primary" : "border-border hover:border-primary/50")}>
                  <Image src={img} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-5">
          <div>
            <Link href={`/products?categoryId=${product.category?.id}`} className="text-xs text-primary font-medium hover:underline">{product.category?.name}</Link>
            <h1 className="text-2xl md:text-3xl font-bold mt-1 leading-tight">{product.name}</h1>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">{[...Array(5)].map((_,i) => <Star key={i} className={cn("h-4 w-4", i<4?"fill-amber-400 text-amber-400":"text-muted-foreground")} />)}</div>
              <span className="text-sm text-muted-foreground">({product._count?.reviews ?? 0} reviews)</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-primary">{formatPrice(price)}</span>
            {product.discountPrice && <span className="text-lg text-muted-foreground line-through">{formatPrice(product.price)}</span>}
            {discount && <Badge variant="destructive">Save {discount}%</Badge>}
          </div>

          {/* Stock */}
          <div>
            {product.isOutOfStock
              ? <Badge variant="secondary" className="text-sm px-3 py-1">Out of Stock</Badge>
              : <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500" /><span className="text-sm text-green-600 dark:text-green-400 font-medium">{product.stock} in stock</span></div>
            }
          </div>

          {/* Description */}
          {product.description && <p className="text-muted-foreground text-sm leading-relaxed border-t border-border pt-4">{product.description}</p>}

          {/* Quantity + CTA */}
          {!product.isOutOfStock && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Quantity:</span>
                <div className="flex items-center gap-2 border border-border rounded-lg p-1">
                  <button onClick={() => setQty(q => Math.max(1, q-1))} className="p-1 rounded hover:bg-muted transition-colors disabled:opacity-50" disabled={qty<=1}><Minus className="h-3.5 w-3.5" /></button>
                  <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q+1))} className="p-1 rounded hover:bg-muted transition-colors disabled:opacity-50" disabled={qty>=product.stock}><Plus className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="flex gap-3">
                <Button size="lg" className="flex-1 gap-2 rounded-xl shadow-lg shadow-primary/20" onClick={handleAdd}>
                  <ShoppingCart className="h-5 w-5" /> Add to Cart
                </Button>
                <Button variant="outline" size="lg" className="rounded-xl" onClick={() => toast.info("Wishlist coming soon!")}>
                  <Heart className="h-5 w-5" />
                </Button>
              </div>
              <Link href="/cart">
                <Button variant="secondary" size="lg" className="w-full rounded-xl" onClick={handleAdd}>Buy Now →</Button>
              </Link>
            </div>
          )}

          {/* Perks */}
          <div className="border-t border-border pt-4 space-y-2">
            {perks.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <Icon className="h-4 w-4 text-primary shrink-0" /> {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {(product.related?.length ?? 0) > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {product.related!.slice(0,6).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
