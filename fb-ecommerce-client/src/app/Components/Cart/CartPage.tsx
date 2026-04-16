"use client";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import { removeFromCart, updateQuantity, clearCart, selectCartItems, selectCartTotal } from "@/app/redux/features/cart/cartSlice";
import { useGetSettingsQuery } from "@/app/redux/features/settings/settingsApi";
import { useGetFeaturedProductsQuery } from "@/app/redux/features/product/productApi";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartTotal);
  const { data: settings } = useGetSettingsQuery();
  const { data: featured } = useGetFeaturedProductsQuery();
  const delivery = settings?.data?.deliveryInside ?? 60;

  if (items.length === 0) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="max-w-sm mx-auto">
        <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Looks like you have not added anything yet.</p>
        <Link href="/products"><Button size="lg" className="gap-2">Start Shopping <ArrowRight className="h-4 w-4" /></Button></Link>
      </div>
      {featured && featured.data.length > 0 && (
        <div className="mt-16">
          <h3 className="text-xl font-bold mb-6">You Might Like</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">{featured.data.slice(0,4).map(p => <ProductCard key={p.id} product={p} />)}</div>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Shopping Cart <span className="text-muted-foreground font-normal text-base">({items.length} items)</span></h1>
        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive gap-1.5" onClick={() => dispatch(clearCart())}>
          <Trash2 className="h-3.5 w-3.5" /> Clear All
        </Button>
      </div>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors">
              <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted shrink-0">
                <Image src={item.image || "/placeholder.png"} alt={item.name} fill className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.slug}`} className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">{item.name}</Link>
                <p className="text-primary font-bold mt-1">{formatPrice(item.price)}</p>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1.5 border border-border rounded-lg p-0.5">
                    <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity-1 }))} className="p-1.5 rounded hover:bg-muted transition-colors" disabled={item.quantity<=1}><Minus className="h-3 w-3" /></button>
                    <span className="w-7 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity+1 }))} className="p-1.5 rounded hover:bg-muted transition-colors" disabled={item.quantity>=item.stock}><Plus className="h-3 w-3" /></button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold">{formatPrice(item.price * item.quantity)}</span>
                    <button onClick={() => dispatch(removeFromCart(item.id))} className="p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors text-muted-foreground"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div>
          <div className="rounded-xl bg-card border border-border p-5 sticky top-20">
            <h2 className="font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery (est.)</span><span>{formatPrice(delivery)}</span></div>
              <div className="h-px bg-border my-3" />
              <div className="flex justify-between font-bold text-base"><span>Total</span><span className="text-primary">{formatPrice(subtotal + delivery)}</span></div>
            </div>
            <Link href="/checkout"><Button size="lg" className="w-full mt-5 gap-2 rounded-xl">Checkout <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/products"><Button variant="ghost" size="sm" className="w-full mt-2">Continue Shopping</Button></Link>
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground text-center mb-2">Secure Payment via</p>
              <div className="flex justify-center gap-2">{["bKash","Nagad","Bank"].map(m=><span key={m} className="px-2.5 py-1 rounded-md bg-muted text-xs font-semibold">{m}</span>)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
