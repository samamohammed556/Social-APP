import { Image, Send, Smile, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { useAuth } from "../../Context/AuthContext";
import Avatar from "../Avatar";
import EmojiPicker from "../EmojiPicker";

interface CommentComposerProps {
  isSubmitting: boolean;
  submitError: string | null;
  autoFocus?: boolean;
  onSubmit: (
    content: string,
    selectedImage: File | null,
    previewUrl: string | null,
  ) => Promise<boolean>;
}

export default function CommentComposer({
  isSubmitting,
  submitError,
  autoFocus = false,
  onSubmit,
}: CommentComposerProps) {
  const { user } = useAuth();
  const firstName = (user?.name || "User").trim().split(" ")[0] || "User";
  const avatarSeed = user?.username || user?.name || "User";

  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const emojiButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (autoFocus) {
      textareaRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleEmojiSelect = (symbol: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setContent((prev) => prev + symbol);
      setShowEmojiPicker(false);
      return;
    }
    const start = textarea.selectionStart ?? content.length;
    const end = textarea.selectionEnd ?? content.length;
    const nextContent = content.slice(0, start) + symbol + content.slice(end);
    setContent(nextContent);
    setShowEmojiPicker(false);
    requestAnimationFrame(() => {
      textarea.focus();
      const nextCaret = start + symbol.length;
      textarea.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleSend = async () => {
    const succeeded = await onSubmit(content, selectedImage, previewUrl);
    if (succeeded) {
      setContent("");
      handleRemoveImage();
    }
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.ctrlKey && event.key === "Enter") {
      event.preventDefault();
      void handleSend();
    }
  };

  const isSendDisabled = (!content.trim() && !selectedImage) || isSubmitting;

  return (
    <div className="mt-3 flex gap-2.5 items-start">
      <Avatar
        photo={user?.photo}
        seed={avatarSeed}
        alt={firstName}
        className="size-7"
      />

      <div className="flex-1 min-w-0">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 focus-within:border-blue-600 focus-within:bg-white transition-colors duration-200">
          <textarea
            ref={textareaRef}
            rows={2}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            onKeyDown={handleComposerKeyDown}
            placeholder={`Comment as ${firstName}...`}
            className="w-full resize-none border-0 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />

          {previewUrl ? (
            <div className="relative mt-2 inline-block">
              <img
                src={previewUrl}
                alt="Comment preview"
                className="size-16 rounded-xl object-cover border border-slate-200"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                aria-label="Remove image"
                className="absolute -top-1.5 -right-1.5 rounded-full bg-slate-800 p-0.5 text-white hover:bg-slate-900 transition-colors duration-200 cursor-pointer focus:outline-none"
              >
                <X size={12} />
              </button>
            </div>
          ) : null}

          <div className="mt-2 relative flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Add image to comment"
                className="p-1 text-slate-500 hover:text-emerald-600 transition-colors duration-200 cursor-pointer focus:outline-none"
              >
                <Image size={16} />
              </button>
              <button
                ref={emojiButtonRef}
                type="button"
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                aria-label="Add emoji to comment"
                className="p-1 text-slate-500 hover:text-amber-500 transition-colors duration-200 cursor-pointer focus:outline-none"
              >
                <Smile size={16} />
              </button>
            </div>

            {showEmojiPicker ? (
              <div className="absolute bottom-full left-0 mb-2 z-50">
                <EmojiPicker
                  triggerRef={emojiButtonRef}
                  onSelect={handleEmojiSelect}
                  onClose={() => {
                    setShowEmojiPicker(false);
                    textareaRef.current?.focus();
                  }}
                />
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => void handleSend()}
              disabled={isSendDisabled}
              aria-label="Send comment"
              className={`size-8 rounded-full flex items-center justify-center text-white transition-colors duration-200 focus:outline-none ${
                isSendDisabled
                  ? "bg-blue-300 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
              }`}
            >
              <Send size={14} />
            </button>
          </div>
        </div>

        {submitError ? (
          <p role="alert" className="mt-1.5 text-xs text-red-600">
            {submitError}
          </p>
        ) : null}
      </div>
    </div>
  );
}
