"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useGetProductsQuery } from "@/app/redux/features/product/productApi";
import { useGetCategoriesQuery } from "@/app/redux/features/category/categoryApi";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input, Badge, Skeleton } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [categoryId, setCategoryId] = useState(searchParams.get("categoryId") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStock, setInStock] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc"|"desc">("desc");
  const [page, setPage] = useState(1);
  const limit = 12;

  const { data, isLoading, isFetching } = useGetProductsQuery({
    search: search || undefined, categoryId: categoryId || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined, maxPrice: maxPrice ? Number(maxPrice) : undefined,
    inStock: inStock || undefined, sortBy, sortOrder, page, limit,
  });
  const { data: catData } = useGetCategoriesQuery();
  const categories = catData?.data ?? [];
  const products = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const totalPages = Math.ceil(total / limit);
  const hasFilters = !!(search || categoryId || minPrice || maxPrice || inStock);

  const clearFilters = () => { setSearch(""); setCategoryId(""); setMinPrice(""); setMaxPrice(""); setInStock(""); setPage(1); };

  const sortOptions = [
    { label: "Newest", sortBy: "createdAt", sortOrder: "desc" as const },
    { label: "Price ↑", sortBy: "price", sortOrder: "asc" as const },
    { label: "Price ↓", sortBy: "price", sortOrder: "desc" as const },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">All Products</h1>
        <p className="text-muted-foreground text-sm mt-1">{total > 0 ? `${total} products found` : "Browse our collection"}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." className="pl-9" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {sortOptions.map((o) => (
            <Button key={o.label} variant={sortBy===o.sortBy&&sortOrder===o.sortOrder?"default":"outline"}
              size="sm" className="text-xs"
              onClick={() => { setSortBy(o.sortBy); setSortOrder(o.sortOrder); setPage(1); }}>{o.label}</Button>
          ))}
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
          </Button>
        </div>
      </div>

      {filtersOpen && (
        <div className="mb-6 p-4 rounded-xl bg-card border border-border animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Category</label>
              <select className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Min Price (৳)</label>
              <Input type="number" placeholder="0" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Max Price (৳)</label>
              <Input type="number" placeholder="9999" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Availability</label>
              <select className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                value={inStock} onChange={(e) => { setInStock(e.target.value); setPage(1); }}>
                <option value="">All</option>
                <option value="true">In Stock Only</option>
              </select>
            </div>
          </div>
          {hasFilters && <Button variant="ghost" size="sm" className="mt-3 gap-1.5 text-destructive hover:text-destructive" onClick={clearFilters}><X className="h-3.5 w-3.5" /> Clear filters</Button>}
        </div>
      )}

      {hasFilters && (
        <div className="flex flex-wrap gap-2 mb-4">
          {categoryId && <Badge variant="secondary" className="gap-1 cursor-pointer" onClick={() => setCategoryId("")}>{categories.find(c=>c.id===categoryId)?.name} <X className="h-3 w-3" /></Badge>}
          {inStock && <Badge variant="secondary" className="gap-1 cursor-pointer" onClick={() => setInStock("")}>In Stock <X className="h-3 w-3" /></Badge>}
        </div>
      )}

      {isLoading || isFetching ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {[...Array(12)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="text-6xl mb-4">🔍</span>
          <h3 className="text-lg font-semibold">No products found</h3>
          <p className="text-muted-foreground text-sm mt-1">Try adjusting your filters or search term</p>
          {hasFilters && <Button variant="outline" className="mt-4" onClick={clearFilters}>Clear filters</Button>}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <Button variant="outline" size="icon" disabled={page===1} onClick={() => setPage(p=>p-1)}><ChevronLeft className="h-4 w-4" /></Button>
          {[...Array(Math.min(totalPages,7))].map((_,i) => (
            <Button key={i} variant={page===i+1?"default":"outline"} size="icon" className="w-9 h-9 text-sm" onClick={() => setPage(i+1)}>{i+1}</Button>
          ))}
          <Button variant="outline" size="icon" disabled={page===totalPages} onClick={() => setPage(p=>p+1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      )}
    </div>
  );
}
