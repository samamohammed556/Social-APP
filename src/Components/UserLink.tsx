import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

interface UserLinkProps {
  userId?: string | null;
  username?: string | null;
  className?: string;
  children: ReactNode;
}

export default function UserLink({
  userId,
  username,
  className = "",
  children,
}: UserLinkProps) {
  const { userId: currentUserId, user: currentUser } = useAuth();

  const isSelf = Boolean(
    (userId && currentUserId && userId === currentUserId) ||
      (!userId &&
        username &&
        currentUser?.username &&
        username === currentUser.username),
  );

  const to = isSelf ? "/profile" : userId ? `/profile/${userId}` : null;

  if (!to) {
    return <span className={className}>{children}</span>;
  }

  return (
    <Link
      to={to}
      onClick={(event) => event.stopPropagation()}
      className={`cursor-pointer ${className}`}
    >
      {children}
    </Link>
  );
}
