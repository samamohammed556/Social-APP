import { Spinner } from "@heroui/react";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { SharePost } from "../Services/PostsService";
import type { Post } from "../Types";
import Avatar from "./Avatar";
import UserLink from "./UserLink";

interface ShareModalProps {
  post: Post;
  isOpen: boolean;
  onClose: () => void;
  onShared: (createdPost: Post) => void;
}

export default function ShareModal({
  post,
  isOpen,
  onClose,
  onShared,
}: ShareModalProps) {
  const { user } = useAuth();
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
  const authorName = post.user?.name ?? "Unknown User";
  const authorUsername =
    post.user?.username ?? authorName.toLowerCase().replace(/\s+/g, "");

  const handleShare = async () => {
    if (!postId || isSubmitting) {
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const response = await SharePost(postId, body.trim());
      console.log(response);
      const rawCreated =
        response.data?.post ?? response.post ?? response.data ?? null;
      const createdId =
        rawCreated?._id ?? rawCreated?.id ?? `shared-${Date.now()}`;
      const sharedPostCard: Post = {
        _id: createdId,
        id: createdId,
        body: rawCreated?.body ?? body.trim(),
        image: rawCreated?.image ?? "",
        createdAt: rawCreated?.createdAt ?? new Date().toISOString(),
        user: {
          name: rawCreated?.user?.name ?? user?.name ?? "User",
          username: rawCreated?.user?.username ?? user?.username ?? "user",
          photo: rawCreated?.user?.photo ?? user?.photo ?? "",
        },
        likesCount: rawCreated?.likesCount ?? 0,
        sharesCount: rawCreated?.sharesCount ?? 0,
        commentsCount: rawCreated?.commentsCount ?? 0,
        topComment: null,
        isShare: true,
        sharedPost: rawCreated?.sharedPost ?? post,
      };
      setBody("");
      onClose();
      onShared(sharedPostCard);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Unable to share post. Please try again.";
      setErrorMessage(message);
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
      <div className="w-full max-w-140 rounded-2xl bg-white shadow-xl mx-4 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-base font-bold text-slate-900">Share post</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close share modal"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4">
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Say something about this..."
            className="w-full h-19 rounded-xl border border-slate-200 p-3 text-sm text-slate-800 placeholder:text-slate-400 resize-none focus:border-blue-600 focus:outline-none transition-colors duration-200"
          />

          {errorMessage ? (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {errorMessage}
            </p>
          ) : null}

          <div className="mt-3 rounded-xl border border-slate-200 p-3">
            <UserLink
              userId={post.user?._id ?? post.user?.id}
              username={authorUsername}
              className="flex items-center gap-2.5 group"
            >
              <Avatar
                photo={post.user?.photo}
                seed={authorUsername}
                alt={authorName}
                className="size-8"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate group-hover:underline">
                  {authorName}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  @{authorUsername}
                </p>
              </div>
            </UserLink>

            {post.body ? (
              <p className="mt-2 text-xs text-slate-700 whitespace-pre-wrap">
                {post.body}
              </p>
            ) : null}

            {post.image ? (
              <img
                src={post.image}
                alt="Post preview"
                className="mt-2 rounded-lg w-full max-h-52 object-cover"
              />
            ) : null}
          </div>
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
            onClick={handleShare}
            disabled={isSubmitting}
            className="h-9 px-4 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Spinner size="sm" color="current" />
                <span>Sharing...</span>
              </>
            ) : (
              <span>Share now</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
