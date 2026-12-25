/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  Store,
  Package,
  X,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Save,
  Eye,
  ExternalLink,
  Tag,
  Sparkles,
  Star,
  Layers,
  CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { toast } from "sonner";
import {
  useGetShopifyProductsQuery,
  useToggleProductSelectionMutation,
  useBulkSelectProductsMutation,
  type ShopifyProduct,
} from "@/redux/features/shopify/shopifyApi";

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
const DEFAULT_PAGE_LIMIT = 10;

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */
const formatPrice = (price: string, currency?: string) =>
  `${currency ?? "$"}${parseFloat(price).toFixed(2)}`;

const getStockStyle = (status: string) => {
  const lower = status.toLowerCase();
  if (lower.includes("in stock"))
    return "bg-emerald-50 text-emerald-600 border-emerald-100 font-bold";
  if (lower.includes("out of stock"))
    return "bg-rose-50 text-rose-500 border-rose-100 font-bold";
  if (lower.includes("low"))
    return "bg-amber-50 text-amber-600 border-amber-100 font-bold";
  return "bg-gray-50 text-gray-500 border-gray-100";
};

const getStatusStyle = (status: string) => {
  const map: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-600 border-emerald-100",
    draft: "bg-amber-50 text-amber-600 border-amber-100",
    archived: "bg-gray-50 text-gray-400 border-gray-100",
  };
  return map[status] ?? "bg-gray-50 text-gray-500 border-gray-100";
};

/* ═══════════════════════════════════════════════════════════════
   COMBOBOX DROPDOWN — Typeable + Selectable
   ═══════════════════════════════════════════════════════════════ */
