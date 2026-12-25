import React, { useEffect, useState, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading1, Heading2, Heading3, List, ListOrdered, Quote,
  Undo, Redo, RemoveFormatting, Type, Loader2, Save, AlertTriangle, FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const MAX_CHAR_LIMIT = 50000;

interface PolicyEditorProps {
  title: string;
  description: string;
  initialContent?: string;
  isFetching: boolean;
  isSaving: boolean;
  onSave: (content: string) => Promise<void>;
  dataKey: string;
}

export const PolicyEditor: React.FC<PolicyEditorProps> = ({
  title,
  description,
  initialContent,
  isFetching,
  isSaving,
  onSave,
}) => {
  const [content, setContent] = useState("");
  const isInitializedRef = useRef(false);

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: "",
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
    onSelectionUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm focus:outline-none min-h-[420px] p-8 max-w-none text-gray-700 leading-relaxed",
      },
    },
  });

  // Populate editor when initialContent becomes available (only ONCE on load)
  useEffect(() => {
    if (initialContent !== undefined && editor && !isInitializedRef.current) {
      editor.commands.setContent(initialContent || "");
      setContent(editor.getHTML());
      isInitializedRef.current = true;
    }
  }, [initialContent, editor]);

  // Live text character count (or HTML length)
  const textCharCount = editor ? editor.getText().length : 0;
  const htmlCharCount = content.length;
  // Display text character count in UI, check limit against max
  const charCount = textCharCount;
  const isOverLimit = htmlCharCount > MAX_CHAR_LIMIT || textCharCount > MAX_CHAR_LIMIT;
  const isNearLimit = charCount > MAX_CHAR_LIMIT * 0.9 && !isOverLimit;

  const handleSave = async () => {
    if (!editor || isOverLimit) return;
    const htmlContent = editor.getHTML();
    try {
      await onSave(htmlContent);
      // Reset initialization flag so newly saved backend data re-syncs if needed
      isInitializedRef.current = false;
      toast.success(`${title} updated successfully!`);
    } catch (err: any) {
      console.error("Save error:", err);
      toast.error(err?.data?.message || err?.message || `Failed to update ${title}`);
    }
  };

  if (isFetching) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse p-4">
        <div className="space-y-2">
          <div className="h-8 w-64 bg-gray-200 rounded-lg"></div>
          <div className="h-4 w-96 bg-gray-100 rounded-md"></div>
        </div>
        <div className="bg-white rounded-[32px] border border-gray-100 shadow-xl overflow-hidden p-6 space-y-4">
          <div className="h-10 bg-gray-100 rounded-xl w-full"></div>
          <div className="space-y-3 pt-4">
            <div className="h-4 bg-gray-100 rounded w-5/6"></div>
            <div className="h-4 bg-gray-100 rounded w-4/6"></div>
            <div className="h-4 bg-gray-100 rounded w-3/4"></div>
            <div className="h-4 bg-gray-100 rounded w-full"></div>
            <div className="h-4 bg-gray-100 rounded w-2/3"></div>
          </div>
          <div className="flex justify-center items-center py-8">
            <Loader2 className="animate-spin text-[#00AAFF]" size={36} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 text-[#00AAFF] rounded-xl">
              <FileText size={22} />
            </div>
            <h1 className="text-2xl font-black text-gray-800 tracking-tight">{title}</h1>
          </div>
          <p className="text-sm text-gray-400 font-medium mt-1">{description}</p>
        </div>

        {/* Live Character Count Pill */}
        <div
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border shadow-xs self-start md:self-auto",
            isOverLimit
              ? "bg-red-50 text-red-600 border-red-200 animate-bounce"
              : isNearLimit
              ? "bg-amber-50 text-amber-600 border-amber-200"
              : "bg-blue-50/70 text-[#00AAFF] border-blue-100"
          )}
        >
          {isOverLimit && <AlertTriangle size={14} />}
          <span>
            {charCount.toLocaleString()} / {MAX_CHAR_LIMIT.toLocaleString()} chars
          </span>
        </div>
      </header>

      {/* Editor Container */}
      <div className="bg-white rounded-[28px] border border-gray-100 shadow-xl overflow-hidden transition-all focus-within:ring-2 focus-within:ring-[#00AAFF]/30">
        {/* Rich Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5 p-3 border-b border-gray-100 bg-[#F8FAFF]">
          <ToolbarButton
            onClick={() => editor?.chain().focus().setParagraph().run()}
            active={editor?.isActive("paragraph")}
            icon={<Type size={16} />}
            title="Paragraph"
          />
          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
            active={editor?.isActive("heading", { level: 1 })}
            icon={<Heading1 size={16} />}
            title="Heading 1"
          />
          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            active={editor?.isActive("heading", { level: 2 })}
            icon={<Heading2 size={16} />}
            title="Heading 2"
          />
          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
            active={editor?.isActive("heading", { level: 3 })}
            icon={<Heading3 size={16} />}
            title="Heading 3"
          />

          <Divider />

          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleBold().run()}
            active={editor?.isActive("bold")}
            icon={<Bold size={16} />}
            title="Bold"
          />
          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            active={editor?.isActive("italic")}
            icon={<Italic size={16} />}
            title="Italic"
          />
          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
            active={editor?.isActive("underline")}
            icon={<UnderlineIcon size={16} />}
            title="Underline"
          />
          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleStrike().run()}
            active={editor?.isActive("strike")}
            icon={<Strikethrough size={16} />}
            title="Strikethrough"
          />

          <Divider />

          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            active={editor?.isActive("bulletList")}
            icon={<List size={16} />}
            title="Bullet List"
          />
          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            active={editor?.isActive("orderedList")}
            icon={<ListOrdered size={16} />}
            title="Numbered List"
          />
          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            active={editor?.isActive("blockquote")}
            icon={<Quote size={16} />}
            title="Blockquote"
          />

          <Divider />

          <ToolbarButton
            onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
            icon={<RemoveFormatting size={16} />}
            title="Clear Formatting"
          />

          <div className="ml-auto flex items-center gap-1">
            <ToolbarButton
              onClick={() => editor?.chain().focus().undo().run()}
              disabled={!editor?.can().undo()}
              icon={<Undo size={16} />}
              title="Undo"
            />
            <ToolbarButton
              onClick={() => editor?.chain().focus().redo().run()}
              disabled={!editor?.can().redo()}
              icon={<Redo size={16} />}
              title="Redo"
            />
          </div>
        </div>

        {/* Editor Body */}
        <div className="bg-white min-h-[420px] relative">
          <EditorContent editor={editor} className="cursor-text focus:outline-none" />
        </div>

        {/* Editor Footer Info Bar */}
        <div className="bg-[#F8FAFF] px-6 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
          <span>Format: Rich Text / HTML</span>
          <span className={cn(isOverLimit && "text-red-500 font-bold")}>
            {isOverLimit
              ? `Exceeded limit by ${(charCount - MAX_CHAR_LIMIT).toLocaleString()} characters!`
              : `${(MAX_CHAR_LIMIT - charCount).toLocaleString()} characters remaining`}
          </span>
        </div>
      </div>

      {/* Validation Warning Alert */}
      {isOverLimit && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-700 text-sm font-semibold animate-in fade-in">
          <AlertTriangle className="shrink-0" size={20} />
          <span>
            Content length exceeds the maximum limit of 50,000 characters. Please reduce text to save changes.
          </span>
        </div>
      )}

      {/* Save Button */}
      <Button
        onClick={handleSave}
        disabled={isSaving || isOverLimit}
        className="w-full bg-[#00AAFF] hover:bg-[#0099EE] h-14 rounded-2xl font-black text-sm border-none shadow-lg shadow-blue-400/20 active:scale-[0.99] transition-all mt-6 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isSaving ? (
          <div className="flex items-center gap-2">
            <Loader2 className="animate-spin" size={20} />
            <span>SAVING CHANGES...</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 tracking-wider uppercase">
            <Save size={18} />
            <span>SAVE & PUBLISH CHANGES</span>
          </div>
        )}
      </Button>
    </div>
  );
};

const ToolbarButton: React.FC<{
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  icon: React.ReactNode;
  title: string;
}> = ({ onClick, active, disabled, icon, title }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={cn(
      "p-2 rounded-xl transition-all flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-200/60 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer",
      active && "bg-[#00AAFF] text-white hover:bg-[#00AAFF] hover:text-white shadow-sm"
    )}
  >
    {icon}
  </button>
);

const Divider = () => <div className="w-px h-5 bg-gray-200 mx-1" />;
