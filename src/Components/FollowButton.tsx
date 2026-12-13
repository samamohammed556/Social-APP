import { UserCheck, UserPlus } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { useAuth } from "../Context/AuthContext";
import { FollowUser } from "../Services/UsersService";

interface FollowButtonProps {
  userId: string;
  initialFollowing?: boolean;
  size?: "sm" | "md";
  onChanged?: () => void;
}

export default function FollowButton({
  userId,
  initialFollowing = false,
  size = "sm",
  onChanged,
}: FollowButtonProps) {
  const { followedUsers, setFollowedUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const isFollowing = followedUsers[userId] ?? initialFollowing;

  const handleToggleFollow = async (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (isLoading || !userId) {
      return;
    }
    setIsLoading(true);
    try {
      const response = await FollowUser(userId);
      const nextFollowing =
        response.data?.following ?? response.following ?? !isFollowing;
      setFollowedUser(userId, nextFollowing);
      onChanged?.();
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClass =
    size === "md"
      ? "h-10 px-4 rounded-xl text-sm gap-2"
      : "h-7 px-2.5 rounded-xl text-[11px] gap-1.5";
  const iconSize = size === "md" ? 16 : 12;

  return (
    <button
      type="button"
      onClick={handleToggleFollow}
      disabled={isLoading}
      className={`${sizeClass} font-bold inline-flex shrink-0 items-center transition-colors duration-200 cursor-pointer focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed ${
        isFollowing
          ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
          : "bg-blue-50 text-blue-600 hover:bg-blue-100"
      }`}
    >
      {isFollowing ? <UserCheck size={iconSize} /> : <UserPlus size={iconSize} />}
      <span>{isFollowing ? "Following" : "Follow"}</span>
    </button>
  );
}
