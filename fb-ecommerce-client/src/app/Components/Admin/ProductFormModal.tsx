"use client";
import { useRef, useState } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCreateProductMutation, useUpdateProductMutation } from "@/app/redux/features/product/productApi";
import { useGetCategoriesQuery } from "@/app/redux/features/category/categoryApi";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/primitives";

export default function ProductFormModal({ product, onClose }: { product?: any; onClose: () => void }) {
  const { data: catData } = useGetCategoriesQuery();
  const categories = catData?.data ?? [];
  const [create, { isLoading: creating }] = useCreateProductMutation();
  const [update, { isLoading: updating }] = useUpdateProductMutation();
  const isLoading = creating || updating;
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product?.price ?? "",
    discountPrice: product?.discountPrice ?? "",
    stock: product?.stock ?? 0,
    categoryId: product?.categoryId ?? "",
    isFeatured: product?.isFeatured ?? false,
  });

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k,v]) => { if (v !== "" && v !== undefined) fd.append(k, String(v)); });
    if (fileRef.current?.files) Array.from(fileRef.current.files).forEach(f => fd.append("images", f));
    try {
      if (product) await update({ id: product.id, body: fd }).unwrap();
      else await create(fd).unwrap();
      toast.success(product ? "Product updated!" : "Product created!");
      onClose();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-background rounded-2xl border border-border w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-background">
          <h2 className="font-bold text-lg">{product ? "Edit Product" : "Add Product"}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <Label className="mb-1.5 block text-sm">Name *</Label>
            <Input placeholder="Product name" value={form.name} onChange={e => set("name", e.target.value)} required />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Description</Label>
            <Textarea placeholder="Product description..." value={form.description} onChange={e => set("description", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block text-sm">Price (৳) *</Label>
              <Input type="number" placeholder="0" value={form.price} onChange={e => set("price", e.target.value)} required />
            </div>
            <div>
              <Label className="mb-1.5 block text-sm">Discount Price (৳)</Label>
              <Input type="number" placeholder="0" value={form.discountPrice} onChange={e => set("discountPrice", e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block text-sm">Stock</Label>
              <Input type="number" min="0" value={form.stock} onChange={e => set("stock", e.target.value)} />
            </div>
            <div>
              <Label className="mb-1.5 block text-sm">Category *</Label>
              <select className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                value={form.categoryId} onChange={e => set("categoryId", e.target.value)} required>
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="featured" checked={form.isFeatured} onChange={e => set("isFeatured", e.target.checked)} className="rounded" />
            <Label htmlFor="featured" className="text-sm cursor-pointer">Featured product</Label>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Images {product ? "(add more)" : ""}</Label>
            <div className="border-2 border-dashed border-border rounded-xl p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => fileRef.current?.click()}>
              <Upload className="h-6 w-6 mx-auto text-muted-foreground mb-1" />
              <p className="text-sm text-muted-foreground">Click to upload images (up to 6)</p>
              <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={isLoading}>
              {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {product ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
