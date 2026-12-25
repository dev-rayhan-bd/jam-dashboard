/* eslint-disable @typescript-eslint/no-explicit-any */
import { cn } from "@/lib/utils";
import { TableCell, TableRow } from "@/components/ui/table";
import { Package, BookmarkCheck, Bookmark, Loader2, CheckSquare, Square } from "lucide-react";
import type { ShopifyProduct } from "@/redux/features/shopify/shopifyApi";

/* ─── Helpers ───────────────────────────────────────────────── */
const formatPrice = (price: string) => `$${parseFloat(price).toFixed(2)}`;

const getStatusStyle = (status: string) => {
  const map: Record<string, string> = {
    active: "bg-green-50 text-green-600 border-green-100",
    draft: "bg-yellow-50 text-yellow-600 border-yellow-100",
    archived: "bg-gray-50 text-gray-400 border-gray-100",
  };
  return map[status] ?? "bg-gray-50 text-gray-500 border-gray-100";
};

const ProductThumb = ({ src, title }: { src?: string; title: string }) => (
  <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
    {src ? (
      <img src={src} alt={title} className="w-full h-full object-cover" />
    ) : (
      <Package size={18} className="text-gray-300" />
    )}
  </div>
);

/* ─── Props ─────────────────────────────────────────────────── */
export interface ProductCardProps {
  product: ShopifyProduct;
  /** Whether this product is currently curated */
  isCurated: boolean;
  /** Whether a toggle action is in progress */
  isLoading?: boolean;
  /** Selection mode active */
  selectionMode?: boolean;
  /** Whether the product is selected in bulk mode */
  isSelected?: boolean;
  /** Called when the bookmark/curate button is clicked */
  onToggleCurate?: (productId: number) => void;
  /** Called when the bulk checkbox is toggled */
  onSelectToggle?: (productId: number) => void;
}

/* ─── ProductCard (Table Row) ───────────────────────────────── */
export const ProductCard = ({
  product,
  isCurated,
  isLoading = false,
  selectionMode = false,
  isSelected = false,
  onToggleCurate,
  onSelectToggle,
}: ProductCardProps) => {
  const price = product.price;
  const image = product.image;

  return (
    <TableRow className="hover:bg-blue-50/10 transition-all">
      {/* Thumbnail + Title */}
      <TableCell className="px-6 py-4">
        <div className="flex items-center gap-3">
          {selectionMode && (
            <button
              type="button"
              onClick={() => onSelectToggle?.(product.id)}
              className="p-0.5 text-gray-300 hover:text-[#00AAFF] transition-all shrink-0"
            >
              {isSelected ? (
                <CheckSquare size={20} className="text-[#00AAFF]" />
              ) : (
                <Square size={20} />
              )}
            </button>
          )}
          <ProductThumb src={image} title={product.title} />
          <div className="min-w-0">
            <p className="text-sm font-black text-gray-800 leading-tight truncate max-w-65">
              {product.title}
            </p>
            {product.handle && (
              <p className="text-[10px] text-gray-400 font-medium truncate max-w-65">
                /{product.handle}
              </p>
            )}
          </div>
        </div>
      </TableCell>

      {/* Vendor */}
      <TableCell className="px-6 py-4">
        <span className="text-xs font-bold text-gray-600">{product.vendor || "—"}</span>
      </TableCell>

      {/* Price */}
      <TableCell className="px-6 py-4">
        <span className="text-sm font-black text-gray-800">
          {price ? formatPrice(price) : "—"}
        </span>
      </TableCell>

      {/* Status Badge */}
      <TableCell className="px-6 py-4">
        <span
          className={cn(
            "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border",
            getStatusStyle(product.status)
          )}
        >
          {product.status}
        </span>
      </TableCell>

      {/* Curate / Check Action */}
      <TableCell className="px-6 py-4">
        <div className="flex justify-center">
          {selectionMode ? (
            <span
              className={cn(
                "text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg",
                isCurated
                  ? "text-emerald-500 bg-emerald-50"
                  : "text-gray-300"
              )}
            >
              {isCurated ? "Curated" : "—"}
            </span>
          ) : (
            <button
              onClick={() => onToggleCurate?.(product.id)}
              disabled={isLoading}
              className={cn(
                "p-2.5 rounded-xl transition-all active:scale-90",
                isCurated
                  ? "bg-[#00AAFF]/10 text-[#00AAFF] hover:bg-[#00AAFF]/20"
                  : "bg-gray-50 text-gray-300 hover:bg-blue-50 hover:text-[#00AAFF]"
              )}
              title={isCurated ? "Remove from curation" : "Add to curation"}
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : isCurated ? (
                <BookmarkCheck size={16} />
              ) : (
                <Bookmark size={16} />
              )}
            </button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
};

export default ProductCard;
