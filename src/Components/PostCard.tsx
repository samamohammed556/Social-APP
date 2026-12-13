import { Dropdown } from "@heroui/react";
import type { AxiosError } from "axios";
import {
  Bookmark,
  ChevronDown,
  ExternalLink,
  Globe,
  Lock,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Repeat2,
  Share2,
  ThumbsUp,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import {
  BookmarkPost,
  DeletePost,
  UpdatePostPrivacy,
} from "../Services/PostsService";
import type { Post } from "../Types";
import { timeAgo } from "../Utils/timeAgo";
import Avatar from "./Avatar";
import CommentsSection from "./Comments/CommentsSection";
import ConfirmModal from "./ConfirmModal";
import EditPostModal from "./EditPostModal";
import ShareModal from "./ShareModal";
import UserLink from "./UserLink";

interface PostCardProps {
  post: Post;
  onChanged?: () => void;
  onDeleted?: (postId: string) => void;
  onSharedPost?: (sharedPost: Post) => void;
  onBookmarkChange?: (post: Post, isSaved: boolean) => void;
  detailed?: boolean;
}

export default function PostCard({
  post,
  onChanged,
  onDeleted,
  onSharedPost,
  onBookmarkChange,
  detailed = false,
}: PostCardProps) {
  const { user, userId } = useAuth();
  const [liked, setLiked] = useState(false);
  const [localSaved, setLocalSaved] = useState<boolean | null>(null);
  const [localBody, setLocalBody] = useState<string | null>(null);
  const [localImage, setLocalImage] = useState<string | null>(null);
  const [isCommentsOpen, setIsCommentsOpen] = useState(detailed);
  const [autoFocusComments, setAutoFocusComments] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [localCommentsCount, setLocalCommentsCount] = useState<number | null>(
    null,
  );
  const [localSharesCount, setLocalSharesCount] = useState<number | null>(null);
  const [localPrivacy, setLocalPrivacy] = useState<{
    postId: string;
    value: string;
  } | null>(null);
  const [isUpdatingPrivacy, setIsUpdatingPrivacy] = useState(false);
  const [privacyError, setPrivacyError] = useState<string | null>(null);

  const displayBody = localBody ?? post.body ?? "";
  const displayImage = localImage ?? post.image ?? "";

  const isSaved =
    localSaved ?? Boolean(post.bookmarked ?? post.isBookmarked ?? false);
  const commentsCount =
    localCommentsCount ?? post.commentsCount ?? post.comments?.length ?? 0;
  const sharesCount =
    localSharesCount ?? post.sharesCount ?? post.shares?.length ?? 0;

  const postId = post._id ?? post.id ?? "";
  const currentPrivacy =
    localPrivacy?.postId === postId ? localPrivacy.value : post.privacy;
  const normalizedPrivacy = (currentPrivacy ?? "public").toLowerCase();
  const privacyLabel =
    normalizedPrivacy === "following" || normalizedPrivacy === "followers"
      ? "Followers"
      : normalizedPrivacy === "only_me" ||
          normalizedPrivacy === "only me" ||
          normalizedPrivacy === "private"
        ? "Only me"
        : "Public";
  const privacyValue =
    privacyLabel === "Followers"
      ? "following"
      : privacyLabel === "Only me"
        ? "only_me"
        : "public";
  const authorName = post.user?.name ?? "Unknown User";
  const authorUsername =
    post.user?.username ?? authorName.toLowerCase().replace(/\s+/g, "");
  const authorPhoto = post.user?.photo;
  const baseLikesCount = post.likesCount ?? post.likes?.length ?? 0;
  const displayLikesCount = baseLikesCount + (liked ? 1 : 0);

  const sharedPost = post.sharedPost ?? null;
  const sharedPostId = sharedPost?._id ?? sharedPost?.id ?? "";
  const sharedAuthorName = sharedPost?.user?.name ?? "Unknown User";
  const sharedAuthorUsername =
    sharedPost?.user?.username ??
    sharedAuthorName.toLowerCase().replace(/\s+/g, "");

  const topComment = post.topComment ?? null;
  const topCommentUser = topComment?.commentCreator ?? topComment?.user ?? null;
  const topCommentAuthor = topCommentUser?.name ?? "User";
  const topCommentSeed = topCommentUser?.username || topCommentAuthor;
  const topCommentText = topComment?.content ?? topComment?.body ?? "";

  const postUserId = post.user?._id ?? post.user?.id;
  const isOwner = postUserId
    ? Boolean(userId) && String(postUserId) === String(userId)
    : Boolean(
        user?.username &&
          post.user?.username &&
          user.username === post.user.username,
      );

  const handleToggleComments = (focusComposer: boolean) => {
    if (detailed) {
      return;
    }
    setAutoFocusComments(focusComposer);
    setIsCommentsOpen((prev) => !prev);
  };

  const handlePrivacyChange = async (value: string) => {
    if (!postId || isUpdatingPrivacy) {
      return;
    }
    const previous = privacyValue;
    setPrivacyError(null);
    setIsUpdatingPrivacy(true);
    setLocalPrivacy({ postId, value });
    try {
      await UpdatePostPrivacy(postId, displayBody, value);
    } catch (err) {
      console.log(err);
      setLocalPrivacy({ postId, value: previous });
      setPrivacyError("Could not change privacy. Please try again.");
    } finally {
      setIsUpdatingPrivacy(false);
    }
  };

  const handleMenuAction = async (key: string | number) => {
    if (key === "edit") {
      setIsEditOpen(true);
      return;
    }
    if (key === "delete") {
      setDeleteError(null);
      setIsDeleteOpen(true);
      return;
    }
    if (key === "save" && postId) {
      const nextSaved = !isSaved;
      setLocalSaved(nextSaved);
      onBookmarkChange?.(
        { ...post, bookmarked: nextSaved, isBookmarked: nextSaved },
        nextSaved,
      );
      try {
        const res = await BookmarkPost(postId);
        console.log(res);
      } catch (err) {
        console.log(err);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!postId || isDeleting) {
      return;
    }
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await DeletePost(postId);
      setIsDeleteOpen(false);
      onDeleted?.(postId);
      onChanged?.();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setDeleteError(
        axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Unable to delete post. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article className="bg-white rounded-2xl shadow-md overflow-hidden mb-4">
      <div className="p-3.5 flex items-start gap-2.5">
        <UserLink
          userId={post.user?._id ?? post.user?.id}
          username={authorUsername}
          className="shrink-0"
        >
          <Avatar
            photo={authorPhoto}
            seed={authorUsername}
            alt={authorName}
            className="size-8"
          />
        </UserLink>

        <div className="flex-1 min-w-0">
          <UserLink
            userId={post.user?._id ?? post.user?.id}
            username={authorUsername}
            className="inline-block max-w-full hover:underline"
          >
            <p
              className={`${
                detailed ? "text-sm" : "text-xs"
              } font-bold text-slate-900 truncate`}
            >
              {authorName}
            </p>
          </UserLink>
          <div className="flex items-center gap-1 text-[10px] text-slate-500 flex-wrap">
            <UserLink
              userId={post.user?._id ?? post.user?.id}
              username={authorUsername}
              className="hover:underline"
            >
              <span>@{authorUsername}</span>
            </UserLink>
            <span>·</span>
            <Link
              to={`/posts/${postId}`}
              className="hover:underline hover:text-blue-600 cursor-pointer transition-colors duration-200"
            >
              {timeAgo(post.createdAt)}
            </Link>
            <span>·</span>
            {privacyLabel === "Followers" ? (
              <Users size={11} />
            ) : privacyLabel === "Only me" ? (
              <Lock size={11} />
            ) : (
              <Globe size={11} />
            )}
            {detailed && isOwner ? (
              <span className="relative inline-flex items-center">
                <select
                  value={privacyValue}
                  disabled={isUpdatingPrivacy}
                  onChange={(event) =>
                    void handlePrivacyChange(event.target.value)
                  }
                  aria-label="Change post privacy"
                  className="appearance-none rounded-full bg-slate-100 py-0.5 pl-2 pr-5 text-[10px] font-medium text-slate-700 hover:bg-slate-200 cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <option value="public">Public</option>
                  <option value="following">Followers</option>
                  <option value="only_me">Only me</option>
                </select>
                <ChevronDown
                  size={10}
                  className="pointer-events-none absolute right-1.5"
                />
              </span>
            ) : (
              <span>{privacyLabel}</span>
            )}
          </div>
          {privacyError ? (
            <p role="alert" className="mt-1 text-[10px] text-red-600">
              {privacyError}
            </p>
          ) : null}
        </div>

        <Dropdown>
          <Dropdown.Trigger
            aria-label="Post options"
            className="hover:bg-slate-100 rounded-full p-1.5 text-slate-500 transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <MoreHorizontal size={16} />
          </Dropdown.Trigger>

          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu onAction={(key) => void handleMenuAction(key)}>
              {isOwner ? (
                <Dropdown.Item id="edit" textValue="Edit Post">
                  <div className="flex h-8 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-slate-700">
                    <Pencil size={15} />
                    <span>Edit Post</span>
                  </div>
                </Dropdown.Item>
              ) : null}
              {isOwner ? (
                <Dropdown.Item
                  id="delete"
                  textValue="Delete Post"
                  variant="danger"
                >
                  <div className="flex h-8 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-red-600">
                    <Trash2 size={15} />
                    <span>Delete Post</span>
                  </div>
                </Dropdown.Item>
              ) : null}
              {!isOwner ? (
                <Dropdown.Item id="save" textValue="Save post">
                  <div className="flex h-8 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-slate-700">
                    <Bookmark
                      size={15}
                      className={
                        isSaved
                          ? "fill-blue-600 text-blue-600"
                          : "text-slate-600"
                      }
                    />
                    <span>{isSaved ? "Unsave post" : "Save post"}</span>
                  </div>
                </Dropdown.Item>
              ) : null}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>

      {isSaved ? (
        <div className="px-3.5 pb-2.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600">
            <Bookmark size={12} />
            <span>Saved</span>
          </span>
        </div>
      ) : null}

      {displayBody ? (
        <p className="px-3.5 pb-3 text-xs text-slate-800 whitespace-pre-wrap">
          {displayBody}
        </p>
      ) : null}

      {sharedPost ? (
        <div className="mx-3.5 mb-3 rounded-xl border border-slate-200 overflow-hidden bg-slate-50/40">
          <div className="p-3 flex items-center justify-between gap-2">
            <UserLink
              userId={sharedPost.user?._id ?? sharedPost.user?.id}
              username={sharedAuthorUsername}
              className="flex items-center gap-2 min-w-0 group"
            >
              <Avatar
                photo={sharedPost.user?.photo}
                seed={sharedAuthorUsername}
                alt={sharedAuthorName}
                className="size-8"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate group-hover:underline">
                  {sharedAuthorName}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  @{sharedAuthorUsername}
                </p>
              </div>
            </UserLink>

            {sharedPostId ? (
              <Link
                to={`/posts/${sharedPostId}`}
                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline transition-colors duration-200 cursor-pointer"
              >
                <span>Original Post</span>
                <ExternalLink size={12} />
              </Link>
            ) : null}
          </div>

          {sharedPost.body ? (
            <p className="px-3 pb-2.5 text-xs text-slate-800 whitespace-pre-wrap">
              {sharedPost.body}
            </p>
          ) : (
            <p className="px-3 pb-2.5 text-xs text-slate-500">
              Shared post content unavailable.
            </p>
          )}

          {sharedPost.image ? (
            <img
              src={sharedPost.image}
              alt="Shared post attachment"
              className={`w-full object-cover ${detailed ? "" : "max-h-96"}`}
            />
          ) : null}
        </div>
      ) : displayImage ? (
        <img
          src={displayImage}
          alt="Post attachment"
          className={`w-full object-cover ${detailed ? "" : "max-h-96"}`}
        />
      ) : null}

      <div className="px-3.5 py-2 flex justify-between items-center text-[11px] text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-blue-600 text-white">
            <ThumbsUp size={10} />
          </span>
          <span>{displayLikesCount} likes</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Repeat2 size={12} />
            <span>{sharesCount} shares</span>
          </span>
          <button
            type="button"
            onClick={() => handleToggleComments(false)}
            className="hover:underline cursor-pointer transition-colors duration-200 focus:outline-none"
          >
            {commentsCount} comments
          </button>
          <Link
            to={`/posts/${postId}`}
            className="text-blue-600 font-semibold hover:underline transition-colors duration-200 cursor-pointer"
          >
            View details
          </Link>
        </div>
      </div>

      <div className="border-t border-slate-200" />

      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setLiked((prev) => !prev)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[11px] font-semibold hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer focus:outline-none ${
            liked ? "text-blue-600" : "text-slate-600"
          }`}
        >
          <ThumbsUp size={15} className={liked ? "fill-blue-600" : ""} />
          <span>Like</span>
        </button>

        <button
          type="button"
          onClick={() => handleToggleComments(true)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors duration-200 cursor-pointer focus:outline-none"
        >
          <MessageCircle size={15} />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={() => setIsShareOpen(true)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors duration-200 cursor-pointer focus:outline-none"
        >
          <Share2 size={15} />
          <span>Share</span>
        </button>
      </div>

      {!detailed && !isCommentsOpen && topComment && topCommentText ? (
        <div className="px-3.5 pb-3.5">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            TOP COMMENT
          </p>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 flex gap-2">
            <UserLink
              userId={topCommentUser?._id ?? topCommentUser?.id}
              username={topCommentUser?.username}
              className="shrink-0"
            >
              <Avatar
                photo={topCommentUser?.photo}
                seed={topCommentSeed}
                alt={topCommentAuthor}
                className="size-6"
              />
            </UserLink>
            <div className="min-w-0 flex-1">
              <UserLink
                userId={topCommentUser?._id ?? topCommentUser?.id}
                username={topCommentUser?.username}
                className="inline-block hover:underline"
              >
                <p className="text-[11px] font-bold text-slate-900">
                  {topCommentAuthor}
                </p>
              </UserLink>
              <p className="text-[11px] text-slate-700">{topCommentText}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setAutoFocusComments(false);
              setIsCommentsOpen(true);
            }}
            className="mt-1.5 inline-block text-blue-600 font-semibold text-[11px] hover:underline transition-colors duration-200 cursor-pointer focus:outline-none"
          >
            View all comments
          </button>
        </div>
      ) : null}

      {detailed || isCommentsOpen ? (
        <CommentsSection
          postId={postId}
          postOwnerId={post.user?._id ?? post.user?.id ?? ""}
          autoFocus={autoFocusComments}
          onCountChange={setLocalCommentsCount}
        />
      ) : null}

      <ShareModal
        post={{ ...post, body: displayBody, image: displayImage }}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        onShared={(newSharedPost) => {
          setLocalSharesCount(sharesCount + 1);
          onSharedPost?.(newSharedPost);
          onChanged?.();
        }}
      />

      <EditPostModal
        post={{ ...post, body: displayBody, image: displayImage }}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSaved={(updatedBody, updatedImage) => {
          setLocalBody(updatedBody);
          setLocalImage(updatedImage);
          onChanged?.();
        }}
      />

      <ConfirmModal
        isOpen={isDeleteOpen}
        title="Delete post?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </article>
  );
}