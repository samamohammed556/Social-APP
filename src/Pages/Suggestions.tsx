import { ArrowLeft, Search, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../Components/Avatar";
import FollowButton from "../Components/FollowButton";
import UserLink from "../Components/UserLink";
import { GetSuggestions } from "../Services/UsersService";
import type { SuggestionApiItem } from "../Types";

interface SuggestedUser {
  id: string;
  name: string;
  username: string;
  photo: string;
  followersCount: number;
}

function mapSuggestions(rawList: SuggestionApiItem[]): SuggestedUser[] {
  return rawList.map((item, index) => {
    const name = item.name ?? "Unknown User";
    const username =
      item.username ??
      (name.toLowerCase().replace(/\s+/g, "") || `user${index}`);
    return {
      id: item._id ?? item.id ?? username,
      name,
      username,
      photo: item.photo ?? "",
      followersCount: item.followersCount ?? item.followers?.length ?? 0,
    };
  });
}

export default function Suggestions() {
  const [users, setUsers] = useState<SuggestedUser[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      try {
        const data = await GetSuggestions(1, 20);
        if (cancelled) {
          return;
        }
        console.log(data);
        const rawList =
          data.data?.suggestions ??
          data.suggestions ??
          data.data?.users ??
          data.users ??
          [];
        const list = Array.isArray(rawList) ? mapSuggestions(rawList) : [];
        setUsers(list);
        setHasMore(list.length >= 20);
      } catch (err) {
        console.log(err);
        if (!cancelled) {
          setUsers([]);
          setHasMore(false);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) {
      return;
    }
    const nextPage = page + 1;
    setIsLoadingMore(true);
    try {
      const data = await GetSuggestions(nextPage, 20);
      console.log(data);
      const rawList =
        data.data?.suggestions ??
        data.suggestions ??
        data.data?.users ??
        data.users ??
        [];
      const incoming = Array.isArray(rawList) ? mapSuggestions(rawList) : [];
      setUsers((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const unique = incoming.filter((item) => !existingIds.has(item.id));
        return [...prev, ...unique];
      });
      setPage(nextPage);
      setHasMore(incoming.length >= 20);
    } catch (err) {
      console.log(err);
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const query = search.trim().toLowerCase();
  const filteredUsers = users.filter(
    (friend) =>
      friend.name.toLowerCase().includes(query) ||
      friend.username.toLowerCase().includes(query),
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        to="/"
        className="mb-4 inline-flex h-9 items-center gap-2 rounded-xl bg-white border border-slate-200 px-3.5 shadow-sm text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors duration-200 cursor-pointer"
      >
        <ArrowLeft size={16} />
        <span>Back to feed</span>
      </Link>

      <section className="bg-white rounded-2xl shadow-md p-4">
        <div className="flex items-center gap-2">
          <Users size={19} className="text-blue-600" />
          <h1 className="text-lg font-bold text-slate-900 flex-1">
            All Suggested Friends
          </h1>
          {!isLoading ? (
            <span className="flex items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold px-2 h-5 text-slate-600">
              {users.length}
            </span>
          ) : null}
        </div>

        <div className="relative my-3">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or username..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none transition-colors duration-200"
          />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-slate-200 p-3 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="size-12 shrink-0 rounded-full bg-slate-200" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-2/3 rounded bg-slate-200" />
                    <div className="h-3 w-1/2 rounded bg-slate-200" />
                  </div>
                  <div className="h-7 w-16 rounded-xl bg-slate-200" />
                </div>
                <div className="mt-2.5 h-5 w-24 rounded-lg bg-slate-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredUsers.map((friend) => (
              <div
                key={friend.id}
                className="rounded-xl border border-slate-200 p-3"
              >
                <div className="flex items-center gap-3">
                  <UserLink
                    userId={friend.id}
                    username={friend.username}
                    className="flex min-w-0 flex-1 items-center gap-3 group"
                  >
                    <Avatar
                      photo={friend.photo}
                      seed={friend.username}
                      alt={friend.name}
                      className="size-12"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 truncate group-hover:underline">
                        {friend.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        @{friend.username}
                      </p>
                    </div>
                  </UserLink>

                  <FollowButton userId={friend.id} />
                </div>

                <div className="mt-2.5">
                  <span className="inline-flex items-center bg-slate-100 rounded-lg h-5 px-2 text-[10px] font-medium text-slate-600">
                    {friend.followersCount} followers
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && hasMore ? (
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="mt-4 w-full h-10 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-800 hover:bg-slate-100 transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoadingMore ? "Loading..." : "Load more users"}
          </button>
        ) : null}
      </section>
    </div>
  );
}
