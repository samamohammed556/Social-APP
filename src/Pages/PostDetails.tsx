import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PostCard from "../Components/PostCard";
import { GetSinglePost } from "../Services/PostsService";
import type { Post } from "../Types";

export default function PostDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(id));
  const [notFound, setNotFound] = useState(!id);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;

    const loadPost = async () => {
      try {
        const data = await GetSinglePost(id);
        if (cancelled) {
          return;
        }
        console.log(data);
        const found = data.data?.post ?? data.post ?? data.data ?? null;
        if (found && (found._id || found.id || found.body || found.image)) {
          setPost(found);
          setNotFound(false);
        } else {
          setPost(null);
          setNotFound(true);
        }
      } catch (err) {
        console.log(err);
        if (!cancelled) {
          setPost(null);
          setNotFound(true);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadPost();

    return () => {
      cancelled = true;
    };
  }, [id, refreshKey]);

  return (
    <div className="max-w-3xl mx-auto">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 shadow-sm text-sm font-semibold text-slate-700 flex items-center gap-2 hover:bg-slate-50 mb-4 transition-colors duration-200 cursor-pointer focus:outline-none"
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </button>

      {isLoading ? (
        <div className="bg-white rounded-2xl shadow-md p-4 animate-pulse space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-full bg-slate-200" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 w-1/3 rounded bg-slate-200" />
              <div className="h-2.5 w-1/4 rounded bg-slate-200" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-full rounded bg-slate-200" />
            <div className="h-3 w-4/5 rounded bg-slate-200" />
          </div>
          <div className="h-64 w-full rounded-xl bg-slate-200" />
        </div>
      ) : notFound || !post ? (
        <div className="bg-white rounded-2xl shadow-md p-10 text-center text-sm font-semibold text-slate-500">
          Post not found
        </div>
      ) : (
        <PostCard
          post={post}
          detailed
          onDeleted={() => navigate("/", { replace: true })}
          onChanged={() => setRefreshKey((k) => k + 1)}
        />
      )}
    </div>
  );
}
