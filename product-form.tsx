"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Archive } from "lucide-react";
import { productFormSchema, type ProductFormValues } from "@/lib/validations/product";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { toast } from "sonner";

interface Option {
  id: string;
  name: string;
}

export function ProductForm({
  categories,
  brands,
  initialProduct,
  initialImages,
}: {
  categories: Option[];
  brands: Option[];
  initialProduct?: Partial<ProductFormValues> & { id?: string };
  initialImages?: string[];
}) {
  const router = useRouter();
  const supabase = createClient();
  const isEditing = !!initialProduct?.id;
  const [images, setImages] = useState<string[]>(initialImages?.length ? initialImages : [""]);
  const [saving, setSaving] = useState(false);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialProduct?.name ?? "",
      slug: initialProduct?.slug ?? "",
      sku: initialProduct?.sku ?? "",
      barcode: initialProduct?.barcode ?? "",
      brandId: initialProduct?.brandId ?? "",
      categoryId: initialProduct?.categoryId ?? "",
      description: initialProduct?.description ?? "",
      tastingNotes: initialProduct?.tastingNotes ?? "",
      countryOfOrigin: initialProduct?.countryOfOrigin ?? "",
      bottleSizeMl: initialProduct?.bottleSizeMl,
      abvPercentage: initialProduct?.abvPercentage,
      mrp: initialProduct?.mrp ?? 0,
      sellingPrice: initialProduct?.sellingPrice ?? 0,
      costPrice: initialProduct?.costPrice ?? 0,
      isPremium: initialProduct?.isPremium ?? false,
      isLimited: initialProduct?.isLimited ?? false,
      status: initialProduct?.status ?? "draft",
      lowStockThreshold: initialProduct?.lowStockThreshold ?? 5,
      allowNegativeStock: initialProduct?.allowNegativeStock ?? false,
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setSaving(true);
    try {
      const payload = {
        name: values.name,
        slug: values.slug || slugify(values.name),
        sku: values.sku || null,
        barcode: values.barcode || null,
        brand_id: values.brandId || null,
        category_id: values.categoryId,
        description: values.description || null,
        tasting_notes: values.tastingNotes || null,
        country_of_origin: values.countryOfOrigin || null,
        bottle_size_ml: values.bottleSizeMl ?? null,
        abv_percentage: values.abvPercentage ?? null,
        mrp: values.mrp,
        selling_price: values.sellingPrice,
        cost_price: values.costPrice ?? 0,
        is_premium: values.isPremium,
        is_limited: values.isLimited,
        status: values.status,
        low_stock_threshold: values.lowStockThreshold,
        allow_negative_stock: values.allowNegativeStock,
      };

      let productId = initialProduct?.id;
      if (isEditing && productId) {
        const { error } = await supabase.from("products").update(payload).eq("id", productId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("products").insert(payload).select("id").single();
        if (error) throw error;
        productId = data.id;
      }

      // Replace images: delete existing, insert fresh set (simple + predictable for a demo admin).
      const validImages = images.map((i) => i.trim()).filter(Boolean);
      if (productId) {
        await supabase.from("product_images").delete().eq("product_id", productId);
        if (validImages.length > 0) {
          await supabase.from("product_images").insert(
            validImages.map((url, i) => ({ product_id: productId, url, is_primary: i === 0, sort_order: i }))
          );
        }
      }

      toast.success(isEditing ? "Product updated" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive() {
    if (!initialProduct?.id) return;
    if (!confirm("Archive this product? It will be hidden from the storefront but kept for past order history.")) return;
    const { error } = await supabase.from("products").update({ is_archived: true, status: "archived" }).eq("id", initialProduct.id);
    if (error) {
      toast.error("Could not archive product");
      return;
    }
    toast.success("Product archived");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem className="sm:col-span-2"><FormLabel>Product Name</FormLabel><FormControl>
              <Input {...field} onChange={(e) => { field.onChange(e); if (!isEditing) form.setValue("slug", slugify(e.target.value)); }} />
            </FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="slug" render={({ field }) => (
            <FormItem><FormLabel>Slug</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="sku" render={({ field }) => (
            <FormItem><FormLabel>SKU (optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="barcode" render={({ field }) => (
            <FormItem><FormLabel>Barcode (optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="categoryId" render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="brandId" render={({ field }) => (
            <FormItem>
              <FormLabel>Brand (optional)</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger></FormControl>
                <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="countryOfOrigin" render={({ field }) => (
            <FormItem><FormLabel>Country of Origin</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="bottleSizeMl" render={({ field }) => (
            <FormItem><FormLabel>Bottle Size (ml)</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="abvPercentage" render={({ field }) => (
            <FormItem><FormLabel>ABV %</FormLabel><FormControl><Input type="number" step="0.1" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="mrp" render={({ field }) => (
            <FormItem><FormLabel>MRP (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="sellingPrice" render={({ field }) => (
            <FormItem><FormLabel>Selling Price (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="costPrice" render={({ field }) => (
            <FormItem><FormLabel>Cost Price (NPR, internal only)</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="lowStockThreshold" render={({ field }) => (
            <FormItem><FormLabel>Low Stock Threshold</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="status" render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  {["draft", "published", "unpublished", "hidden", "out_of_stock", "archived"].map((s) => (
                    <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="tastingNotes" render={({ field }) => (
          <FormItem><FormLabel>Tasting Notes</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl><FormMessage /></FormItem>
        )} />

        <div className="flex flex-wrap gap-6">
          <FormField control={form.control} name="isPremium" render={({ field }) => (
            <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Premium</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="isLimited" render={({ field }) => (
            <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Limited Stock</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
          )} />
          <FormField control={form.control} name="allowNegativeStock" render={({ field }) => (
            <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Allow Negative Stock</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
          )} />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-charcoal/80">Product Images (URLs)</p>
          <div className="flex flex-col gap-2">
            {images.map((img, i) => (
              <div key={i} className="flex gap-2">
                <Input value={img} onChange={(e) => setImages((prev) => prev.map((v, idx) => (idx === i ? e.target.value : v)))} placeholder="https://…" />
                <Button type="button" variant="ghost" size="icon" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => setImages((prev) => [...prev, ""])}>
              <Plus className="mr-1.5 h-4 w-4" /> Add Image URL
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : isEditing ? "Save Changes" : "Create Product"}</Button>
          {isEditing && (
            <Button type="button" variant="destructive" onClick={handleArchive}>
              <Archive className="mr-1.5 h-4 w-4" /> Archive
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
