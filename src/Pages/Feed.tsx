import { useCallback, useEffect, useRef, useState } from "react";
import CreatePost from "../Components/CreatePost";
import PostCard from "../Components/PostCard";
import Sidebar, { type SidebarTab } from "../Components/Sidebar";
import SuggestionsSidebar from "../Components/SuggestionsSidebar";
import { useAuth } from "../Context/AuthContext";
import {
  GetAllPosts,
  GetFeedData,
  GetSavedPosts,
  GetUserPosts,
} from "../Services/PostsService";
import type { FeedApiResponse, Post } from "../Types";

const SAVED_POSTS_KEY = "savedPosts";

function readStoredSavedPosts(): Post[] {
  const raw = localStorage.getItem(SAVED_POSTS_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as Post[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapPost(item: Post): Post {
  return {
    _id: item._id,
    id: item.id,
    body: item.body ?? "",
    image: item.image ?? "",
    createdAt: item.createdAt ?? "",
    user: {
      _id: item.user?._id,
      id: item.user?.id,
      name: item.user?.name ?? "Unknown User",
      username: item.user?.username ?? "user",
      photo: item.user?.photo ?? "",
    },
    likesCount: item.likesCount ?? item.likes?.length ?? 0,
    sharesCount: item.sharesCount ?? item.shares?.length ?? 0,
    commentsCount: item.commentsCount ?? item.comments?.length ?? 0,
    topComment: item.topComment ?? null,
    isShare: Boolean(item.isShare),
    sharedPost: item.sharedPost ?? null,
    bookmarked: Boolean(item.bookmarked ?? item.isBookmarked),
    isBookmarked: Boolean(item.bookmarked ?? item.isBookmarked),
  };
}

function arePostsEqual(prev: Post[], next: Post[]): boolean {
  if (prev.length !== next.length) {
    return false;
  }
  for (let i = 0; i < prev.length; i++) {
    const a = prev[i];
    const b = next[i];
    if (
      (a._id ?? a.id) !== (b._id ?? b.id) ||
      a.likesCount !== b.likesCount ||
      a.sharesCount !== b.sharesCount ||
      a.commentsCount !== b.commentsCount ||
      a.body !== b.body ||
      a.image !== b.image ||
      a.bookmarked !== b.bookmarked
    ) {
      return false;
    }
  }
  return true;
}

export default function Feed() {
  const { userId } = useAuth();
  const [activeTab, setActiveTab] = useState<SidebarTab>("Feed");
  const [posts, setPosts] = useState<Post[]>([]);
  const [savedPosts, setSavedPosts] = useState<Post[]>(() =>
    readStoredSavedPosts(),
  );
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const sharedPostsRef = useRef<Post[]>([]);
  const isFetchingRef = useRef(false);
  const requestIdRef = useRef(0);
  const loggedTabsRef = useRef<Set<SidebarTab>>(new Set());

  const updateSavedPosts = (updater: (prev: Post[]) => Post[]) => {
    setSavedPosts((prev) => {
      const next = updater(prev);
      localStorage.setItem(SAVED_POSTS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const fetchTabPosts = useCallback(
    async (tab: SidebarTab, silent: boolean) => {
      if (tab === "Saved") {
        try {
          const data = await GetSavedPosts();
          if (!loggedTabsRef.current.has(tab)) {
            loggedTabsRef.current.add(tab);
            console.log(data);
          }
          const rawList =
            data.data?.posts ??
            data.data?.bookmarks ??
            data.posts ??
            data.bookmarks ??
            [];
          const apiSaved = Array.isArray(rawList)
            ? rawList.map((item) => mapPost({ ...item, bookmarked: true }))
            : [];
          if (apiSaved.length > 0) {
            const currentSaved = readStoredSavedPosts();
            const apiIds = new Set(apiSaved.map((item) => item._id ?? item.id));
            const localOnly = currentSaved.filter(
              (item) => !apiIds.has(item._id ?? item.id),
            );
            const merged = [...apiSaved, ...localOnly];
            localStorage.setItem(SAVED_POSTS_KEY, JSON.stringify(merged));
            setSavedPosts(merged);
            setPosts((prev) => (arePostsEqual(prev, merged) ? prev : merged));
          }
        } catch (err) {
          if (!silent) {
            console.log(err);
          }
        }
        return;
      }

      if (tab === "My Posts" && !userId) {
        return;
      }

      if (silent && isFetchingRef.current) {
        return;
      }

      const currentRequestId = ++requestIdRef.current;
      isFetchingRef.current = true;

      try {
        let data: FeedApiResponse;
        let rawPosts: Post[] = [];
        let communitySource: "all posts" | "feed fallback" = "all posts";

        if (tab === "Community") {
          let allPostsData: FeedApiResponse | null = null;
          try {
            allPostsData = await GetAllPosts(20);
            const nestedAll =
              allPostsData.data && !Array.isArray(allPostsData.data)
                ? allPostsData.data.posts
                : undefined;
            const directAll = Array.isArray(allPostsData.data)
              ? allPostsData.data
              : undefined;
            const candidate = nestedAll ?? allPostsData.posts ?? directAll ?? [];
            rawPosts = Array.isArray(candidate) ? candidate : [];
          } catch {
            rawPosts = [];
          }

          if (rawPosts.length === 0) {
            communitySource = "feed fallback";
            data = await GetFeedData(undefined, 20);
            const nestedFallback =
              data.data && !Array.isArray(data.data)
                ? data.data.posts
                : undefined;
            const directFallback = Array.isArray(data.data)
              ? data.data
              : undefined;
            const fallbackCandidate =
              nestedFallback ?? data.posts ?? directFallback ?? [];
            rawPosts = Array.isArray(fallbackCandidate)
              ? fallbackCandidate
              : [];
          } else {
            data = allPostsData as FeedApiResponse;
          }
        } else {
          data =
            tab === "My Posts" && userId
              ? await GetUserPosts(userId, 20)
              : await GetFeedData("following", 20);
          const nestedData =
            data.data && !Array.isArray(data.data)
              ? data.data.posts
              : undefined;
          const directData = Array.isArray(data.data) ? data.data : undefined;
          const candidate = nestedData ?? data.posts ?? directData ?? [];
          rawPosts = Array.isArray(candidate) ? candidate : [];
        }

        if (requestIdRef.current !== currentRequestId) {
          return;
        }

        if (!loggedTabsRef.current.has(tab)) {
          loggedTabsRef.current.add(tab);
          if (tab === "Community") {
            console.log(communitySource, data);
          } else {
            console.log(data);
          }
        }

        const mappedPosts: Post[] = rawPosts.map(mapPost);
        const storedSaved = readStoredSavedPosts();
        const savedIds = new Set(storedSaved.map((s) => s._id ?? s.id));
        const withSavedFlag = mappedPosts.map((item) => {
          const itemId = item._id ?? item.id;
          return savedIds.has(itemId)
            ? { ...item, bookmarked: true, isBookmarked: true }
            : item;
        });
        const feedIds = new Set(withSavedFlag.map((item) => item._id ?? item.id));
        const missingShared = sharedPostsRef.current.filter(
          (item) => !feedIds.has(item._id ?? item.id),
        );
        const combined = [...missingShared, ...withSavedFlag];
        const nextPosts =
          tab === "Community"
            ? [...combined]
                .sort(
                  (a, b) =>
                    (new Date(b.createdAt ?? "").getTime() || 0) -
                    (new Date(a.createdAt ?? "").getTime() || 0),
                )
                .slice(0, 20)
            : combined;
        setPosts((prev) => (arePostsEqual(prev, nextPosts) ? prev : nextPosts));
      } catch {
        if (requestIdRef.current !== currentRequestId) {
          return;
        }
        if (!silent) {
          setPosts(sharedPostsRef.current);
        }
      } finally {
        isFetchingRef.current = false;
        if (requestIdRef.current === currentRequestId && !silent) {
          setIsLoading(false);
        }
      }
    },
    [userId],
  );

  const handleSelectTab = (tab: SidebarTab) => {
    loggedTabsRef.current.delete(tab);
    setActiveTab(tab);
    if (tab === "Saved") {
      setPosts(savedPosts);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }
  };

  useEffect(() => {
    void fetchTabPosts(activeTab, false);
  }, [activeTab, refreshKey, fetchTabPosts]);

  useEffect(() => {
    if (activeTab === "Saved" || (activeTab === "My Posts" && !userId)) {
      return;
    }

    const triggerSilentRefresh = () => {
      if (document.visibilityState === "visible") {
        void fetchTabPosts(activeTab, true);
      }
    };

    const intervalId = window.setInterval(triggerSilentRefresh, 20000);
    const handleFocus = () => {
      void fetchTabPosts(activeTab, true);
    };

    document.addEventListener("visibilitychange", triggerSilentRefresh);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", triggerSilentRefresh);
      window.removeEventListener("focus", handleFocus);
    };
  }, [activeTab, userId, fetchTabPosts]);

  const handlePostCreated = () => {
    void fetchTabPosts(activeTab, true);
  };

  const handlePostDeleted = (deletedId: string) => {
    ++requestIdRef.current;
    sharedPostsRef.current = sharedPostsRef.current.filter(
      (item) => (item._id ?? item.id) !== deletedId,
    );
    updateSavedPosts((prev) =>
      prev.filter((item) => (item._id ?? item.id) !== deletedId),
    );
    setPosts((prev) =>
      prev.filter((item) => (item._id ?? item.id) !== deletedId),
    );
  };

  const handleSharedPost = (newSharedPost: Post) => {
    const newId = newSharedPost._id ?? newSharedPost.id;
    sharedPostsRef.current = [
      newSharedPost,
      ...sharedPostsRef.current.filter((item) => (item._id ?? item.id) !== newId),
    ];
    if (activeTab !== "Saved") {
      setPosts((prev) => [
        newSharedPost,
        ...prev.filter((item) => (item._id ?? item.id) !== newId),
      ]);
    }
  };

  const handleBookmarkChange = (targetPost: Post, nextSaved: boolean) => {
    const targetId = targetPost._id ?? targetPost.id;
    updateSavedPosts((prev) => {
      if (nextSaved) {
        const filtered = prev.filter((item) => (item._id ?? item.id) !== targetId);
        return [{ ...targetPost, bookmarked: true, isBookmarked: true }, ...filtered];
      }
      return prev.filter((item) => (item._id ?? item.id) !== targetId);
    });
    if (activeTab === "Saved") {
      setPosts((prev) =>
        nextSaved
          ? prev
          : prev.filter((item) => (item._id ?? item.id) !== targetId),
      );
    } else {
      setPosts((prev) =>
        prev.map((item) =>
          (item._id ?? item.id) === targetId
            ? { ...item, bookmarked: nextSaved, isBookmarked: nextSaved }
            : item,
        ),
      );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_300px] gap-4">
      <aside className="hidden lg:block sticky top-18 self-start">
        <Sidebar activeTab={activeTab} onSelectTab={handleSelectTab} />
      </aside>

      <div className="min-w-0">
        <CreatePost onPostCreated={handlePostCreated} />

        {isLoading ? (
          <div>
            {[0, 1].map((item) => (
              <div
                key={item}
                className="bg-white rounded-2xl shadow-md p-3.5 mb-4 animate-pulse space-y-3"
              >
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-full bg-slate-200" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-1/3 rounded bg-slate-200" />
                    <div className="h-2.5 w-1/4 rounded bg-slate-200" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="h-3 w-full rounded bg-slate-200" />
                  <div className="h-3 w-5/6 rounded bg-slate-200" />
                </div>
                <div className="h-36 w-full rounded-xl bg-slate-200" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md py-10 text-center text-sm text-slate-500">
            {activeTab === "Saved"
              ? "No saved posts yet."
              : "No posts yet. Be the first one to publish."}
          </div>
        ) : (
          <div>
            {posts.map((post, index) => (
              <PostCard
                key={post._id ?? post.id ?? index}
                post={post}
                onSharedPost={handleSharedPost}
                onBookmarkChange={handleBookmarkChange}
                onDeleted={handlePostDeleted}
                onChanged={() => void fetchTabPosts(activeTab, true)}
              />
            ))}
            <p className="text-center text-xs text-slate-400 py-6">
              You reached the end
            </p>
          </div>
        )}
      </div>

      <aside className="hidden lg:block sticky top-18 self-start">
        <SuggestionsSidebar
          onChanged={() => {
            if (activeTab === "Feed") {
              setIsLoading(true);
            }
            setRefreshKey((k) => k + 1);
          }}
        />
      </aside>
    </div>
  );
}
