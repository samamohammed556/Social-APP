import CommentComposer from "./CommentComposer";
import CommentItem from "./CommentItem";
import ReplyThread from "./ReplyThread";
import { useComments, type SortOption } from "./hooks/useComments";
import { useReplies } from "./hooks/useReplies";

interface CommentsSectionProps {
  postId: string;
  postOwnerId?: string;
  onCountChange: (count: number) => void;
  autoFocus?: boolean;
}

export default function CommentsSection({
  postId,
  postOwnerId,
  onCountChange,
  autoFocus = false,
}: CommentsSectionProps) {
  const {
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
  } = useComments(postId, onCountChange);

  const {
    replyThreads,
    toggleReplies,
    updateDraft,
    submitReply,
    updateReply,
    deleteReply,
  } = useReplies(postId, incrementRepliesCount, decrementRepliesCount);

  return (
    <div className="p-3 border-t border-slate-200">
      <div className="rounded-xl border border-slate-200 bg-white px-3 h-13 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-900">Comments</span>
          <span className="flex items-center justify-center rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold h-5 px-2">
            {badgeCount}
          </span>
        </div>

        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as SortOption)}
          aria-label="Sort comments"
          className="h-9 rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none cursor-pointer transition-colors duration-200"
        >
          <option value="Most relevant">Most relevant</option>
          <option value="Newest">Newest</option>
        </select>
      </div>

      {isLoading ? (
        <div className="mt-3 space-y-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex gap-2.5 animate-pulse">
              <div className="size-7 shrink-0 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-1.5">
                <div className="h-14 w-2/3 rounded-2xl bg-slate-200" />
                <div className="h-3 w-32 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <p className="mt-3 text-xs text-red-600">{loadError}</p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {sortedComments.map((comment) => {
            const thread = replyThreads[comment.id];
            return (
              <CommentItem
                key={comment.id}
                comment={comment}
                postOwnerId={postOwnerId}
                onToggleLike={(id) => void toggleLike(id)}
                onToggleReplies={(id) => void toggleReplies(id)}
                onEdit={updateComment}
                onDelete={deleteComment}
              >
                {thread?.isOpen ? (
                  <ReplyThread
                    thread={thread}
                    postOwnerId={postOwnerId}
                    onDraftChange={(draft) => updateDraft(comment.id, draft)}
                    onSubmit={() => void submitReply(comment.id)}
                    onEditReply={(replyId, content) =>
                      updateReply(comment.id, replyId, content)
                    }
                    onDeleteReply={(replyId) => deleteReply(comment.id, replyId)}
                  />
                ) : null}
              </CommentItem>
            );
          })}
        </div>
      )}

      {!isLoading && hasMore ? (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={() => void loadMoreComments()}
            disabled={isLoadingMore}
            className="rounded-full border border-slate-200 bg-white h-8 px-4 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-60"
          >
            {isLoadingMore ? "Loading..." : "View more comments"}
          </button>
        </div>
      ) : null}

      <CommentComposer
        isSubmitting={isSubmitting}
        submitError={submitError}
        autoFocus={autoFocus}
        onSubmit={createComment}
      />
    </div>
  );
}
