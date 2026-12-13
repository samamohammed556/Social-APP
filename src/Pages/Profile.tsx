import type { AxiosError } from "axios";
import {
  Bookmark,
  Camera,
  FileText,
  Mail,
  Trash2,
  Users,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import Avatar from "../Components/Avatar";
import PostCard from "../Components/PostCard";
import { useAuth } from "../Context/AuthContext";
import { GetSavedPosts, GetUserPosts } from "../Services/PostsService";
import { GetProfileData, UploadProfilePhoto } from "../Services/UsersService";
import type { Post, PostUser } from "../Types";

type ProfileTab = "posts" | "saved";

function resizeImageFile(file: File, maxWidth: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = () => reject(new Error("Failed to decode image"));
      img.src = typeof reader.result === "string" ? reader.result : "";
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export default function Profile() {
  const { user, userId, updateUser } = useAuth();
  const [profile, setProfile] = useState<PostUser | null>(null);
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<ProfileTab>("posts");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [coverPhoto, setCoverPhoto] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const resolvedUserId = profile?._id ?? profile?.id ?? userId ?? "";

  useEffect(() => {
    if (!resolvedUserId) {
      setCoverPhoto(null);
      return;
    }
    setCoverPhoto(localStorage.getItem("cover_" + resolvedUserId));
  }, [resolvedUserId]);

  const loadProfilePage = useCallback(
    async (silent: boolean = false) => {
      if (!silent) {
        setLoading(true);
      }
      setError("");
      try {
        const profileRes = await GetProfileData();
        const profileData =
          profileRes.data?.user ??
          profileRes.data ??
          profileRes.user ??
          null;
        setProfile(profileData);

        const targetId =
          profileData?._id ?? profileData?.id ?? userId ?? "";

        const [postsRes, savedRes] = await Promise.all([
          targetId ? GetUserPosts(targetId, 50) : Promise.resolve(null),
          GetSavedPosts(),
        ]);

        const rawMyPosts = postsRes
          ? Array.isArray(postsRes.data)
            ? postsRes.data
            : (postsRes.data?.posts ?? postsRes.posts ?? [])
          : [];

        const rawSavedPosts =
          savedRes.data?.bookmarks ??
          savedRes.bookmarks ??
          savedRes.data?.posts ??
          savedRes.posts ??
          [];

        setMyPosts(Array.isArray(rawMyPosts) ? rawMyPosts : []);
        setSavedPosts(Array.isArray(rawSavedPosts) ? rawSavedPosts : []);
      } catch (err) {
        const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
        setError(
          axiosErr.response?.data?.message ||
            axiosErr.response?.data?.error ||
            "Failed to load profile.",
        );
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [userId],
  );

  useEffect(() => {
    void loadProfilePage();
  }, [loadProfilePage]);

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    setActionError("");
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("photo", file);
      const res = await UploadProfilePhoto(formData);
      let nextPhoto =
        res.photo ??
        res.data?.photo ??
        res.user?.photo ??
        res.data?.user?.photo;

      if (!nextPhoto) {
        const refreshed = await GetProfileData();
        const refreshedUser =
          refreshed.data?.user ?? refreshed.data ?? refreshed.user;
        nextPhoto = refreshedUser?.photo;
        if (refreshedUser) {
          setProfile(refreshedUser);
        }
      }

      if (nextPhoto) {
        setProfile((prev) =>
          prev ? { ...prev, photo: nextPhoto } : { photo: nextPhoto },
        );
        updateUser({ photo: nextPhoto });
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setActionError(
        axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Failed to upload profile photo.",
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCoverChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !resolvedUserId) {
      return;
    }
    setActionError("");
    try {
      const resized = await resizeImageFile(file, 1200);
      localStorage.setItem("cover_" + resolvedUserId, resized);
      setCoverPhoto(resized);
    } catch {
      setActionError("Failed to save cover image.");
    }
  };

  const handleRemoveCover = () => {
    if (!resolvedUserId) {
      return;
    }
    localStorage.removeItem("cover_" + resolvedUserId);
    setCoverPhoto(null);
  };

  const handleBookmarkChange = (changedPost: Post, isSaved: boolean) => {
    const changedId = changedPost._id ?? changedPost.id ?? "";
    setMyPosts((prev) =>
      prev.map((item) =>
        (item._id ?? item.id) === changedId
          ? { ...item, bookmarked: isSaved, isBookmarked: isSaved }
          : item,
      ),
    );
    if (isSaved) {
      setSavedPosts((prev) => {
        if (prev.some((item) => (item._id ?? item.id) === changedId)) {
          return prev;
        }
        return [{ ...changedPost, bookmarked: true, isBookmarked: true }, ...prev];
      });
    } else {
      setSavedPosts((prev) =>
        prev.filter((item) => (item._id ?? item.id) !== changedId),
      );
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl space-y-5">
        <div className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-md">
          <div className="h-44 w-full bg-slate-200 sm:h-52" />
          <div className="p-6 space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="size-24 rounded-full bg-slate-200" />
                <div className="space-y-2">
                  <div className="h-6 w-40 rounded-lg bg-slate-200" />
                  <div className="h-4 w-28 rounded-lg bg-slate-200" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="h-16 w-24 rounded-2xl bg-slate-200" />
                <div className="h-16 w-24 rounded-2xl bg-slate-200" />
                <div className="h-16 w-24 rounded-2xl bg-slate-200" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="h-28 rounded-2xl bg-slate-200 lg:col-span-2" />
              <div className="h-28 rounded-2xl bg-slate-200" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-6xl">
        <div className="rounded-2xl bg-white p-8 text-center shadow-md">
          <p className="text-sm font-semibold text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadProfilePage()}
            className="mt-4 h-9 cursor-pointer rounded-xl bg-blue-600 px-4 text-xs font-bold text-white transition-colors duration-200 hover:bg-blue-700"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  const displayName = profile?.name || user?.name || "User";
  const username = profile?.username || user?.username || "";
  const profilePhoto = profile?.photo ?? user?.photo ?? "";
  const avatarSeed = username || displayName;
  const followersCount =
    profile?.followersCount ?? profile?.followers?.length ?? 0;
  const followingCount =
    profile?.followingCount ?? profile?.following?.length ?? 0;
  const bookmarksCount =
    profile?.bookmarksCount ?? profile?.bookmarks?.length ?? savedPosts.length;

  const displayedPosts = activeTab === "posts" ? myPosts : savedPosts;

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div className="overflow-hidden rounded-2xl bg-white shadow-md">
        <div className="relative h-44 w-full bg-gradient-to-r from-[#0f172a] via-[#1e3a5f] to-[#3b6e9c] sm:h-52">
          {coverPhoto ? (
            <img
              src={coverPhoto}
              alt="Profile cover"
              className="h-full w-full object-cover"
            />
          ) : null}

          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverChange}
            className="hidden"
          />

          <div className="absolute right-3 top-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="flex h-8 cursor-pointer items-center gap-1.5 rounded-xl bg-black/45 px-3 text-xs font-semibold text-white backdrop-blur-sm transition-colors duration-200 hover:bg-black/65"
            >
              <Camera size={14} />
              <span>{coverPhoto ? "Change cover" : "Add cover"}</span>
            </button>
            {coverPhoto ? (
              <button
                type="button"
                onClick={handleRemoveCover}
                aria-label="Remove cover"
                className="flex size-8 cursor-pointer items-center justify-center rounded-xl bg-black/45 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-black/65"
              >
                <Trash2 size={14} />
              </button>
            ) : null}
          </div>
        </div>

        <div className="relative z-10 mx-3 -mt-10 mb-4 rounded-2xl bg-white p-4 sm:mx-6 sm:-mt-12 sm:mb-6 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                <Avatar
                  photo={profilePhoto}
                  seed={avatarSeed}
                  alt={displayName}
                  className="size-24 ring-4 ring-white shadow-md sm:size-28"
                />
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => photoInputRef.current?.click()}
                  aria-label="Change profile photo"
                  className="absolute bottom-0 right-0 flex size-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Camera size={15} />
                </button>
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {displayName}
                </h1>
                {username ? (
                  <p className="truncate text-sm font-medium text-slate-500 sm:text-base">
                    @{username}
                  </p>
                ) : null}
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
                  <Users size={14} />
                  <span>Route Posts member</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center sm:min-w-[112px] sm:px-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
                  Followers
                </p>
                <p className="mt-1 text-lg font-extrabold text-slate-900 sm:text-2xl">
                  {followersCount}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center sm:min-w-[112px] sm:px-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
                  Following
                </p>
                <p className="mt-1 text-lg font-extrabold text-slate-900 sm:text-2xl">
                  {followingCount}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center sm:min-w-[112px] sm:px-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
                  Bookmarks
                </p>
                <p className="mt-1 text-lg font-extrabold text-slate-900 sm:text-2xl">
                  {bookmarksCount}
                </p>
              </div>
            </div>
          </div>

          {actionError ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-600">
              {actionError}
            </div>
          ) : null}

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-2">
              <h2 className="mb-3 text-sm font-bold text-slate-900">About</h2>
              {profile?.email ? (
                <div className="flex items-center gap-2 text-xs text-slate-600 sm:text-sm">
                  <Mail size={15} className="shrink-0 text-slate-400" />
                  <span className="truncate">{profile.email}</span>
                </div>
              ) : null}
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-600 sm:text-sm">
                <Users size={15} className="shrink-0 text-slate-400" />
                <span>Active on Route Posts</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  My Posts
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {myPosts.length}
                </p>
              </div>
              <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  Saved Posts
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {savedPosts.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-2.5 shadow-md">
        <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("posts")}
            className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors duration-200 ${
              activeTab === "posts"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileText size={15} />
            <span>My Posts</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("saved")}
            className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors duration-200 ${
              activeTab === "saved"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Bookmark size={15} />
            <span>Saved</span>
          </button>
        </div>

        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-50 px-2 text-xs font-bold text-blue-600">
          {displayedPosts.length}
        </span>
      </div>

      {displayedPosts.length === 0 ? (
        <div className="rounded-2xl bg-white py-12 text-center shadow-md">
          <p className="text-sm font-medium text-slate-500">
            {activeTab === "posts"
              ? "No posts yet."
              : "No saved posts yet."}
          </p>
        </div>
      ) : (
        <div>
          {displayedPosts.map((post, index) => {
            const postKey = post._id ?? post.id ?? `${activeTab}-${index}`;
            return (
              <PostCard
                key={postKey}
                post={post}
                onChanged={() => void loadProfilePage(true)}
                onBookmarkChange={handleBookmarkChange}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
