import type { AxiosError } from "axios";
import {
  Bell,
  Check,
  CheckCheck,
  Heart,
  MessageCircle,
  Repeat2,
  UserPlus,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Avatar from "../Components/Avatar";
import UserLink from "../Components/UserLink";
import { useAuth } from "../Context/AuthContext";
import { useNotifications } from "../Context/NotificationsContext";
import {
  GetNotifications,
  MarkAllNotificationsAsRead,
  MarkNotificationAsRead,
} from "../Services/NotificationsService";
import type { NotificationItem } from "../Types";
import { timeAgo } from "../Utils/timeAgo";

type NotificationTab = "all" | "unread";

function getNotificationMeta(rawType: string) {
  const normalized = rawType.toLowerCase();
  if (normalized.includes("like")) {
    return {
      label: "liked your post",
      color: "text-rose-500",
      icon: Heart,
    };
  }
  if (normalized.includes("comment") || normalized.includes("reply")) {
    return {
      label: "commented on your post",
      color: "text-blue-600",
      icon: MessageCircle,
    };
  }
  if (normalized.includes("share")) {
    return {
      label: "shared your post",
      color: "text-emerald-600",
      icon: Repeat2,
    };
  }
  if (normalized.includes("follow")) {
    return {
      label: "followed you",
      color: "text-violet-600",
      icon: UserPlus,
    };
  }
  return {
    label: normalized.replaceAll("_", " ") || "interacted with your post",
    color: "text-slate-500",
    icon: Bell,
  };
}

export default function Notifications() {
  const { userId: currentUserId } = useAuth();
  const { unreadCount, setUnreadCount, refreshUnreadCount } =
    useNotifications();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<NotificationTab>("all");
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const loadNotifications = useCallback(
    async (tab: NotificationTab, pageNum: number, append: boolean) => {
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
        setError("");
      }
      try {
        const data = await GetNotifications(tab === "unread", pageNum, 10);
        const rawList = Array.isArray(data.data)
          ? data.data
          : (data.data?.notifications ?? data.notifications ?? []);
        const list = Array.isArray(rawList) ? rawList : [];
        if (append) {
          setItems((prev) => {
            const seen = new Set(prev.map((n) => n._id ?? n.id ?? ""));
            const unique = list.filter((n) => {
              const nid = n._id ?? n.id ?? "";
              return nid ? !seen.has(nid) : true;
            });
            return [...prev, ...unique];
          });
        } else {
          setItems(list);
        }
        setPage(pageNum);
        const nextPage = data.meta?.pagination?.nextPage;
        setHasMore(
          typeof nextPage === "number" ? nextPage > pageNum : list.length >= 10,
        );
      } catch (err) {
        const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
        if (!append) {
          setError(
            axiosErr.response?.data?.message ||
              axiosErr.response?.data?.error ||
              "Failed to load notifications.",
          );
        }
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadNotifications(activeTab, 1, false);
    void refreshUnreadCount();
  }, [activeTab, loadNotifications, refreshUnreadCount]);

  const handleMarkOneRead = async (item: NotificationItem): Promise<boolean> => {
    const notificationId = item._id ?? item.id ?? "";
    const isAlreadyRead = Boolean(item.isRead ?? item.read);
    if (!notificationId || isAlreadyRead) {
      return true;
    }

    setActionError("");
    const previousItems = items;
    const previousUnread = unreadCount;

    setItems((prev) => {
      if (activeTab === "unread") {
        return prev.filter((n) => (n._id ?? n.id) !== notificationId);
      }
      return prev.map((n) =>
        (n._id ?? n.id) === notificationId
          ? { ...n, isRead: true, read: true }
          : n,
      );
    });
    setUnreadCount((prev) => Math.max(0, prev - 1));

    try {
      await MarkNotificationAsRead(notificationId);
      return true;
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setItems(previousItems);
      setUnreadCount(previousUnread);
      setActionError(
        axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Failed to mark notification as read.",
      );
      return false;
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || isMarkingAll) {
      return;
    }
    setActionError("");
    const previousItems = items;
    const previousUnread = unreadCount;

    setIsMarkingAll(true);
    setItems((prev) =>
      activeTab === "unread"
        ? []
        : prev.map((n) => ({ ...n, isRead: true, read: true })),
    );
    setUnreadCount(0);

    try {
      await MarkAllNotificationsAsRead();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setItems(previousItems);
      setUnreadCount(previousUnread);
      setActionError(
        axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Failed to mark all notifications as read.",
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  const handleOpenItem = async (item: NotificationItem) => {
    const actor = item.actor ?? item.sender ?? item.from ?? item.user;
    const actorId = actor?._id ?? actor?.id ?? "";
    const typeLower = (item.type ?? "").toLowerCase();
    const postEntityId =
      typeof item.post === "string"
        ? item.post
        : (item.post?._id ?? item.post?.id);
    const targetId =
      item.entityId ?? item.entity?._id ?? item.entity?.id ?? postEntityId ?? "";

    void handleMarkOneRead(item);

    if (typeLower.includes("follow")) {
      if (actorId) {
        navigate(
          currentUserId && actorId === currentUserId
            ? "/profile"
            : `/profile/${actorId}`,
        );
      }
      return;
    }

    if (targetId) {
      navigate(`/posts/${targetId}`);
    }
  };

  return (
    <section className="mx-auto max-w-6xl rounded-2xl bg-white p-5 shadow-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Notifications
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Realtime updates for likes, comments, shares, and follows.
          </p>
        </div>

        <button
          type="button"
          disabled={unreadCount === 0 || isMarkingAll}
          onClick={() => void handleMarkAllRead()}
          className={`inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold transition-colors duration-200 focus:outline-none ${
            unreadCount === 0 || isMarkingAll
              ? "cursor-not-allowed text-slate-400 opacity-60"
              : "cursor-pointer text-slate-700 hover:bg-slate-50"
          }`}
        >
          <CheckCheck size={15} />
          <span>{isMarkingAll ? "Marking..." : "Mark all as read"}</span>
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`h-8 cursor-pointer rounded-full px-4 text-xs font-bold transition-colors duration-200 focus:outline-none ${
            activeTab === "all"
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          All
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("unread")}
          className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-bold transition-colors duration-200 focus:outline-none ${
            activeTab === "unread"
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <span>Unread</span>
          {unreadCount > 0 ? (
            <span
              className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                activeTab === "unread"
                  ? "bg-white/20 text-white"
                  : "bg-white text-blue-600"
              }`}
            >
              {unreadCount}
            </span>
          ) : null}
        </button>
      </div>

      {actionError ? (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-600">
          {actionError}
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        {isLoading ? (
          [0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="flex animate-pulse items-start gap-3 rounded-2xl border border-slate-200 p-4"
            >
              <div className="size-10 shrink-0 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/3 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-200" />
                <div className="h-6 w-24 rounded-lg bg-slate-200" />
              </div>
            </div>
          ))
        ) : error ? (
          <div className="rounded-2xl border border-slate-200 py-10 text-center">
            <p className="text-sm font-semibold text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadNotifications(activeTab, 1, false)}
              className="mt-3 h-8 cursor-pointer rounded-xl bg-blue-600 px-4 text-xs font-bold text-white transition-colors duration-200 hover:bg-blue-700"
            >
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 py-12 text-center">
            <p className="text-sm font-medium text-slate-500">
              {activeTab === "unread"
                ? "No unread notifications."
                : "No notifications yet."}
            </p>
          </div>
        ) : (
          items.map((item, index) => {
            const notificationId =
              item._id ?? item.id ?? `notification-${index}`;
            const actor = item.actor ?? item.sender ?? item.from ?? item.user;
            const actorId = actor?._id ?? actor?.id ?? "";
            const actorName = actor?.name ?? "User";
            const actorUsername =
              actor?.username ??
              (actorName.toLowerCase().replace(/\s+/g, "") || "user");
            const isRead = Boolean(item.isRead ?? item.read);
            const meta = getNotificationMeta(item.type ?? "");
            const TypeIcon = meta.icon;
            const preview =
              item.entity?.body ||
              item.entity?.content ||
              item.entity?.name ||
              "";

            return (
              <div
                key={notificationId}
                onClick={() => void handleOpenItem(item)}
                className={`flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-4 transition-colors duration-200 ${
                  isRead
                    ? "border-slate-200 bg-white hover:bg-slate-50/70"
                    : "border-blue-100 bg-blue-50/70 hover:bg-blue-50"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <UserLink
                    userId={actorId}
                    username={actorUsername}
                    className="shrink-0"
                  >
                    <Avatar
                      photo={actor?.photo}
                      seed={actorUsername}
                      alt={actorName}
                      className="size-10"
                    />
                  </UserLink>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-700 sm:text-sm">
                      <UserLink
                        userId={actorId}
                        username={actorUsername}
                        className="font-bold text-slate-900 hover:underline"
                      >
                        <span>{actorName}</span>
                      </UserLink>{" "}
                      <span>{meta.label}</span>
                    </p>

                    {preview ? (
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                        {preview}
                      </p>
                    ) : null}

                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className={`inline-flex size-6 items-center justify-center rounded-full border border-slate-100 bg-white shadow-xs ${meta.color}`}
                      >
                        <TypeIcon size={13} />
                      </span>

                      {isRead ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                          <Check size={13} />
                          <span>Read</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            void handleMarkOneRead(item);
                          }}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-blue-600 transition-colors duration-200 hover:bg-blue-50 focus:outline-none"
                        >
                          <Check size={13} />
                          <span>Mark as read</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[11px] text-slate-500">
                    {timeAgo(item.createdAt)}
                  </span>
                  {!isRead ? (
                    <span className="size-2 rounded-full bg-blue-600" />
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>

      {!isLoading && hasMore ? (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            disabled={isLoadingMore}
            onClick={() => void loadNotifications(activeTab, page + 1, true)}
            className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-5 text-xs font-bold text-slate-700 transition-colors duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoadingMore ? "Loading..." : "Load more"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
