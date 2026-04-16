"use client";
import { useState } from "react";
import Image from "next/image";
import { Plus, Search, Edit, Trash2, Package } from "lucide-react";
import { toast } from "sonner";
import { useGetProductsQuery, useDeleteProductMutation, useUpdateStockMutation } from "@/app/redux/features/product/productApi";
import { useGetCategoriesQuery } from "@/app/redux/features/category/categoryApi";
import { Button } from "@/components/ui/button";
import { Input, Badge, Skeleton } from "@/components/ui/primitives";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import ProductFormModal from "./ProductFormModal";

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);

  const { data, isLoading } = useGetProductsQuery({ search: search||undefined, categoryId: categoryId||undefined, page, limit: 12 });
  const { data: catData } = useGetCategoriesQuery();
  const [deleteProduct] = useDeleteProductMutation();
  const [updateStock] = useUpdateStockMutation();

  const products = data?.data ?? [];
  const categories = catData?.data ?? [];

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try { await deleteProduct(id).unwrap(); toast.success("Product deleted."); }
    catch { toast.error("Delete failed."); }
  };

  const handleToggleStock = async (id: string, current: number) => {
    const newStock = current > 0 ? 0 : 10;
    try { await updateStock({ id, stock: newStock }).unwrap(); toast.success("Stock updated."); }
    catch { toast.error("Failed."); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Products <span className="text-muted-foreground font-normal text-sm">({data?.meta?.total ?? 0})</span></h2>
        <Button size="sm" className="gap-1.5" onClick={() => { setEditProduct(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." className="pl-9" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          value={categoryId} onChange={e => { setCategoryId(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(8)].map((_,i) => <Skeleton key={i} className="h-60 rounded-xl" />)}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p>No products found.</p>
          <Button className="mt-3 gap-1.5" onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Add First Product</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map(p => (
            <div key={p.id} className="rounded-xl bg-card border border-border overflow-hidden hover:border-primary/30 transition-colors group">
              <div className="relative aspect-square bg-muted">
                <Image src={p.images[0]||"/placeholder.png"} alt={p.name} fill className="object-cover" />
                {p.isOutOfStock && <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><Badge variant="destructive">Out of Stock</Badge></div>}
              </div>
              <div className="p-3 space-y-1.5">
                <p className="text-xs text-muted-foreground">{p.category?.name}</p>
                <p className="font-medium text-sm line-clamp-2 leading-snug">{p.name}</p>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary text-sm">{formatPrice(p.discountPrice ?? p.price)}</span>
                  <span className="text-xs text-muted-foreground">stock: {p.stock}</span>
                </div>
                <div className="flex gap-1.5 pt-1">
                  <Button size="sm" variant="outline" className="flex-1 h-7 text-xs gap-1"
                    onClick={() => { setEditProduct(p); setModalOpen(true); }}>
                    <Edit className="h-3 w-3" /> Edit
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 px-2 text-xs hover:bg-destructive hover:text-white hover:border-destructive"
                    onClick={() => handleDelete(p.id, p.name)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && <ProductFormModal product={editProduct} onClose={() => { setModalOpen(false); setEditProduct(null); }} />}
    </div>
  );
}
