import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../../Context/AuthContext";
import {
  CreateComment,
  DeleteComment,
  GetPostComments,
  LikeComment,
  UpdateComment,
} from "../../../Services/CommentsService";
import type { Comment, RawComment } from "../../../Types";

export type SortOption = "Most relevant" | "Newest";

function mapRawComment(item: RawComment, index: number): Comment {
  const creator = item.commentCreator ?? item.user;
  const name = creator?.name ?? "Unknown User";
  const username =
    creator?.username ?? (name.toLowerCase().replace(/\s+/g, "") || "user");
  return {
    id: item._id ?? item.id ?? `comment-${index}-${item.createdAt ?? ""}`,
    content: item.content ?? item.body ?? "",
    image: item.image ?? "",
    createdAt: item.createdAt ?? "",
    likesCount: item.likesCount ?? item.likes?.length ?? 0,
    isLiked: Boolean(item.isLiked),
    repliesCount: item.repliesCount ?? item.replies?.length ?? 0,
    user: {
      id: creator?._id ?? creator?.id ?? "",
      name,
      username,
      photo: creator?.photo ?? "",
    },
  };
}

export function useComments(
  postId: string,
  onCountChange: (count: number) => void,
) {
  const { user } = useAuth();
  const firstName = (user?.name || "User").trim().split(" ")[0] || "User";

  const [comments, setComments] = useState<Comment[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("Most relevant");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const onCountChangeRef = useRef(onCountChange);

  useEffect(() => {
    onCountChangeRef.current = onCountChange;
  }, [onCountChange]);

  useEffect(() => {
    let cancelled = false;

    const loadInitialComments = async () => {
      try {
        const data = await GetPostComments(postId, 1, 10);
        if (cancelled) {
          return;
        }
        console.log(data);
        const rawList = data.data?.comments ?? data.comments ?? [];
        const mapped = Array.isArray(rawList)
          ? rawList.map(mapRawComment)
          : [];
        const reportedTotal =
          data.meta?.pagination?.total ??
          data.data?.total ??
          data.total ??
          mapped.length;
        const resolvedTotal = Math.max(reportedTotal, mapped.length);
        setComments(mapped);
        setTotalCount(resolvedTotal);
        setHasMore(mapped.length >= 10);
        setPage(1);
        onCountChangeRef.current(resolvedTotal);
      } catch (err) {
        console.log(err);
        if (!cancelled) {
          setLoadError("Unable to load comments.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialComments();

    return () => {
      cancelled = true;
    };
  }, [postId]);

  const loadMoreComments = useCallback(async () => {
    if (isLoadingMore || !hasMore) {
      return;
    }
    const nextPage = page + 1;
    setIsLoadingMore(true);
    try {
      const data = await GetPostComments(postId, nextPage, 10);
      console.log(data);
      const rawList = data.data?.comments ?? data.comments ?? [];
      const incoming = Array.isArray(rawList)
        ? rawList.map(mapRawComment)
        : [];
      setComments((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const unique = incoming.filter((item) => !existingIds.has(item.id));
        return [...prev, ...unique];
      });
      setPage(nextPage);
      setHasMore(incoming.length >= 10);
    } catch (err) {
      console.log(err);
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, page, postId]);

  const toggleLike = useCallback(
    async (commentId: string) => {
      const target = comments.find((item) => item.id === commentId);
      if (!target) {
        return;
      }
      const nextLiked = !target.isLiked;
      const nextLikesCount = Math.max(
        0,
        target.likesCount + (nextLiked ? 1 : -1),
      );

      setComments((prev) =>
        prev.map((item) =>
          item.id === commentId
            ? { ...item, isLiked: nextLiked, likesCount: nextLikesCount }
            : item,
        ),
      );

      try {
        const response = await LikeComment(postId, commentId);
        console.log(response);
      } catch (err) {
        console.log(err);
        setComments((prev) =>
          prev.map((item) =>
            item.id === commentId
              ? {
                  ...item,
                  isLiked: target.isLiked,
                  likesCount: target.likesCount,
                }
              : item,
          ),
        );
      }
    },
    [comments, postId],
  );

  const createComment = useCallback(
    async (
      content: string,
      selectedImage: File | null,
      previewUrl: string | null,
    ): Promise<boolean> => {
      if ((!content.trim() && !selectedImage) || isSubmitting) {
        return false;
      }
      setSubmitError(null);
      setIsSubmitting(true);

      try {
        const formData = new FormData();
        if (content.trim()) {
          formData.append("content", content.trim());
        }
        if (selectedImage) {
          formData.append("image", selectedImage);
        }
        const data = await CreateComment(postId, formData);
        console.log(data);
        const rawCreated = data.data?.comment ?? data.comment ?? data.data;
        const newComment: Comment = rawCreated
          ? mapRawComment(rawCreated, 0)
          : {
              id: `comment-${Date.now()}`,
              content: content.trim(),
              image: previewUrl ?? "",
              createdAt: new Date().toISOString(),
              likesCount: 0,
              isLiked: false,
              repliesCount: 0,
              user: {
                id: user?._id ?? user?.id ?? "",
                name: user?.name || firstName,
                username: user?.username || firstName,
                photo: user?.photo || "",
              },
            };

        const nextTotal = Math.max(
          (totalCount ?? comments.length) + 1,
          comments.length + 1,
        );
        setComments((prev) => [newComment, ...prev]);
        setTotalCount(nextTotal);
        onCountChangeRef.current(nextTotal);
        return true;
      } catch (err: unknown) {
        console.log(err);
        const message =
          typeof err === "object" &&
          err !== null &&
          "response" in err &&
          typeof (err as { response?: { data?: { message?: unknown } } })
            .response?.data?.message === "string"
            ? (err as { response: { data: { message: string } } }).response
                .data.message
            : "Unable to post comment. Please try again.";
        setSubmitError(message);
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      comments.length,
      firstName,
      isSubmitting,
      postId,
      totalCount,
      user,
    ],
  );

  const incrementRepliesCount = useCallback((commentId: string) => {
    setComments((prev) =>
      prev.map((item) =>
        item.id === commentId
          ? { ...item, repliesCount: item.repliesCount + 1 }
          : item,
      ),
    );
  }, []);

  const decrementRepliesCount = useCallback((commentId: string) => {
    setComments((prev) =>
      prev.map((item) =>
        item.id === commentId
          ? { ...item, repliesCount: Math.max(0, item.repliesCount - 1) }
          : item,
      ),
    );
  }, []);

  const updateComment = useCallback(
    async (commentId: string, content: string): Promise<void> => {
      const formData = new FormData();
      formData.append("content", content);
      const data = await UpdateComment(postId, commentId, formData);
      const rawUpdated = data.data?.comment ?? data.comment ?? data.data;
      const updatedContent = rawUpdated?.content ?? rawUpdated?.body ?? content;
      setComments((prev) =>
        prev.map((item) =>
          item.id === commentId ? { ...item, content: updatedContent } : item,
        ),
      );
    },
    [postId],
  );

  const deleteComment = useCallback(
    async (commentId: string): Promise<void> => {
      await DeleteComment(postId, commentId);
      const nextTotal = Math.max(
        0,
        (totalCount ?? comments.length) - 1,
      );
      setComments((prev) => prev.filter((item) => item.id !== commentId));
      setTotalCount(nextTotal);
      onCountChangeRef.current(nextTotal);
    },
    [comments.length, postId, totalCount],
  );

  const sortedComments = useMemo(() => {
    return [...comments].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime() || 0;
      const timeB = new Date(b.createdAt).getTime() || 0;
      if (sortBy === "Most relevant") {
        if (b.likesCount !== a.likesCount) {
          return b.likesCount - a.likesCount;
        }
      }
      return timeB - timeA;
    });
  }, [comments, sortBy]);

  const badgeCount = totalCount ?? comments.length;

  return {
    sortedComments,
    badgeCount,
    sortBy,
    setSortBy,
    hasMore,
    isLoading,
    isLoadingMore,
    loadError,
    isSubmitting,
    submitError,
    loadMoreComments,
    toggleLike,
    createComment,
    updateComment,
    deleteComment,
    incrementRepliesCount,
    decrementRepliesCount,
  };
}
