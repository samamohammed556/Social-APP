import { Spinner } from "@heroui/react";
import type { AxiosError } from "axios";
import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { UpdatePost } from "../Services/PostsService";
import type { Post } from "../Types";

interface EditPostModalProps {
  post: Post;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (updatedBody: string, updatedImage: string) => void;
}

export default function EditPostModal({
  post,
  isOpen,
  onClose,
  onSaved,
}: EditPostModalProps) {
  const [body, setBody] = useState(post.body ?? "");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setBody(post.body ?? "");
    setSelectedImage(null);
    setErrorMessage(null);
    setPreviewUrl((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev);
      }
      return null;
    });
  }, [isOpen, post.body]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const postId = post._id ?? post.id ?? "";
  const displayedImage = previewUrl ?? (post.image || "");
  const isSaveDisabled = (!body.trim() && !displayedImage) || isSubmitting;

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!postId || isSaveDisabled) {
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("body", body.trim());
      if (selectedImage) {
        formData.append("image", selectedImage);
      }
      const response = await UpdatePost(postId, formData);
      const updated =
        response.data?.post ?? response.post ?? response.data ?? null;
      const nextBody = updated?.body ?? body.trim();
      const nextImage = updated?.image ?? displayedImage;
      onSaved(nextBody, nextImage);
      onClose();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setErrorMessage(
        axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Unable to update post. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/50"
    >
      <div className="w-full max-w-140 mx-4 rounded-2xl bg-white shadow-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-base font-bold text-slate-900">Edit post</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close edit modal"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4">
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Write something..."
            className="h-28 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 placeholder:text-slate-400 resize-none focus:border-blue-600 focus:bg-white focus:outline-none transition-colors duration-200"
          />

          {errorMessage ? (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errorMessage}
            </p>
          ) : null}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />

          {displayedImage ? (
            <div className="mt-3 space-y-2">
              <img
                src={displayedImage}
                alt="Post attachment"
                className="rounded-xl max-h-52 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors duration-200 focus:outline-none disabled:opacity-50"
              >
                <ImagePlus size={14} />
                <span>Change photo</span>
              </button>
            </div>
          ) : (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors duration-200 focus:outline-none disabled:opacity-50"
              >
                <ImagePlus size={14} />
                <span>Add photo</span>
              </button>
            </div>
          )}
        </div>

        <div className="px-4 py-3 border-t border-slate-200 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-9 px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaveDisabled}
            className="h-9 px-4 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Spinner size="sm" color="current" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
