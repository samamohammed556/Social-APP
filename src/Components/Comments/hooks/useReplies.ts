import { useCallback, useState } from "react";
import { useAuth } from "../../../Context/AuthContext";
import {
  CreateReply,
  DeleteComment,
  GetReplies,
  UpdateComment,
} from "../../../Services/CommentsService";
import type { RawComment, Reply } from "../../../Types";

export interface ReplyThreadState {
  isOpen: boolean;
  isLoading: boolean;
  isLoaded: boolean;
  replies: Reply[];
  draft: string;
  isSubmitting: boolean;
  error: string | null;
}

function mapRawReply(item: RawComment, index: number): Reply {
  const creator = item.commentCreator ?? item.user;
  const name = creator?.name ?? "Unknown User";
  const username =
    creator?.username ?? (name.toLowerCase().replace(/\s+/g, "") || "user");
  return {
    id: item._id ?? item.id ?? `reply-${index}-${item.createdAt ?? ""}`,
    content: item.content ?? item.body ?? "",
    createdAt: item.createdAt ?? "",
    user: {
      id: creator?._id ?? creator?.id ?? "",
      name,
      username,
      photo: creator?.photo ?? "",
    },
  };
}

export function useReplies(
  postId: string,
  onReplyAdded: (commentId: string) => void,
  onReplyDeleted: (commentId: string) => void,
) {
  const { user } = useAuth();
  const firstName = (user?.name || "User").trim().split(" ")[0] || "User";
  const [replyThreads, setReplyThreads] = useState<
    Record<string, ReplyThreadState>
  >({});

  const toggleReplies = useCallback(
    async (commentId: string) => {
      const existing = replyThreads[commentId];
      if (existing?.isOpen) {
        setReplyThreads((prev) => ({
          ...prev,
          [commentId]: { ...prev[commentId], isOpen: false },
        }));
        return;
      }

      if (existing?.isLoaded) {
        setReplyThreads((prev) => ({
          ...prev,
          [commentId]: { ...prev[commentId], isOpen: true },
        }));
        return;
      }

      setReplyThreads((prev) => ({
        ...prev,
        [commentId]: {
          isOpen: true,
          isLoading: true,
          isLoaded: false,
          replies: [],
          draft: "",
          isSubmitting: false,
          error: null,
        },
      }));

      try {
        const data = await GetReplies(postId, commentId);
        console.log(data);
        const rawList = data.data?.replies ?? data.replies ?? [];
        const mapped = Array.isArray(rawList) ? rawList.map(mapRawReply) : [];
        setReplyThreads((prev) => ({
          ...prev,
          [commentId]: {
            ...prev[commentId],
            isLoading: false,
            isLoaded: true,
            replies: mapped,
            error: null,
          },
        }));
      } catch (err) {
        console.log(err);
        setReplyThreads((prev) => ({
          ...prev,
          [commentId]: {
            ...prev[commentId],
            isLoading: false,
            isLoaded: true,
            error: "Unable to load replies.",
          },
        }));
      }
    },
    [postId, replyThreads],
  );

  const updateDraft = useCallback((commentId: string, draft: string) => {
    setReplyThreads((prev) => ({
      ...prev,
      [commentId]: {
        ...prev[commentId],
        draft,
      },
    }));
  }, []);

  const submitReply = useCallback(
    async (commentId: string) => {
      const thread = replyThreads[commentId];
      const trimmed = thread?.draft.trim() ?? "";
      if (!trimmed || thread?.isSubmitting) {
        return;
      }

      setReplyThreads((prev) => ({
        ...prev,
        [commentId]: {
          ...prev[commentId],
          isSubmitting: true,
          error: null,
        },
      }));

      try {
        const data = await CreateReply(postId, commentId, trimmed);
        console.log(data);
        const rawReply = data.data?.reply ?? data.reply ?? data.data;
        const newReply: Reply = rawReply
          ? mapRawReply(rawReply, thread.replies.length)
          : {
              id: `reply-${Date.now()}`,
              content: trimmed,
              createdAt: new Date().toISOString(),
              user: {
                id: user?._id ?? user?.id ?? "",
                name: user?.name || firstName,
                username: user?.username || firstName,
                photo: user?.photo || "",
              },
            };

        setReplyThreads((prev) => ({
          ...prev,
          [commentId]: {
            ...prev[commentId],
            replies: [...prev[commentId].replies, newReply],
            draft: "",
            isSubmitting: false,
          },
        }));

        onReplyAdded(commentId);
      } catch (err) {
        console.log(err);
        setReplyThreads((prev) => ({
          ...prev,
          [commentId]: {
            ...prev[commentId],
            isSubmitting: false,
            error: "Unable to post reply.",
          },
        }));
      }
    },
    [
      firstName,
      onReplyAdded,
      postId,
      replyThreads,
      user,
    ],
  );

  const updateReply = useCallback(
    async (commentId: string, replyId: string, content: string): Promise<void> => {
      const formData = new FormData();
      formData.append("content", content);
      const data = await UpdateComment(postId, replyId, formData);
      const rawUpdated = data.data?.comment ?? data.comment ?? data.data;
      const updatedContent = rawUpdated?.content ?? rawUpdated?.body ?? content;
      setReplyThreads((prev) => {
        const thread = prev[commentId];
        if (!thread) {
          return prev;
        }
        return {
          ...prev,
          [commentId]: {
            ...thread,
            replies: thread.replies.map((item) =>
              item.id === replyId ? { ...item, content: updatedContent } : item,
            ),
          },
        };
      });
    },
    [postId],
  );

  const deleteReply = useCallback(
    async (commentId: string, replyId: string): Promise<void> => {
      await DeleteComment(postId, replyId);
      setReplyThreads((prev) => {
        const thread = prev[commentId];
        if (!thread) {
          return prev;
        }
        return {
          ...prev,
          [commentId]: {
            ...thread,
            replies: thread.replies.filter((item) => item.id !== replyId),
          },
        };
      });
      onReplyDeleted(commentId);
    },
    [onReplyDeleted, postId],
  );

  return {
    replyThreads,
    toggleReplies,
    updateDraft,
    submitReply,
    updateReply,
    deleteReply,
  };
}
