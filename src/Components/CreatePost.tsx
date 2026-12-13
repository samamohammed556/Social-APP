import { Spinner } from "@heroui/react";
import { ChevronDown, Globe, Image, Send, Smile, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useAuth } from "../Context/AuthContext";
import { SendPostData, UpdatePostPrivacy } from "../Services/PostsService";
import Avatar from "./Avatar";
import EmojiPicker from "./EmojiPicker";

interface CreatePostProps {
  onPostCreated: () => void;
}

export default function CreatePost({ onPostCreated }: CreatePostProps) {
  const { user } = useAuth();
  const firstName = (user?.name || "User").trim().split(" ")[0] || "User";
  const avatarSeed = user?.username || user?.name || "User";
  const [body, setBody] = useState("");
  const [privacy, setPrivacy] = useState("public");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const emojiButtonRef = useRef<HTMLButtonElement | null>(null);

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
      setBody((prev) => prev + symbol);
      setShowEmojiPicker(false);
      return;
    }
    const start = textarea.selectionStart ?? body.length;
    const end = textarea.selectionEnd ?? body.length;
    const nextBody = body.slice(0, start) + symbol + body.slice(end);
    setBody(nextBody);
    setShowEmojiPicker(false);
    requestAnimationFrame(() => {
      textarea.focus();
      const nextCaret = start + symbol.length;
      textarea.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const isDisabled = (!body.trim() && !selectedImage) || isSubmitting;

  const resetForm = () => {
    setBody("");
    setPrivacy("public");
    handleRemoveImage();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isDisabled) {
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      if (body.trim()) {
        formData.append("body", body.trim());
      }
      if (selectedImage) {
        formData.append("image", selectedImage);
      }
      formData.append("privacy", privacy);
      const res = (await SendPostData(formData)) as {
        data?: { post?: { _id: string; privacy: string } };
      };
      const post = res.data?.post;
      if (post && post.privacy !== privacy) {
        try {
          await UpdatePostPrivacy(post._id, body.trim(), privacy);
        } catch {
          resetForm();
          onPostCreated();
          setErrorMessage(
            "Posted as Public, privacy could not be changed. Change it from the post details page.",
          );
          return;
        }
      }
      resetForm();
      onPostCreated();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Unable to publish post. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-md p-4 mb-4"
    >
      <div className="flex items-center gap-3">
        <Avatar
          photo={user?.photo}
          seed={avatarSeed}
          alt={firstName}
          className="size-9"
        />

        <div>
          <p className="text-sm font-bold text-slate-900">{firstName}</p>
          <div className="relative mt-0.5 inline-flex items-center">
            <Globe
              size={12}
              className="pointer-events-none absolute left-2.5 text-slate-600"
            />
            <select
              value={privacy}
              onChange={(event) => setPrivacy(event.target.value)}
              aria-label="Post privacy"
              className="h-7 appearance-none bg-slate-100 rounded-full pl-7 pr-7 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors duration-200 cursor-pointer focus:outline-none"
            >
              <option value="public">Public</option>
              <option value="following">Followers</option>
              <option value="only_me">Only me</option>
            </select>
            <ChevronDown
              size={12}
              className="pointer-events-none absolute right-2.5 text-slate-600"
            />
          </div>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={`What's on your mind, ${firstName}?`}
        className="mt-2.5 h-34 min-h-34 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none transition-colors duration-200"
      />

      {previewUrl ? (
        <div className="relative mt-2.5 inline-block">
          <img
            src={previewUrl}
            alt="Selected preview"
            className="size-20 rounded-xl object-cover border border-slate-200"
          />
          <button
            type="button"
            onClick={handleRemoveImage}
            aria-label="Remove image"
            className="absolute -top-1.5 -right-1.5 rounded-full bg-slate-800 p-1 text-white hover:bg-slate-900 transition-colors duration-200 cursor-pointer focus:outline-none"
          >
            <X size={12} />
          </button>
        </div>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
          {errorMessage}
        </p>
      ) : null}

      <div className="border-t border-slate-800 my-4" />

      <div className="flex flex-nowrap items-center justify-between gap-2">
        <div className="relative flex flex-nowrap items-center gap-1.5">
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
            className="flex items-center gap-1.5 whitespace-nowrap px-2 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors duration-200 cursor-pointer focus:outline-none"
          >
            <Image size={16} className="text-emerald-600" />
            <span>Photo/video</span>
          </button>
          <button
            ref={emojiButtonRef}
            type="button"
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            className="flex items-center gap-1.5 whitespace-nowrap px-2 py-1.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <Smile size={16} className="text-amber-500" />
            <span>Feeling/activity</span>
          </button>

          {showEmojiPicker ? (
            <div className="absolute top-full left-0 mt-1 z-50">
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
        </div>

        <button
          type="submit"
          disabled={isDisabled}
          className={`h-9 px-4.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl text-sm font-bold text-white transition-colors duration-200 focus:outline-none ${
            !body.trim() && !selectedImage
              ? "bg-blue-300 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 cursor-pointer disabled:opacity-75"
          }`}
        >
          {isSubmitting ? (
            <>
              <Spinner size="sm" color="current" />
              <span>Posting...</span>
            </>
          ) : (
            <>
              <span>Post</span>
              <Send size={15} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}