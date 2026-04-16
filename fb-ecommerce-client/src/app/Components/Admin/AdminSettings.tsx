"use client";
import { useRef, useState, useEffect } from "react";
import { Save, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useGetSettingsQuery, useUpdateSettingsMutation } from "@/app/redux/features/settings/settingsApi";
import { useGetCategoriesQuery, useCreateCategoryMutation, useDeleteCategoryMutation } from "@/app/redux/features/category/categoryApi";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea, Skeleton } from "@/components/ui/primitives";

export default function AdminSettings() {
  const { data: settingsData, isLoading } = useGetSettingsQuery();
  const { data: catData } = useGetCategoriesQuery();
  const [updateSettings, { isLoading: saving }] = useUpdateSettingsMutation();
  const [createCategory, { isLoading: creatingCat }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const bannerRef = useRef<HTMLInputElement>(null);
  const [newCatName, setNewCatName] = useState("");

  const [form, setForm] = useState({
    deliveryInside: 60,
    deliveryOutside: 120,
    bkashNumber: "",
    nagadNumber: "",
    bankDetails: "",
    heroTitle: "",
    heroSubtitle: "",
  });

  useEffect(() => {
    if (settingsData?.data) {
      const s = settingsData.data;
      setForm({
        deliveryInside: s.deliveryInside,
        deliveryOutside: s.deliveryOutside,
        bkashNumber: s.bkashNumber ?? "",
        nagadNumber: s.nagadNumber ?? "",
        bankDetails: s.bankDetails ?? "",
        heroTitle: s.heroTitle ?? "",
        heroSubtitle: s.heroSubtitle ?? "",
      });
    }
  }, [settingsData]);

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    if (bannerRef.current?.files?.[0]) fd.append("heroBanner", bannerRef.current.files[0]);
    try {
      await updateSettings(fd).unwrap();
      toast.success("Settings saved!");
    } catch {
      toast.error("Save failed.");
    }
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    const fd = new FormData();
    fd.append("name", newCatName.trim());
    try {
      await createCategory(fd).unwrap();
      toast.success("Category added!");
      setNewCatName("");
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed.");
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      await deleteCategory(id).unwrap();
      toast.success("Category deleted.");
    } catch {
      toast.error("Delete failed.");
    }
  };

  if (isLoading) return (
    <div className="space-y-4 max-w-2xl">
      {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
    </div>
  );

  const categories = catData?.data ?? [];

  return (
    <div className="max-w-2xl space-y-8">
      <h2 className="text-xl font-bold">Site Settings</h2>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hero */}
        <div className="rounded-xl bg-card border border-border p-5 space-y-4">
          <h3 className="font-semibold">Hero Banner</h3>
          <div>
            <Label className="mb-1.5 block text-sm">Hero Title</Label>
            <Input placeholder="e.g. Shop Smarter, Live Better" value={form.heroTitle} onChange={e => set("heroTitle", e.target.value)} />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Hero Subtitle</Label>
            <Textarea placeholder="Short tagline..." value={form.heroSubtitle} onChange={e => set("heroSubtitle", e.target.value)} />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Banner Image</Label>
            <div
              className="border-2 border-dashed border-border rounded-xl p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => bannerRef.current?.click()}
            >
              <Upload className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
              <p className="text-sm text-muted-foreground">Click to upload banner image</p>
              <input ref={bannerRef} type="file" accept="image/*" className="hidden" />
            </div>
            {settingsData?.data?.heroBannerUrl && (
              <p className="text-xs text-muted-foreground mt-1">Current banner set ✓</p>
            )}
          </div>
        </div>

        {/* Delivery */}
        <div className="rounded-xl bg-card border border-border p-5 space-y-4">
          <h3 className="font-semibold">Delivery Charges</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block text-sm">Inside City (৳)</Label>
              <Input type="number" min="0" value={form.deliveryInside} onChange={e => set("deliveryInside", Number(e.target.value))} />
            </div>
            <div>
              <Label className="mb-1.5 block text-sm">Outside City (৳)</Label>
              <Input type="number" min="0" value={form.deliveryOutside} onChange={e => set("deliveryOutside", Number(e.target.value))} />
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="rounded-xl bg-card border border-border p-5 space-y-4">
          <h3 className="font-semibold">Payment Details</h3>
          <div>
            <Label className="mb-1.5 block text-sm">bKash Number</Label>
            <Input placeholder="e.g. 01700-000000" value={form.bkashNumber} onChange={e => set("bkashNumber", e.target.value)} />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Nagad Number</Label>
            <Input placeholder="e.g. 01700-000000" value={form.nagadNumber} onChange={e => set("nagadNumber", e.target.value)} />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Bank Details</Label>
            <Textarea
              placeholder="Bank name, account number, branch..."
              value={form.bankDetails}
              onChange={e => set("bankDetails", e.target.value)}
            />
          </div>
        </div>

        <Button type="submit" size="lg" className="gap-2 w-full" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </form>

      {/* Categories */}
      <div className="rounded-xl bg-card border border-border p-5 space-y-4">
        <h3 className="font-semibold">Manage Categories</h3>
        <div className="flex gap-2">
          <Input
            placeholder="New category name..."
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAddCategory()}
          />
          <Button onClick={handleAddCategory} disabled={creatingCat || !newCatName.trim()} className="shrink-0">
            {creatingCat ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
          </Button>
        </div>
        <div className="space-y-1.5 max-h-60 overflow-y-auto">
          {categories.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No categories yet.</p>
          ) : (
            categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                <div>
                  <span className="text-sm font-medium">{cat.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">({cat._count?.products ?? 0} products)</span>
                </div>
                <button
                  onClick={() => handleDeleteCategory(cat.id, cat.name)}
                  className="text-xs text-destructive hover:underline px-2 py-0.5 rounded hover:bg-destructive/10 transition-colors"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
