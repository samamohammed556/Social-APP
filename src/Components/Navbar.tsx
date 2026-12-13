import { Dropdown, Separator } from "@heroui/react";
import { Home, LogOut, Menu, MessageCircle, Settings, User } from "lucide-react";
import { useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import routeLogo from "../assets/route-logo.png";
import { useAuth } from "../Context/AuthContext";
import { useNotifications } from "../Context/NotificationsContext";
import Avatar from "./Avatar";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unreadCount, refreshUnreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const firstName = (user?.name || "User").trim().split(" ")[0] || "User";
  const avatarSeed = user?.username || user?.name || "User";

  useEffect(() => {
    void refreshUnreadCount();
  }, [location.pathname, refreshUnreadCount]);

  const handleAccountAction = (key: string | number) => {
    if (key === "profile") {
      navigate("/profile");
      return;
    }
    if (key === "settings") {
      navigate("/settings");
      return;
    }
    if (key === "logout") {
      logout();
      navigate("/login", { replace: true });
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 h-14 px-3 flex items-center justify-between gap-2">
      <NavLink
        to="/"
        end
        className="flex items-center gap-3 cursor-pointer transition-colors duration-200 shrink-0"
      >
        <img
          src={routeLogo}
          alt="Route Posts"
          className="size-9 rounded-xl object-cover"
        />
        <span className="text-lg font-extrabold text-slate-900 hidden sm:inline">
          Route Posts
        </span>
      </NavLink>

      <div className="h-11 rounded-full border border-slate-200 bg-slate-50 p-1 flex items-center gap-1">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `h-9 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-colors duration-200 cursor-pointer ${
              isActive
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-700 hover:bg-white/70 hover:text-slate-900"
            }`
          }
        >
          <Home size={16} />
          <span className="hidden md:inline">Feed</span>
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `h-9 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-colors duration-200 cursor-pointer ${
              isActive
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-700 hover:bg-white/70 hover:text-slate-900"
            }`
          }
        >
          <User size={16} />
          <span className="hidden md:inline">Profile</span>
        </NavLink>
        <NavLink
          to="/notifications"
          className={({ isActive }) =>
            `relative h-9 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-colors duration-200 cursor-pointer ${
              isActive
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-700 hover:bg-white/70 hover:text-slate-900"
            }`
          }
        >
          <MessageCircle size={16} />
          <span className="hidden md:inline">Notifications</span>
          {unreadCount > 0 ? (
            <span className="absolute -top-1 -right-1 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold min-w-4 h-4 px-1 rounded-full">
              {unreadCount}
            </span>
          ) : null}
        </NavLink>
      </div>

      <Dropdown>
        <Dropdown.Trigger className="h-11 rounded-full border border-slate-200 bg-slate-50 pl-2 pr-3.5 flex items-center gap-2 hover:bg-slate-100 transition-colors duration-200 cursor-pointer focus:outline-none shrink-0">
          <Avatar
            photo={user?.photo}
            seed={avatarSeed}
            alt={firstName}
            className="size-8"
          />
          <span className="text-xs font-semibold text-slate-800 hidden sm:inline">
            {firstName}
          </span>
          <Menu size={15} className="text-slate-500" />
        </Dropdown.Trigger>

        <Dropdown.Popover placement="bottom end">
          <Dropdown.Menu onAction={handleAccountAction}>
            <Dropdown.Item id="profile" textValue="Profile">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <User size={14} />
                <span>Profile</span>
              </div>
            </Dropdown.Item>
            <Dropdown.Item id="settings" textValue="Settings">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <Settings size={14} />
                <span>Settings</span>
              </div>
            </Dropdown.Item>
            <Separator className="my-1" />
            <Dropdown.Item id="logout" textValue="Logout" variant="danger">
              <div className="flex items-center gap-2 text-xs font-medium text-red-600">
                <LogOut size={14} />
                <span>Logout</span>
              </div>
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </nav>
  );
}
