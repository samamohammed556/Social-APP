import { Dropdown } from "@heroui/react";
import type { AxiosError } from "axios";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "../../Context/AuthContext";
import type { Comment } from "../../Types";
import { formatCommentDate } from "../../Utils/formatDate";
import Avatar from "../Avatar";
import UserLink from "../UserLink";

interface CommentItemProps {
  comment: Comment;
  postOwnerId?: string;
  onToggleLike: (commentId: string) => void;
  onToggleReplies: (commentId: string) => void;
  onEdit: (commentId: string, content: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
  children?: ReactNode;
}

export default function CommentItem({
  comment,
  postOwnerId,
  onToggleLike,
  onToggleReplies,
  onEdit,
  onDelete,
  children,
}: CommentItemProps) {
  const { userId: currentUserId } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isOwn = Boolean(
    currentUserId && comment.user.id && currentUserId === comment.user.id,
  );
  const isPostOwner = Boolean(
    currentUserId && postOwnerId && currentUserId === postOwnerId,
  );
  const canEdit = isOwn;
  const canDelete = isOwn || isPostOwner;

  const handleMenuAction = (key: string | number) => {
    setActionError(null);
    if (key === "edit") {
      setEditContent(comment.content);
      setIsConfirmingDelete(false);
      setIsEditing(true);
      return;
    }
    if (key === "delete") {
      setIsEditing(false);
      setIsConfirmingDelete(true);
    }
  };

  const handleSaveEdit = async () => {
    const trimmed = editContent.trim();
    if (!trimmed || isActionLoading) {
      return;
    }
    setActionError(null);
    setIsActionLoading(true);
    try {
      await onEdit(comment.id, trimmed);
      setIsEditing(false);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setActionError(
        axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Unable to update comment.",
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (isActionLoading) {
      return;
    }
    setActionError(null);
    setIsActionLoading(true);
    try {
      await onDelete(comment.id);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setActionError(
        axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Unable to delete comment.",
      );
      setIsActionLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-start gap-2">
        <UserLink
          userId={comment.user.id}
          username={comment.user.username}
          className="shrink-0"
        >
          <Avatar
            photo={comment.user.photo}
            seed={comment.user.username || comment.user.name}
            alt={comment.user.name}
            className="size-7"
          />
        </UserLink>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1">
            <div className="bg-slate-100 rounded-2xl px-3 py-2 inline-block max-w-full">
              <UserLink
                userId={comment.user.id}
                username={comment.user.username}
                className="inline-block hover:underline"
              >
                <p className="text-xs font-bold text-slate-900">
                  {comment.user.name}
                </p>
              </UserLink>
              <p className="text-[11px] text-slate-500">
                <UserLink
                  userId={comment.user.id}
                  username={comment.user.username}
                  className="hover:underline"
                >
                  <span>@{comment.user.username}</span>
                </UserLink>{" "}
                · {formatCommentDate(comment.createdAt)}
              </p>

              {isEditing ? (
                <div className="mt-1.5 space-y-2 min-w-56">
                  <textarea
                    value={editContent}
                    onChange={(event) => setEditContent(event.target.value)}
                    disabled={isActionLoading}
                    rows={2}
                    className="w-full rounded-xl border border-slate-300 bg-white p-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none disabled:opacity-60"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit()}
                      disabled={!editContent.trim() || isActionLoading}
                      className="h-7 px-3 rounded-lg bg-blue-600 text-xs font-bold text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200 focus:outline-none"
                    >
                      {isActionLoading ? "Saving..." : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setActionError(null);
                      }}
                      disabled={isActionLoading}
                      className="h-7 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200 focus:outline-none"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : comment.content ? (
                <p
                  dir="auto"
                  className="text-sm text-slate-800 whitespace-pre-wrap wrap-break-word"
                >
                  {comment.content}
                </p>
              ) : null}

              {comment.image ? (
                <img
                  src={comment.image}
                  alt="Comment attachment"
                  className="mt-1.5 max-h-48 rounded-xl object-cover"
                />
              ) : null}
            </div>

            {canEdit || canDelete ? (
              <Dropdown>
                <Dropdown.Trigger
                  aria-label="Comment options"
                  isDisabled={isActionLoading}
                  className="mt-1 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors duration-200 cursor-pointer focus:outline-none"
                >
                  <MoreHorizontal size={14} />
                </Dropdown.Trigger>

                <Dropdown.Popover placement="bottom end">
                  <Dropdown.Menu onAction={handleMenuAction}>
                    {canEdit ? (
                      <Dropdown.Item id="edit" textValue="Edit">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                          <Pencil size={13} />
                          <span>Edit</span>
                        </div>
                      </Dropdown.Item>
                    ) : null}
                    {canDelete ? (
                      <Dropdown.Item
                        id="delete"
                        textValue="Delete"
                        variant="danger"
                      >
                        <div className="flex items-center gap-2 text-xs font-medium text-red-600">
                          <Trash2 size={13} />
                          <span>Delete</span>
                        </div>
                      </Dropdown.Item>
                    ) : null}
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            ) : null}
          </div>

          {isConfirmingDelete ? (
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
              <span className="font-medium text-red-700">
                Delete this comment?
              </span>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={isActionLoading}
                className="h-6 px-2.5 rounded-lg bg-red-600 text-[11px] font-bold text-white hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200 focus:outline-none"
              >
                {isActionLoading ? "Deleting..." : "Delete"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsConfirmingDelete(false);
                  setActionError(null);
                }}
                disabled={isActionLoading}
                className="h-6 px-2.5 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200 focus:outline-none"
              >
                Cancel
              </button>
            </div>
          ) : null}

          {actionError ? (
            <p className="mt-1 text-xs text-red-600">{actionError}</p>
          ) : null}

          <div className="px-1 mt-0.5 flex items-center gap-3 text-[11px]">
            <span className="text-slate-400">
              {formatCommentDate(comment.createdAt)}
            </span>
            <button
              type="button"
              onClick={() => onToggleLike(comment.id)}
              disabled={isActionLoading}
              className={`font-semibold transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-60 ${
                comment.isLiked
                  ? "text-blue-600"
                  : "text-slate-500 hover:text-blue-600"
              }`}
            >
              Like ({comment.likesCount})
            </button>
            <button
              type="button"
              onClick={() => onToggleReplies(comment.id)}
              disabled={isActionLoading}
              className="text-slate-500 font-semibold hover:text-blue-600 transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-60"
            >
              {comment.repliesCount > 0
                ? `Reply (${comment.repliesCount})`
                : "Reply"}
            </button>
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}
