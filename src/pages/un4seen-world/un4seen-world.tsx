import { useState, useEffect, useRef, type ChangeEvent, type FormEvent } from "react";
import {
  Save,
  Link as LinkIcon,
  Tag,
  Edit2,
  Trash2,
  Image as ImageIcon,
  CloudUpload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  useCreateBrandMutation,
  useDeleteBrandMutation,
  useGetAllBrandsQuery,
  useUpdateBrandMutation,
} from "@/redux/features/brand/brandApi";
import { Un4seenWorldMobilePreview } from "@/components/un4seen-world/Un4seenWorldMobilePreview";

type Brand = {
  _id: string;
  title: string;
  subTitle?: string;
  description?: string;
  discountCode?: string;
  link?: string;
  endDate?: string;
  image?: string;
};

const todayDate = new Date().toISOString().split("T")[0];

const Un4seenWorldPage = () => {
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountCode, setDiscountCode] = useState("");
  const [link, setLink] = useState("");
  const [endDate, setEndDate] = useState(todayDate);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const formRef = useRef<HTMLFormElement | null>(null);

  const { data, isFetching } = useGetAllBrandsQuery({ page, limit: 5 });
  const [createBrand, { isLoading: isCreating }] = useCreateBrandMutation();
  const [updateBrand, { isLoading: isUpdating }] = useUpdateBrandMutation();
  const [deleteBrand] = useDeleteBrandMutation();

  const brands: Brand[] = data?.data?.result ?? [];
  const totalPage = Math.max(1, data?.data?.meta?.totalPage ?? 1);

  useEffect(() => {
    if (data?.data?.meta?.totalPage && page > data.data.meta.totalPage) {
      setPage(data.data.meta.totalPage);
    }
  }, [data?.data?.meta?.totalPage, page]);

  const resetForm = () => {
    setTitle("");
    setSubTitle("");
    setDescription("");
    setDiscountCode("");
    setLink("");
    setEndDate(todayDate);
    setImageFile(null);
    setImagePreview(null);
    setEditingBrandId(null);
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleEditBrand = (brand: Brand) => {
    setEditingBrandId(brand._id);
    setTitle(brand.title ?? "");
    setSubTitle(brand.subTitle ?? "");
    setDescription(brand.description ?? "");
    setDiscountCode(brand.discountCode ?? "");
    setLink(brand.link ?? "");
    setEndDate(brand.endDate ? new Date(brand.endDate).toISOString().split("T")[0] : todayDate);
    setImagePreview(brand.image ?? null);
    setImageFile(null);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeleteBrand = (brandId: string, brandTitle: string) => {
    toast(`Delete ${brandTitle}?`, {
      action: {
        label: "Confirm",
        onClick: async () => {
          await toast.promise(deleteBrand(brandId).unwrap(), {
            loading: "Deleting brand...",
            success: "Brand deleted successfully.",
            error: "Failed to delete brand.",
          });
        },
      },
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || !subTitle.trim() || !description.trim()) {
      toast.error("Please fill in title, subtitle, and description.");
      return;
    }

    const payload = {
      title: title.trim(),
      subTitle: subTitle.trim(),
      description: description.trim(),
      discountCode: discountCode.trim(),
      link: link.trim(),
      endDate: new Date(endDate).toISOString(),
    };

    const formData = new FormData();
    formData.append("data", JSON.stringify(payload));
    if (imageFile) {
      formData.append("image", imageFile);
    }

    if (editingBrandId) {
      await toast.promise(updateBrand({ id: editingBrandId, body: formData }).unwrap(), {
        loading: "Updating brand info...",
        success: "Brand updated successfully.",
        error: "Unable to update brand.",
      });
    } else {
      await toast.promise(createBrand(formData).unwrap(), {
        loading: "Saving Un4seen World brand...",
        success: "Brand saved successfully.",
        error: "Unable to save brand.",
      });
    }

    resetForm();
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <header className="mb-8">
          <h1 className="text-[26px] font-extrabold text-gray-900 tracking-tight">Un4seen World</h1>
          <p className="text-[14px] text-gray-500 font-medium leading-relaxed">
            Manage brands with create, edit, delete, and pagination support.
          </p>
        </header>

        <form ref={formRef} className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                type="text"
                placeholder="Enter title..."
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium text-gray-700 transition-all shadow-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">Sub-title</label>
              <input
                value={subTitle}
                onChange={(e) => setSubTitle(e.target.value)}
                type="text"
                placeholder="Enter sub-title..."
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium text-gray-700 transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter a description for this world offer..."
              className="w-full h-32 p-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium text-gray-700 transition-all resize-none shadow-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
                <Tag size={14} className="text-[#00AAFF]" /> Discount Code
              </label>
              <input
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                type="text"
                placeholder="Enter discount code"
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-semibold text-gray-700 transition-all shadow-sm uppercase"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
                <LinkIcon size={14} className="text-[#00AAFF]" /> Link
              </label>
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                type="url"
                placeholder="https://"
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium text-[#00AAFF] underline underline-offset-4 transition-all shadow-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-bold text-gray-600 transition-all shadow-sm cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
                <ImageIcon size={14} className="text-[#00AAFF]" /> Image
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 cursor-pointer hover:border-[#00AAFF] transition-all">
                <CloudUpload size={18} className="text-[#00AAFF] flex-shrink-0" />
                <span>{imageFile ? imageFile.name : "Choose an image to upload"}</span>
                <input
                  id="un4seen-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>

            {imagePreview && (
              <div className="relative flex-shrink-0">
                <img
                  src={imagePreview}
                  alt="Brand preview"
                  className="h-28 w-28 rounded-2xl object-cover border-2 border-gray-200 shadow-md"
                />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-lg hover:bg-red-600 transition-colors"
                >
                  <X size={14} />
                </button>
                <div className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[10px] font-bold text-center py-1 rounded-b-2xl truncate px-2">
                  {imageFile?.name ?? "Current"}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              disabled={isCreating || isUpdating}
              className="bg-[#00AAFF] hover:bg-[#0099EE] gap-3 h-12 px-10 rounded-xl text-white font-black border-none shadow-lg shadow-blue-400/20 transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={20} />
              {editingBrandId ? "Update Brand Info" : "Save Un4seen World"}
            </Button>
          </div>
        </form>
        </div>

        <div className="xl:col-span-1 hidden xl:block">
          <Un4seenWorldMobilePreview
            title={title}
            subTitle={subTitle}
            description={description}
            discountCode={discountCode}
            imagePreview={imagePreview}
            onFileSelectClick={() => {
               document.getElementById("un4seen-image-upload")?.click();
            }}
            onRemoveImage={() => {
              setImageFile(null);
              setImagePreview(null);
            }}
          />
        </div>
      </div>

      <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Brand Management</h2>
            <p className="text-sm text-gray-500">Review all Un4seen World entries and manage them with edit or delete actions.</p>
          </div>
          <div className="text-sm text-slate-500">Page {page} of {totalPage}</div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-y-3 text-left">
            <thead>
              <tr className="text-xs uppercase tracking-[0.15em] text-slate-500">
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Discount Code</th>
                <th className="px-4 py-3">End Date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {brands.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                    {isFetching ? "Loading brands..." : "No brands found."}
                  </td>
                </tr>
              ) : (
                brands.map((brand) => (
                  <tr key={brand._id} className="rounded-[32px] bg-slate-50 shadow-sm">
                    <td className="px-4 py-4 align-middle">
                      <div className="inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-3xl bg-slate-100">
                        {brand.image ? (
                          <img src={brand.image} alt={brand.title} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-slate-400">No image</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 align-middle">
                      <div className="font-semibold text-slate-900">{brand.title}</div>
                      <div className="text-sm text-slate-500">{brand.subTitle}</div>
                    </td>
                    <td className="px-4 py-4 align-middle text-slate-700">{brand.discountCode ?? "—"}</td>
                    <td className="px-4 py-4 align-middle text-slate-700">{brand.endDate ? new Date(brand.endDate).toLocaleDateString() : "—"}</td>
                    <td className="px-4 py-4 align-middle">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleEditBrand(brand)}
                          className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-[#00AAFF] hover:text-[#00AAFF]"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBrand(brand._id, brand.title)}
                          className="rounded-full border border-slate-200 bg-white p-2 text-red-500 transition hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {brands.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1}
              className={`h-10 w-10 rounded-full text-sm font-semibold transition ${page === 1 ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              Prev
            </button>
            {Array.from({ length: totalPage }, (_, index) => {
              const pageNumber = index + 1;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setPage(pageNumber)}
                  className={`h-10 w-10 rounded-full text-sm font-semibold transition ${page === pageNumber ? "bg-[#00AAFF] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                >
                  {pageNumber}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(totalPage, current + 1))}
              disabled={page === totalPage}
              className={`h-10 w-10 rounded-full text-sm font-semibold transition ${page === totalPage ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Un4seenWorldPage;