const ComboboxFilter = ({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: string[];
  selected: string;
  onChange: (v: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setInputVal("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = options.filter((v) =>
    v.toLowerCase().includes(inputVal.toLowerCase())
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputVal.trim()) {
      const match = options.find(
        (v) => v.toLowerCase() === inputVal.trim().toLowerCase()
      );
      if (match) {
        onChange(match === selected ? "All" : match);
      }
      setOpen(false);
      setInputVal("");
    } else if (e.key === "Escape") {
      setOpen(false);
      setInputVal("");
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          setTimeout(() => inputRef.current?.focus(), 100);
        }}
        className={cn(
          "h-11 px-4 border border-gray-200 rounded-xl flex items-center justify-between gap-3 bg-white font-bold text-xs uppercase tracking-wider transition-all focus:ring-4 focus:ring-blue-100 min-w-40 shadow-xs cursor-pointer",
          selected !== "All"
            ? "border-[#00AAFF]/40 bg-[#00AAFF]/5 text-[#00AAFF]"
            : "text-gray-700 hover:bg-gray-50"
        )}
      >
        <span className="truncate">
          {selected === "All" ? label : selected}
        </span>
        <ChevronDown
          size={14}
          className={cn(
            "text-gray-400 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="absolute left-0 mt-2 w-60 bg-white border border-gray-100 rounded-2xl shadow-xl z-110 p-2 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Typeable Input */}
          <div className="relative mb-2">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300"
            />
            <input
              ref={inputRef}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={`Type or search ${label.toLowerCase()}...`}
              className="w-full pl-8 h-9 bg-gray-50 rounded-lg text-xs font-bold outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* All option */}
          <button
            type="button"
            onClick={() => {
              onChange("All");
              setOpen(false);
              setInputVal("");
            }}
            className={cn(
              "w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-between cursor-pointer",
              selected === "All"
                ? "bg-[#00AAFF] text-white"
                : "text-gray-600 hover:bg-gray-50"
            )}
          >
            <span>All {label}</span>
            {selected === "All" && <Check size={12} />}
          </button>

          {/* Filtered Options */}
          <div className="max-h-48 overflow-y-auto space-y-0.5 custom-scrollbar">
            {filtered
              .filter((v) => v !== "All")
              .map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    onChange(v === selected ? "All" : v);
                    setOpen(false);
                    setInputVal("");
                  }}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-between cursor-pointer",
                    selected === v
                      ? "bg-[#00AAFF] text-white"
                      : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                  <span className="truncate">{v}</span>
                  {selected === v && (
                    <Check size={12} className="shrink-0" />
                  )}
                </button>
              ))}
            {filtered.filter((v) => v !== "All").length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4 font-medium">
                No matches found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   PRODUCT DETAIL MODAL
   ═══════════════════════════════════════════════════════════════ */
const ProductDetailModal = ({
  product,
  open,
  onClose,
}: {
  product: ShopifyProduct | null;
  open: boolean;
  onClose: () => void;
}) => {
  if (!open || !product) return null;

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="relative bg-white rounded-[28px] shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-300 custom-scrollbar">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors z-10 cursor-pointer"
        >
          <X size={18} className="text-gray-500" />
        </button>

        {/* Hero Image */}
        <div className="relative h-64 bg-gray-50 overflow-hidden rounded-t-[28px]">
          {product.image ? (
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-contain p-4"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package size={48} className="text-gray-300" />
            </div>
          )}
          {/* Status Badges */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {product.isSelected && (
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#00AAFF] text-white shadow-md flex items-center gap-1">
                <Sparkles size={12} /> Featured on App
              </span>
            )}
            <span
              className={cn(
                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border",
                getStatusStyle(product.status)
              )}
            >
              {product.status}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Title & Category */}
          <div className="mb-6">
            <h2 className="text-xl font-black text-gray-900 leading-tight">
              {product.title}
            </h2>
            <p className="text-xs text-gray-400 font-medium mt-1">
              Handle: /{product.handle}
            </p>
            {product.category && (
              <div className="flex items-center gap-1.5 mt-2">
                <Tag size={12} className="text-[#00AAFF]" />
                <span className="text-xs font-bold text-[#00AAFF]">
                  {product.category}
                </span>
              </div>
            )}
          </div>

          {/* Price Block */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
                Price
              </p>
              <p className="text-lg font-black text-gray-800">
                {formatPrice(product.price, product.currency)}
              </p>
              {product.compareAtPrice && (
                <p className="text-xs text-gray-400 line-through mt-0.5">
                  {formatPrice(product.compareAtPrice, product.currency)}
                </p>
              )}
            </div>
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
                Stock
              </p>
              <p className="text-sm font-black text-gray-800">
                {product.inventory}
              </p>
              <span
                className={cn(
                  "inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase border",
                  getStockStyle(product.stockStatus)
                )}
              >
                {product.stockStatus}
              </span>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
                Vendor
              </p>
              <p className="text-sm font-black text-gray-800">
                {product.vendor || "—"}
              </p>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div className="mb-6">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">
                Description
              </p>
              <div
                className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-2xl p-4 max-h-40 overflow-y-auto custom-scrollbar"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          )}

          {/* Open in Shopify */}
          {product.shopifyUrl && (
            <a
              href={product.shopifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full h-11 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-xs font-black text-gray-600 uppercase tracking-wider transition-all"
            >
              <ExternalLink size={14} />
              Open in Shopify
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   PRODUCT ROW — Visual Curation Badge & Action Switch
   ═══════════════════════════════════════════════════════════════ */
const ProductRow = ({
  product,
  onToggle,
  onView,
  toggling,
  isSelected,
  onSelectToggle,
}: {
  product: ShopifyProduct;
  onToggle: (product: ShopifyProduct) => void;
  onView: (product: ShopifyProduct) => void;
  toggling: boolean;
  isSelected: boolean;
  onSelectToggle: (productId: number) => void;
}) => {
  const isCurated = product.isSelected;

  return (
    <TableRow
      className={cn(
        "transition-all border-b border-gray-100/70",
        isCurated
          ? "bg-blue-50/25 hover:bg-blue-50/40 border-l-4 border-l-[#00AAFF]"
          : isSelected
          ? "bg-blue-50/15"
          : "hover:bg-gray-50/50"
      )}
    >
      {/* Checkbox — Local Select */}
      <TableCell className="px-5 py-4 w-12">
        <button
          type="button"
          onClick={() => onSelectToggle(product.id)}
          className={cn(
            "w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0 active:scale-90 cursor-pointer",
            isSelected
              ? "bg-[#00AAFF] border-[#00AAFF] text-white"
              : "border-gray-300 hover:border-[#00AAFF] text-transparent"
          )}
        >
          {isSelected && (
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.5 6L5 8.5L9.5 3.5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </TableCell>

      {/* Image + Title / Category */}
      <TableCell className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center relative">
            {product.image ? (
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Package size={18} className="text-gray-300" />
            )}
            {isCurated && (
              <div className="absolute top-0.5 right-0.5 w-3 h-3 bg-[#00AAFF] rounded-full border border-white flex items-center justify-center shadow-xs">
                <Star size={7} className="text-white fill-white" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-black text-gray-800 leading-tight truncate max-w-64">
                {product.title}
              </p>
              {isCurated && (
                <span className="shrink-0 px-2 py-0.5 bg-blue-100/70 text-[#00AAFF] text-[9px] font-black rounded-md flex items-center gap-0.5">
                  <Sparkles size={9} /> Featured
                </span>
              )}
            </div>
            {product.category && (
              <p className="text-[10px] text-gray-400 font-bold mt-0.5">
                {product.category}
              </p>
            )}
          </div>
        </div>
      </TableCell>

      {/* Vendor */}
      <TableCell className="px-5 py-4">
        <span className="text-xs font-bold text-gray-600">
          {product.vendor || "—"}
        </span>
      </TableCell>

      {/* Price */}
      <TableCell className="px-5 py-4">
        <div>
          <span className="text-sm font-black text-gray-800">
            {formatPrice(product.price, product.currency)}
          </span>
          {product.compareAtPrice && (
            <span className="block text-[10px] text-gray-400 line-through">
              {formatPrice(product.compareAtPrice, product.currency)}
            </span>
          )}
        </div>
      </TableCell>

      {/* Stock Status */}
      <TableCell className="px-5 py-4">
        <span
          className={cn(
            "px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider border",
            getStockStyle(product.stockStatus)
          )}
        >
          {product.stockStatus}
        </span>
      </TableCell>

      {/* Inventory */}
      <TableCell className="px-5 py-4">
        <span className="text-sm font-black text-gray-700">
          {product.inventory}
        </span>
      </TableCell>

      {/* APP CURATION STATUS COLUMN */}
      <TableCell className="px-5 py-4">
        {isCurated ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-blue-500 to-[#00AAFF] text-white rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm shadow-blue-200">
            <Sparkles size={11} />
            Featured on App
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-50 text-gray-400 border border-gray-200/60 rounded-full text-[10px] font-bold uppercase tracking-wider">
            Not Featured
          </span>
        )}
      </TableCell>

      {/* ACTIONS COLUMN */}
      <TableCell className="px-5 py-4">
        <div className="flex items-center gap-2">
          {/* Feature / Remove Toggle Button */}
          <button
            type="button"
            disabled={toggling}
            onClick={() => onToggle(product)}
            title={isCurated ? "Click to remove from App feed" : "Click to feature on App feed"}
            className={cn(
              "h-9 px-3 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 border active:scale-95 cursor-pointer shadow-xs",
              toggling && "opacity-50 cursor-wait",
              isCurated
                ? "bg-blue-50 text-[#00AAFF] border-blue-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                : "bg-white text-gray-600 border-gray-200 hover:border-[#00AAFF] hover:text-[#00AAFF] hover:bg-blue-50/50"
            )}
          >
            {toggling ? (
              <Loader2 size={13} className="animate-spin" />
            ) : isCurated ? (
              <>
                <CheckCircle2 size={13} className="shrink-0 text-[#00AAFF]" />
                <span>Featured</span>
              </>
            ) : (
              <>
                <Star size={13} className="shrink-0 text-gray-400" />
                <span>+ Feature</span>
              </>
            )}
          </button>

          {/* Quick View Button */}
          <button
            type="button"
            onClick={() => onView(product)}
            title="View Details"
            className="w-9 h-9 rounded-xl border border-gray-200/80 bg-white flex items-center justify-center text-gray-400 hover:text-[#00AAFF] hover:border-[#00AAFF]/40 hover:bg-blue-50/50 transition-all cursor-pointer"
          >
            <Eye size={15} />
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
};

/* ═══════════════════════════════════════════════════════════════
   MAIN PAGE — Shopify Product Curation
   ═══════════════════════════════════════════════════════════════ */
const ShopifyCurationPage = () => {
  /* ── Search & Filters ──────────────────────────────────── */
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [vendorFilter, setVendorFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [isFeaturedFilter, setIsFeaturedFilter] = useState(false);

  /* ── Cursor Pagination ──────────────────────────────────── */
  const [cursorHistory, setCursorHistory] = useState<string[]>([]);

  const currentCursor =
    cursorHistory.length > 0
      ? cursorHistory[cursorHistory.length - 1]
      : undefined;

  const canGoPrev = cursorHistory.length > 0;

  /* ── View Modal State ──────────────────────────────────── */
  const [viewModalProduct, setViewModalProduct] =
    useState<ShopifyProduct | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  /* ── Toggling Product IDs ─────────────────────────────── */
  const [togglingIds, setTogglingIds] = useState<Set<number>>(new Set());

  /* ── Local Bulk Selection State ─────────────────────────── */
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const handleSelectToggle = useCallback((productId: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  }, []);

  /* ── Debounce search ───────────────────────────────────── */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  /* ── Pagination calculations ────────────────────────────── */
  const pageNumber = cursorHistory.length + 1;

  /* ── Queries ────────────────────────────────────────────── */
  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
    isFetching: productsFetching,
    refetch: refetchProducts,
  } = useGetShopifyProductsQuery({
    page: pageNumber,
    page_info:
      currentCursor && !currentCursor.startsWith("page_")
        ? currentCursor
        : undefined,
    limit: DEFAULT_PAGE_LIMIT,
    isFeatured: isFeaturedFilter ? true : undefined,
    searchTerm: debouncedSearch || undefined,
    search: debouncedSearch || undefined,
    vendor: vendorFilter === "All" ? undefined : vendorFilter,
    brand: vendorFilter === "All" ? undefined : vendorFilter,
    category: categoryFilter === "All" ? undefined : categoryFilter,
    product_type: categoryFilter === "All" ? undefined : categoryFilter,
  });

  const [toggleProductSelection] =
    useToggleProductSelectionMutation();
  const [bulkSelectProducts, { isLoading: bulkSaving }] =
    useBulkSelectProductsMutation();

  /* ── Derived Data ───────────────────────────────────────── */
  const products: ShopifyProduct[] = productsData?.data?.result ?? [];
  const rawProducts = products;
  const cursorMeta = productsData?.data?.meta;

  // Total products on page / filter
  const totalPageProductsCount =
    cursorMeta?.totalPageProducts ??
    cursorMeta?.stats?.totalPageProducts ??
    cursorMeta?.count ??
    rawProducts.length;

  const hasNextPage =
    (!!cursorMeta?.next_page_info && cursorMeta.next_page_info.trim() !== "") ||
    totalPageProductsCount > pageNumber * DEFAULT_PAGE_LIMIT ||
    (products.length === DEFAULT_PAGE_LIMIT &&
      totalPageProductsCount >
        (cursorHistory.length * DEFAULT_PAGE_LIMIT + products.length));

  // Backend total counts
  const totalCuratedCount =
    cursorMeta?.totalFeatured ??
    cursorMeta?.stats?.totalFeatured ??
    rawProducts.filter((p) => p.isSelected).length;

  const productCount = cursorMeta?.count ?? totalPageProductsCount;

  // Unique vendors
  const vendors = useMemo(() => {
    const vSet = new Set(
      rawProducts.map((p) => p.vendor).filter(Boolean)
    );
    return ["All", ...Array.from(vSet).sort()];
  }, [rawProducts]);

  // Unique categories
  const categories = useMemo(() => {
    const tSet = new Set(
      rawProducts.map((p) => p.category).filter(Boolean)
    );
    return ["All", ...Array.from(tSet).sort()];
  }, [rawProducts]);

  const selectedCount = selectedIds.size;
  const allOnPageSelected =
    products.length > 0 &&
    products.every((p) => selectedIds.has(p.id));

  const handleSelectAll = useCallback(() => {
    const allIds = products.map((p) => p.id);
    if (allOnPageSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        allIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        allIds.forEach((id) => next.add(id));
        return next;
      });
    }
  }, [products, allOnPageSelected]);

  /* ── Handlers ──────────────────────────────────────────── */

  const handleToggle = useCallback(
    async (product: ShopifyProduct) => {
      setTogglingIds((prev) => new Set(prev).add(product.id));

      try {
        const res = await toggleProductSelection({
          productId: product.id,
        }).unwrap();

        toast.success(
          res.message ||
            `Product ${
              res.data.isCurated ? "featured on" : "removed from"
            } App feed.`
        );

        refetchProducts();

      } catch (err: any) {
        toast.error(
          err?.data?.message ||
            "Failed to toggle product selection."
        );
      } finally {
        setTogglingIds((prev) => {
          const next = new Set(prev);
          next.delete(product.id);
          return next;
        });
      }
    },
    [toggleProductSelection, refetchProducts]
  );

  const handleSaveAll = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) {
      toast.warning("No products selected.");
      return;
    }
    try {
      const res = await bulkSelectProducts({
        productIds: ids,
      }).unwrap();
      toast.success(
        res.message || "Products curated successfully."
      );
      setSelectedIds(new Set());
      refetchProducts();
    } catch (err: any) {
      toast.error(
        err?.data?.message || "Failed to save curated products."
      );
    }
  };

  const handleRefresh = () => {
    refetchProducts();
    toast.success("Products refreshed.");
  };

  const handleView = useCallback((product: ShopifyProduct) => {
    setViewModalProduct(product);
    setViewModalOpen(true);
  }, []);

  const goNextPage = useCallback(() => {
    const hasValidCursor =
      cursorMeta?.next_page_info && cursorMeta.next_page_info.trim() !== "";

    const nextCursor = hasValidCursor
      ? cursorMeta!.next_page_info!
      : `page_${cursorHistory.length + 2}`;

    setCursorHistory((prev) => [...prev, nextCursor]);
  }, [cursorMeta, cursorHistory.length]);

  const goPrevPage = useCallback(() => {
    setCursorHistory((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    setCursorHistory([]);
  }, [debouncedSearch, vendorFilter, categoryFilter, isFeaturedFilter]);

  return (
    <div className="pb-24 animate-in fade-in duration-500 relative min-h-screen">
      {/* ═══ Header ═══ */}
      <header className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-[#00AAFF] to-blue-700 rounded-2xl text-white shadow-lg shadow-blue-200">
              <Store size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                Product Curation
              </h1>
              <p className="text-xs text-gray-400 font-medium mt-0.5">
                Curate and feature Shopify products on the mobile app home feed.
              </p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className="h-11 px-5 border border-gray-200/80 rounded-xl flex items-center gap-2 bg-white font-bold text-xs uppercase tracking-wider text-gray-600 hover:bg-gray-50 transition-all shadow-xs active:scale-95 cursor-pointer self-start md:self-auto"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </header>

      {/* ═══ Top Summary KPI Stat Cards ═══ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-5 rounded-[22px] border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
              Total Page Products
            </p>
            <p className="text-2xl font-black text-gray-800">
              {totalPageProductsCount}
            </p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-[#00AAFF] rounded-2xl flex items-center justify-center">
            <Layers size={22} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-[22px] border border-blue-100/70 shadow-xs flex items-center justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 rounded-full blur-xl pointer-events-none" />
          <div>
            <p className="text-[10px] font-black text-[#00AAFF] uppercase tracking-wider mb-1 flex items-center gap-1">
              <Sparkles size={12} /> Featured on App Feed
            </p>
            <p className="text-2xl font-black text-gray-900">
              {totalCuratedCount} <span className="text-xs font-bold text-gray-400">items</span>
            </p>
          </div>
          <div className="w-12 h-12 bg-gradient-to-br from-[#00AAFF] to-blue-600 text-white rounded-2xl flex items-center justify-center shadow-md shadow-blue-200">
            <Star size={22} className="fill-white" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-[22px] border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">
              Selected for Bulk Save
            </p>
            <p className="text-2xl font-black text-gray-800">
              {selectedCount} <span className="text-xs font-bold text-gray-400">selected</span>
            </p>
          </div>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Save size={22} />
          </div>
        </div>
      </div>

      {/* ═══ Filter Bar & Curation Tabs ═══ */}
      <div className="bg-white p-4 rounded-[24px] border border-gray-100 mb-6 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 shadow-xs">
        {/* Search by title */}
        <div className="relative w-full max-w-sm">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"
            size={18}
          />
          <input
            type="text"
            placeholder="Search products by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 h-11 bg-[#F8FAFF] rounded-xl text-sm border-none focus:ring-2 focus:ring-blue-100 outline-none font-bold text-gray-700"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>



        <div className="flex items-center gap-3 flex-wrap">
          {/* Is Featured Toggle Switch */}
          <button
            type="button"
            onClick={() => setIsFeaturedFilter((prev) => !prev)}
            className={cn(
              "h-11 px-4 border rounded-xl flex items-center gap-2.5 font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer select-none",
              isFeaturedFilter
                ? "border-[#00AAFF] bg-[#00AAFF] text-white shadow-md shadow-blue-200"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            )}
            title={
              isFeaturedFilter
                ? "Showing featured products only"
                : "Filter by featured products"
            }
          >
            <Sparkles
              size={14}
              className={cn(
                "transition-transform duration-200",
                isFeaturedFilter ? "text-white scale-110" : "text-amber-500"
              )}
            />
            <span>Featured Only</span>
            {/* Toggle switch pill */}
            <div
              className={cn(
                "w-8 h-4 rounded-full p-0.5 transition-colors relative ml-1",
                isFeaturedFilter ? "bg-white/30" : "bg-gray-200"
              )}
            >
              <div
                className={cn(
                  "w-3 h-3 rounded-full transition-transform duration-200 shadow-sm",
                  isFeaturedFilter
                    ? "translate-x-4 bg-white"
                    : "translate-x-0 bg-white"
                )}
              />
            </div>
          </button>

          {/* Vendor Combobox */}
          <ComboboxFilter
            label="Vendors"
            options={vendors}
            selected={vendorFilter}
            onChange={(v) => setVendorFilter(v)}
          />

          {/* Product Category Combobox */}
          <ComboboxFilter
            label="Categories"
            options={categories}
            selected={categoryFilter}
            onChange={(v) => setCategoryFilter(v)}
          />
        </div>
      </div>

      {/* ═══ Products Table ═══ */}
      <div className="bg-white rounded-[28px] border border-gray-100 overflow-hidden shadow-xs">
        <Table>
          <TableHeader className="bg-[#F0F8FF]">
            <TableRow className="border-b border-blue-100/60">
              <TableHead className="px-5 py-4 w-12">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className={cn(
                    "w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0 active:scale-90 cursor-pointer",
                    allOnPageSelected
                      ? "bg-[#00AAFF] border-[#00AAFF] text-white"
                      : "border-gray-300 hover:border-[#00AAFF] text-transparent"
                  )}
                  title={
                    allOnPageSelected
                      ? "Deselect all on this page"
                      : "Select all on this page"
                  }
                >
                  {allOnPageSelected && (
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M2.5 6L5 8.5L9.5 3.5"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </TableHead>
              <TableHead className="px-5 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">
                Product
              </TableHead>
              <TableHead className="px-5 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">
                Vendor
              </TableHead>
              <TableHead className="px-5 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">
                Price
              </TableHead>
              <TableHead className="px-5 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">
                Stock Status
              </TableHead>
              <TableHead className="px-5 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">
                Inventory
              </TableHead>
              <TableHead className="px-5 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">
                App Status
              </TableHead>
              <TableHead className="px-5 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {productsLoading ? (
              <TableRow>
                <td colSpan={8} className="text-center py-20">
                  <Loader2
                    className="animate-spin inline mr-2 text-[#00AAFF]"
                    size={22}
                  />
                  <span className="font-bold text-gray-400">
                    Loading products...
                  </span>
                </td>
              </TableRow>
            ) : productsError ? (
              <TableRow>
                <td colSpan={8} className="text-center py-16">
                  <div className="flex flex-col items-center gap-3">
                    <p className="text-base font-black text-gray-600">
                      Failed to load products.
                    </p>
                    <button
                      onClick={() => refetchProducts()}
                      className="h-10 px-6 bg-[#00AAFF] text-white rounded-xl font-bold text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                </td>
              </TableRow>
            ) : products.length === 0 ? (
              <TableRow>
                <td colSpan={8} className="text-center py-20">
                  <div className="flex flex-col items-center gap-2">
                    <Package size={36} className="text-gray-300" />
                    <p className="text-lg font-black text-gray-500">
                      No products found
                    </p>
                    <p className="text-sm text-gray-400 font-medium">
                      {debouncedSearch ||
                      vendorFilter !== "All" ||
                      categoryFilter !== "All" ||
                      isFeaturedFilter
                        ? "Try adjusting your search or filters."
                        : "No products available."}
                    </p>
                  </div>
                </td>
              </TableRow>
            ) : (
              products.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  onToggle={handleToggle}
                  onView={handleView}
                  toggling={togglingIds.has(product.id)}
                  isSelected={selectedIds.has(product.id)}
                  onSelectToggle={handleSelectToggle}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* ═══ Cursor / Page Pagination ═══ */}
      {productCount > 0 && (
        <div className="mt-5 flex justify-between items-center bg-white px-6 py-4 rounded-2xl border border-gray-100 shadow-xs">
          <p className="text-xs font-bold text-gray-400">
            Showing <span className="text-gray-700 font-black">{products.length}</span> of{" "}
            <span className="text-gray-700 font-black">{totalPageProductsCount}</span> products
            {cursorHistory.length > 0 && (
              <span className="text-gray-400 ml-1 font-medium">
                · Page {cursorHistory.length + 1}
              </span>
            )}
          </p>
          <div className="flex gap-2">
            <button
              disabled={!canGoPrev}
              onClick={goPrevPage}
              className="w-10 h-10 flex items-center justify-center rounded-xl border text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-all active:scale-95 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              disabled={!hasNextPage || productsFetching}
              onClick={goNextPage}
              className="w-10 h-10 flex items-center justify-center rounded-xl border text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-all active:scale-95 cursor-pointer"
            >
              {productsFetching ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>
          </div>
        </div>
      )}

      {/* ═══ Floating Save Bar ═══ */}
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 transition-all duration-300 pointer-events-none",
          selectedCount > 0
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0"
        )}
      >
        <div className="bg-white/90 backdrop-blur-xl border-t border-gray-200/80 shadow-2xl shadow-blue-500/10 px-8 py-4 pointer-events-auto">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-[#00AAFF] text-white rounded-xl shadow-md shadow-blue-200">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <p className="text-sm font-black text-gray-800">
                  {selectedCount} product
                  {selectedCount !== 1 ? "s" : ""} selected
                </p>
                <p className="text-[10px] text-gray-400 font-bold">
                  Click Save All to feature selected products on the mobile app home feed
                </p>
              </div>
            </div>
            <button
              onClick={handleSaveAll}
              disabled={bulkSaving}
              className="h-12 px-8 bg-[#00AAFF] text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 active:scale-95 shadow-lg shadow-blue-200 hover:bg-[#0099e6] cursor-pointer"
            >
              {bulkSaving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              Save All Selected
            </button>
          </div>
        </div>
      </div>

      {/* ═══ Product Detail Modal ═══ */}
      <ProductDetailModal
        product={viewModalProduct}
        open={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
      />
    </div>
  );
};

export default ShopifyCurationPage;
