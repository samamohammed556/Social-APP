import { Search, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GetSuggestions } from "../Services/UsersService";
import Avatar from "./Avatar";
import FollowButton from "./FollowButton";
import UserLink from "./UserLink";

interface SuggestedFriend {
  id: string;
  name: string;
  username: string;
  photo: string;
  followersCount: number;
}

interface SuggestionsSidebarProps {
  onChanged?: () => void;
}

export default function SuggestionsSidebar({
  onChanged,
}: SuggestionsSidebarProps) {
  const [suggestions, setSuggestions] = useState<SuggestedFriend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadSuggestions = async () => {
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
        const mapped: SuggestedFriend[] = Array.isArray(rawList)
          ? rawList.map((item, index) => {
              const name = item.name ?? "Unknown User";
              const username =
                item.username ??
                (name.toLowerCase().replace(/\s+/g, "") || `user${index}`);
              return {
                id: item._id ?? item.id ?? username,
                name,
                username,
                photo: item.photo ?? "",
                followersCount:
                  item.followersCount ?? item.followers?.length ?? 0,
              };
            })
          : [];
        setSuggestions(mapped);
      } catch (err) {
        console.log(err);
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadSuggestions();

    return () => {
      cancelled = true;
    };
  }, []);

  const query = search.trim().toLowerCase();
  const filteredFriends = suggestions.filter(
    (friend) =>
      friend.name.toLowerCase().includes(query) ||
      friend.username.toLowerCase().includes(query),
  );
  const visibleFriends = filteredFriends.slice(0, 5);

  return (
    <div className="bg-white rounded-2xl shadow-md p-4">
      <div className="flex items-center gap-2">
        <Users size={19} className="text-blue-600" />
        <h2 className="text-sm font-bold text-slate-900 flex-1">
          Suggested Friends
        </h2>
        {!isLoading ? (
          <span className="flex size-5.5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
            {visibleFriends.length}
          </span>
        ) : null}
      </div>

      <div className="relative my-3">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search friends..."
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none transition-colors duration-200"
        />
      </div>

      {isLoading ? (
        <div>
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-slate-200 p-3 mb-3 last:mb-0 animate-pulse"
            >
              <div className="flex items-center gap-2.5">
                <div className="size-10 shrink-0 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-2/3 rounded bg-slate-200" />
                  <div className="h-2.5 w-1/2 rounded bg-slate-200" />
                </div>
                <div className="h-7 w-16 rounded-xl bg-slate-200" />
              </div>
              <div className="mt-2.5 h-5 w-20 rounded-lg bg-slate-200" />
            </div>
          ))}
        </div>
      ) : (
        <div>
          {visibleFriends.map((friend) => (
            <div
              key={friend.id}
              className="rounded-xl border border-slate-200 p-3 mb-3 last:mb-0"
            >
              <div className="flex items-center gap-2.5">
                <UserLink
                  userId={friend.id}
                  username={friend.username}
                  className="flex min-w-0 flex-1 items-center gap-2.5 group"
                >
                  <Avatar
                    photo={friend.photo}
                    seed={friend.username}
                    alt={friend.name}
                    className="size-10"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate group-hover:underline">
                      {friend.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      @{friend.username}
                    </p>
                  </div>
                </UserLink>

                <FollowButton userId={friend.id} onChanged={onChanged} />
              </div>

              <div className="mt-2.5">
                <span className="inline-flex items-center h-5 px-2 rounded-lg bg-slate-100 text-[10px] font-medium text-slate-600">
                  {friend.followersCount} followers
                </span>
              </div>
            </div>
          ))}

          {suggestions.length > 5 ? (
            <Link
              to="/suggestions"
              className="mt-3 block w-full text-center rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors duration-200 cursor-pointer"
            >
              View more
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
