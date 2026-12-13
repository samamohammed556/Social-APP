import { Dropdown } from "@heroui/react";
import type { AxiosError } from "axios";
import { MoreHorizontal, Pencil, Send, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth } from "../../Context/AuthContext";
import { formatCommentDate } from "../../Utils/formatDate";
import Avatar from "../Avatar";
import UserLink from "../UserLink";
import type { ReplyThreadState } from "./hooks/useReplies";

interface ReplyThreadProps {
  thread: ReplyThreadState;
  postOwnerId?: string;
  onDraftChange: (draft: string) => void;
  onSubmit: () => void;
  onEditReply: (replyId: string, content: string) => Promise<void>;
  onDeleteReply: (replyId: string) => Promise<void>;
}

export default function ReplyThread({
  thread,
  postOwnerId,
  onDraftChange,
  onSubmit,
  onEditReply,
  onDeleteReply,
}: ReplyThreadProps) {
  const { userId: currentUserId } = useAuth();
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyReplyId, setBusyReplyId] = useState<string | null>(null);
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const handleSaveEdit = async (replyId: string) => {
    const trimmed = editContent.trim();
    if (!trimmed || busyReplyId) {
      return;
    }
    setReplyErrors((prev) => {
      const next = { ...prev };
      delete next[replyId];
      return next;
    });
    setBusyReplyId(replyId);
    try {
      await onEditReply(replyId, trimmed);
      setEditingReplyId(null);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setReplyErrors((prev) => ({
        ...prev,
        [replyId]:
          axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Unable to update reply.",
      }));
    } finally {
      setBusyReplyId(null);
    }
  };

  const handleConfirmDelete = async (replyId: string) => {
    if (busyReplyId) {
      return;
    }
    setReplyErrors((prev) => {
      const next = { ...prev };
      delete next[replyId];
      return next;
    });
    setBusyReplyId(replyId);
    try {
      await onDeleteReply(replyId);
      setConfirmDeleteId(null);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setReplyErrors((prev) => ({
        ...prev,
        [replyId]:
          axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Unable to delete reply.",
      }));
    } finally {
      setBusyReplyId(null);
    }
  };

  return (
    <div className="ml-9 mt-2 space-y-2">
      {thread.isLoading ? (
        <div className="flex gap-2 animate-pulse">
          <div className="size-6 rounded-full bg-slate-200" />
          <div className="h-10 w-48 rounded-2xl bg-slate-200" />
        </div>
      ) : null}

      {thread.replies.map((reply) => {
        const isOwn = Boolean(
          currentUserId && reply.user.id && currentUserId === reply.user.id,
        );
        const isPostOwner = Boolean(
          currentUserId && postOwnerId && currentUserId === postOwnerId,
        );
        const canEdit = isOwn;
        const canDelete = isOwn || isPostOwner;
        const isEditing = editingReplyId === reply.id;
        const isConfirming = confirmDeleteId === reply.id;
        const isBusy = busyReplyId === reply.id;
        const replyError = replyErrors[reply.id];

        return (
          <div key={reply.id} className="space-y-1">
            <div className="flex items-start gap-2">
              <UserLink
                userId={reply.user.id}
                username={reply.user.username}
                className="shrink-0"
              >
                <Avatar
                  photo={reply.user.photo}
                  seed={reply.user.username || reply.user.name}
                  alt={reply.user.name}
                  className="size-6"
                />
              </UserLink>

              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-1">
                  <div className="bg-slate-100 rounded-2xl px-3 py-1.5 inline-block max-w-full">
                    <UserLink
                      userId={reply.user.id}
                      username={reply.user.username}
                      className="inline-block hover:underline"
                    >
                      <p className="text-xs font-bold text-slate-900">
                        {reply.user.name}
                      </p>
                    </UserLink>
                    <p className="text-[11px] text-slate-500">
                      <UserLink
                        userId={reply.user.id}
                        username={reply.user.username}
                        className="hover:underline"
                      >
                        <span>@{reply.user.username}</span>
                      </UserLink>{" "}
                      · {formatCommentDate(reply.createdAt)}
                    </p>

                    {isEditing ? (
                      <div className="mt-1.5 space-y-1.5 min-w-48">
                        <textarea
                          value={editContent}
                          onChange={(event) => setEditContent(event.target.value)}
                          disabled={isBusy}
                          rows={2}
                          className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none disabled:opacity-60"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleSaveEdit(reply.id)}
                            disabled={!editContent.trim() || isBusy}
                            className="h-6 px-2.5 rounded-lg bg-blue-600 text-[11px] font-bold text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200 focus:outline-none"
                          >
                            {isBusy ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingReplyId(null)}
                            disabled={isBusy}
                            className="h-6 px-2.5 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200 focus:outline-none"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p
                        dir="auto"
                        className="text-sm text-slate-800 whitespace-pre-wrap break-words"
                      >
                        {reply.content}
                      </p>
                    )}
                  </div>

                  {canEdit || canDelete ? (
                    <Dropdown>
                      <Dropdown.Trigger
                        aria-label="Reply options"
                        isDisabled={isBusy}
                        className="mt-1 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors duration-200 cursor-pointer focus:outline-none"
                      >
                        <MoreHorizontal size={13} />
                      </Dropdown.Trigger>

                      <Dropdown.Popover placement="bottom end">
                        <Dropdown.Menu
                          onAction={(key) => {
                            if (key === "edit") {
                              setConfirmDeleteId(null);
                              setEditContent(reply.content);
                              setEditingReplyId(reply.id);
                              return;
                            }
                            if (key === "delete") {
                              setEditingReplyId(null);
                              setConfirmDeleteId(reply.id);
                            }
                          }}
                        >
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

                {isConfirming ? (
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1 text-xs">
                    <span className="font-medium text-red-700">
                      Delete this reply?
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleConfirmDelete(reply.id)}
                      disabled={isBusy}
                      className="h-6 px-2 rounded-lg bg-red-600 text-[11px] font-bold text-white hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200 focus:outline-none"
                    >
                      {isBusy ? "Deleting..." : "Delete"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      disabled={isBusy}
                      className="h-6 px-2 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200 focus:outline-none"
                    >
                      Cancel
                    </button>
                  </div>
                ) : null}

                {replyError ? (
                  <p className="mt-1 text-xs text-red-600">{replyError}</p>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}

      {thread.error ? (
        <p className="text-xs text-red-600">{thread.error}</p>
      ) : null}

      <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={thread.draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder="Write a reply..."
          className="h-8 flex-1 rounded-full bg-slate-100 px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600 transition-colors duration-200"
        />
        <button
          type="submit"
          disabled={!thread.draft.trim() || thread.isSubmitting}
          aria-label="Send reply"
          className={`size-8 rounded-full flex items-center justify-center text-white transition-colors duration-200 focus:outline-none ${
            !thread.draft.trim() || thread.isSubmitting
              ? "bg-blue-300 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
          }`}
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  );
}
