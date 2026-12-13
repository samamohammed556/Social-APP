import type { AxiosError } from "axios";
import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import Avatar from "../Components/Avatar";
import FollowButton from "../Components/FollowButton";
import PostCard from "../Components/PostCard";
import { useAuth } from "../Context/AuthContext";
import { GetUserPosts } from "../Services/PostsService";
import { GetUserProfile } from "../Services/UsersService";
import type { Post, PostUser } from "../Types";

export default function UserProfile() {
  const { userId } = useParams<{ userId: string }>();
  const { userId: currentUserId } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<PostUser | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isOwnProfile = Boolean(
    userId && currentUserId && userId === currentUserId,
  );

  const loadUserProfile = useCallback(
    async (silent: boolean = false) => {
      if (!userId || isOwnProfile) {
        return;
      }
      if (!silent) {
        setLoading(true);
      }
      setError("");
      try {
        const [profileRes, postsRes] = await Promise.all([
          GetUserProfile(userId),
          GetUserPosts(userId, 50),
        ]);

        const profileData =
          profileRes.data?.user ??
          profileRes.data ??
          profileRes.user ??
          null;
        setProfile(profileData);

        const initialFollow = Boolean(
          profileRes.isFollowing ??
            profileRes.following ??
            profileRes.data?.isFollowing ??
            profileRes.data?.following ??
            profileData?.isFollowing ??
            false,
        );
        setIsFollowing(initialFollow);

        const rawPosts = Array.isArray(postsRes.data)
          ? postsRes.data
          : (postsRes.data?.posts ?? postsRes.posts ?? []);
        setPosts(Array.isArray(rawPosts) ? rawPosts : []);
      } catch (err) {
        const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
        setError(
          axiosErr.response?.data?.message ||
            axiosErr.response?.data?.error ||
            "Failed to load user profile.",
        );
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [isOwnProfile, userId],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    void loadUserProfile();
  }, [loadUserProfile, userId]);

  if (isOwnProfile) {
    return <Navigate to="/profile" replace />;
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl space-y-4">
        <div className="h-9 w-20 animate-pulse rounded-xl bg-white shadow-sm" />
        <div className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-md">
          <div className="h-44 w-full bg-slate-200 sm:h-52" />
          <div className="mx-4 -mt-10 mb-5 rounded-2xl bg-white p-5 sm:mx-6 sm:-mt-12">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="size-20 rounded-full bg-slate-200 sm:size-24" />
                <div className="space-y-2">
                  <div className="h-6 w-44 rounded-lg bg-slate-200" />
                  <div className="h-4 w-28 rounded-lg bg-slate-200" />
                </div>
              </div>
              <div className="h-10 w-28 rounded-xl bg-slate-200" />
            </div>
          </div>
        </div>
        <div className="h-48 animate-pulse rounded-2xl bg-white shadow-md" />
      </section>
    );
  }

  if (error || !userId) {
    return (
      <section className="mx-auto max-w-6xl space-y-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors duration-200 hover:bg-slate-50 focus:outline-none"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="rounded-2xl bg-white p-8 text-center shadow-md">
          <p className="text-sm font-semibold text-red-600">
            {error || "User not found."}
          </p>
          {userId ? (
            <button
              type="button"
              onClick={() => void loadUserProfile()}
              className="mt-4 h-9 cursor-pointer rounded-xl bg-blue-600 px-4 text-xs font-bold text-white transition-colors duration-200 hover:bg-blue-700"
            >
              Try again
            </button>
          ) : null}
        </div>
      </section>
    );
  }

  const displayName = profile?.name || "Unknown User";
  const username =
    profile?.username ||
    (displayName.toLowerCase().replace(/\s+/g, "") || "user");
  const targetId = profile?._id ?? profile?.id ?? userId;

  return (
    <section className="mx-auto max-w-6xl space-y-4">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors duration-200 hover:bg-slate-50 focus:outline-none"
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </button>

      <div className="overflow-hidden rounded-2xl bg-white shadow-md">
        <div className="h-44 w-full bg-gradient-to-r from-[#0f172a] via-[#1e3a5f] to-[#3b6e9c] sm:h-52">
          {profile?.cover ? (
            <img
              src={profile.cover}
              alt={`${displayName} cover`}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>

        <div className="relative z-10 mx-3 -mt-10 mb-4 flex flex-col gap-4 rounded-2xl bg-white p-4 sm:mx-6 sm:-mt-12 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar
              photo={profile?.photo}
              seed={username}
              alt={displayName}
              className="size-20 ring-4 ring-white shadow-md sm:size-24"
            />
            <div className="min-w-0">
              <h1 className="truncate text-xl font-extrabold text-slate-900 sm:text-2xl">
                {displayName}
              </h1>
              <p className="truncate text-sm font-medium text-slate-500">
                @{username}
              </p>
            </div>
          </div>

          <FollowButton
            userId={targetId}
            initialFollowing={isFollowing}
            size="md"
          />
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl bg-white py-12 text-center shadow-md">
          <p className="text-sm font-medium text-slate-500">No posts yet.</p>
        </div>
      ) : (
        <div>
          {posts.map((post, index) => {
            const postKey = post._id ?? post.id ?? `user-post-${index}`;
            return (
              <PostCard
                key={postKey}
                post={post}
                onChanged={() => void loadUserProfile(true)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
