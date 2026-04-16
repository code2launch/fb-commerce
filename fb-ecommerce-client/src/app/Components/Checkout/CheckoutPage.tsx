"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import { clearCart, selectCartItems, selectCartTotal } from "@/app/redux/features/cart/cartSlice";
import { usePlaceOrderMutation } from "@/app/redux/features/order/orderApi";
import { useGetSettingsQuery } from "@/app/redux/features/settings/settingsApi";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/primitives";
import { formatPrice } from "@/lib/utils";

const schema = z.object({
  customerName: z.string().min(2),
  phone: z.string().regex(/^01[3-9]\d{8}$/, "Invalid phone"),
  whatsapp: z.string().optional(),
  address: z.string().min(5),
  city: z.string().min(2),
  paymentMethod: z.enum(["BKASH","NAGAD","BANK","COD"]),
  transactionId: z.string().optional(),
  note: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartTotal);
  const { data: settings } = useGetSettingsQuery();
  const [placeOrder, { isLoading }] = usePlaceOrderMutation();
  const [isInsideCity, setIsInsideCity] = useState(true);
  const delivery = isInsideCity ? (settings?.data?.deliveryInside ?? 60) : (settings?.data?.deliveryOutside ?? 120);
  const total = subtotal + delivery;

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { paymentMethod: "BKASH" },
  });
  const paymentMethod = watch("paymentMethod");
  const payInfo: Record<string,string|undefined> = {
    BKASH: settings?.data?.bkashNumber,
    NAGAD: settings?.data?.nagadNumber,
    BANK: settings?.data?.bankDetails,
  };

  const onSubmit = async (values: FormValues) => {
    if (!items.length) { toast.error("Cart is empty!"); return; }
    try {
      const res = await placeOrder({
        ...values, isInsideCity,
        items: items.map(i => ({ productId: i.id, quantity: i.quantity })),
      }).unwrap();
      dispatch(clearCart());
      router.push("/order-success?code=" + res.data.order.orderCode);
    } catch (e: any) {
      toast.error(e?.data?.message || "Order failed.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="rounded-xl bg-card border border-border p-5">
              <h2 className="font-semibold text-lg mb-4">Delivery Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="cn" className="mb-1.5 block text-sm">Full Name *</Label>
                  <Input id="cn" placeholder="Your name" {...register("customerName")} />
                  {errors.customerName && <p className="text-xs text-destructive mt-1">{errors.customerName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="ph" className="mb-1.5 block text-sm">Phone *</Label>
                  <Input id="ph" placeholder="01XXXXXXXXX" {...register("phone")} />
                  {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone.message}</p>}
                </div>
                <div>
                  <Label htmlFor="wa" className="mb-1.5 block text-sm">WhatsApp (optional)</Label>
                  <Input id="wa" placeholder="WhatsApp number" {...register("whatsapp")} />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="addr" className="mb-1.5 block text-sm">Address *</Label>
                  <Textarea id="addr" placeholder="House, Road, Area..." {...register("address")} />
                  {errors.address && <p className="text-xs text-destructive mt-1">{errors.address.message}</p>}
                </div>
                <div>
                  <Label htmlFor="city" className="mb-1.5 block text-sm">City *</Label>
                  <Input id="city" placeholder="e.g. Dhaka" {...register("city")} />
                  {errors.city && <p className="text-xs text-destructive mt-1">{errors.city.message}</p>}
                </div>
                <div>
                  <Label className="mb-1.5 block text-sm">Delivery Zone</Label>
                  <div className="flex gap-2">
                    {[{l:`Inside (৳${settings?.data?.deliveryInside??60})`,v:true},{l:`Outside (৳${settings?.data?.deliveryOutside??120})`,v:false}].map(o=>(
                      <button key={String(o.v)} type="button" onClick={()=>setIsInsideCity(o.v)}
                        className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium border transition-colors ${isInsideCity===o.v?"border-primary bg-primary/10 text-primary":"border-border"}`}>
                        {o.l}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="note" className="mb-1.5 block text-sm">Note (optional)</Label>
                  <Textarea id="note" placeholder="Special instructions..." {...register("note")} />
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-card border border-border p-5">
              <h2 className="font-semibold text-lg mb-4">Payment</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {(["BKASH","NAGAD","BANK","COD"] as const).map(m=>(
                  <label key={m} className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod===m?"border-primary bg-primary/5":"border-border hover:border-primary/40"}`}>
                    <input type="radio" value={m} {...register("paymentMethod")} className="sr-only" />
                    <span className="text-2xl">{m==="BKASH"?"💗":m==="NAGAD"?"🟠":m==="BANK"?"🏦":"💵"}</span>
                    <span className="text-xs font-semibold">{m}</span>
                  </label>
                ))}
              </div>
              {paymentMethod!=="COD" && payInfo[paymentMethod] && (
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm mb-3">
                  <p className="font-medium text-primary mb-0.5">Send {formatPrice(total)} to:</p>
                  <p className="font-mono">{payInfo[paymentMethod]}</p>
                </div>
              )}
              {paymentMethod!=="COD" && (
                <div>
                  <Label htmlFor="txn" className="mb-1.5 block text-sm">Transaction ID *</Label>
                  <Input id="txn" placeholder="e.g. TXN123456789" {...register("transactionId")} />
                </div>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full gap-2 rounded-xl shadow-lg shadow-primary/20" disabled={isLoading}>
              {isLoading ? <><Loader2 className="h-5 w-5 animate-spin"/>Placing...</> : <><CheckCircle2 className="h-5 w-5"/>Place Order — {formatPrice(total)}</>}
            </Button>
          </form>
        </div>

        <div>
          <div className="rounded-xl bg-card border border-border p-5 sticky top-20">
            <h2 className="font-bold mb-4">Order ({items.length} items)</h2>
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {items.map(item=>(
                <div key={item.id} className="flex gap-3">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-muted shrink-0">
                    <Image src={item.image||"/placeholder.png"} alt={item.name} fill className="object-cover"/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium line-clamp-2">{item.name}</p>
                    <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                  </div>
                  <p className="text-xs font-bold">{formatPrice(item.price*item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{formatPrice(delivery)}</span></div>
              <div className="flex justify-between font-bold text-base pt-1.5 border-t border-border mt-1.5">
                <span>Total</span><span className="text-primary">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
