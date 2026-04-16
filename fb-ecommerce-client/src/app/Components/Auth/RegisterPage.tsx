"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useRegisterMutation } from "@/app/redux/features/auth/authApi";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/primitives";

const schema = z.object({
  name: z.string().min(2, "Name too short"),
  phone: z.string().regex(/^01[3-9]\d{8}$/, "Invalid phone number"),
  whatsapp: z.string().optional(),
  password: z.string().min(6, "Min 6 characters"),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [register_, { isLoading }] = useRegisterMutation();
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await register_(values).unwrap();
      toast.success("Account created! Please login.");
      router.push("/login");
    } catch (e: any) {
      toast.error(e?.data?.message || "Registration failed.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mx-auto mb-3">
            <span className="text-primary-foreground font-black text-lg">S</span>
          </div>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Join thousands of happy customers</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="name" className="mb-1.5 block text-sm">Full Name *</Label>
              <Input id="name" placeholder="Your full name" {...register("name")} />
              {errors.name && <p className="text-xs text-destructive mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="phone" className="mb-1.5 block text-sm">Phone Number *</Label>
              <Input id="phone" placeholder="01XXXXXXXXX" {...register("phone")} />
              {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <Label htmlFor="whatsapp" className="mb-1.5 block text-sm">WhatsApp (optional)</Label>
              <Input id="whatsapp" placeholder="WhatsApp number" {...register("whatsapp")} />
            </div>
            <div>
              <Label htmlFor="password" className="mb-1.5 block text-sm">Password *</Label>
              <Input id="password" type="password" placeholder="Min 6 characters" {...register("password")} />
              {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full gap-2" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              {isLoading ? "Creating..." : "Create Account"}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-4">
            Have an account?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
