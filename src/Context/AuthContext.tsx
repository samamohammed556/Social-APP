import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { GetProfileData } from "../Services/UsersService";

export interface AuthUser {
  _id?: string;
  id?: string;
  name?: string;
  username?: string;
  photo?: string;
}

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  userId: string | null;
  isAuthenticated: boolean;
  followedUsers: Record<string, boolean>;
  setFollowedUser: (targetUserId: string, following: boolean) => void;
  login: (newToken: string, newUser?: AuthUser | null) => void;
  updateToken: (newToken: string) => void;
  updateUser: (patch: Partial<AuthUser>) => void;
  logout: () => void;
}

const TOKEN_STORAGE_KEY = "token";
const USER_STORAGE_KEY = "user";

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY),
  );
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());
  const [followedUsers, setFollowedUsers] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;

    const loadProfile = async () => {
      try {
        const data = await GetProfileData();
        if (cancelled) {
          return;
        }
        console.log(data);
        const profile = data.data?.user ?? data.data ?? data.user;
        if (
          profile &&
          (profile._id ||
            profile.id ||
            profile.name ||
            profile.username ||
            profile.photo)
        ) {
          const resolvedId = profile._id ?? profile.id ?? "";
          const nextUser: AuthUser = {
            ...(resolvedId ? { _id: resolvedId, id: resolvedId } : {}),
            name: profile.name ?? "",
            username: profile.username ?? "",
            photo: profile.photo ?? "",
          };
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
          setUser(nextUser);
        }
      } catch (err) {
        console.log(err);
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === TOKEN_STORAGE_KEY) {
        setToken(event.newValue);
      }
      if (event.key === USER_STORAGE_KEY) {
        setUser(readStoredUser());
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const login = useCallback((newToken: string, newUser?: AuthUser | null) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);

    if (newUser) {
      const resolvedId = newUser._id ?? newUser.id ?? "";
      const nextUser: AuthUser = {
        ...(resolvedId ? { _id: resolvedId, id: resolvedId } : {}),
        name: newUser.name ?? "",
        username: newUser.username ?? "",
        photo: newUser.photo ?? "",
      };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
    }
  }, []);

  const updateToken = useCallback((newToken: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
  }, []);

  const updateUser = useCallback((patch: Partial<AuthUser>) => {
    setUser((prev) => {
      const nextUser: AuthUser = { ...(prev ?? {}), ...patch };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      return nextUser;
    });
  }, []);

  const setFollowedUser = useCallback(
    (targetUserId: string, following: boolean) => {
      setFollowedUsers((prev) => ({ ...prev, [targetUserId]: following }));
    },
    [],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setFollowedUsers({});
  }, []);

  const userId = user?._id ?? user?.id ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      userId,
      isAuthenticated: Boolean(token),
      followedUsers,
      setFollowedUser,
      login,
      updateToken,
      updateUser,
      logout,
    }),
    [
      token,
      user,
      userId,
      followedUsers,
      setFollowedUser,
      login,
      updateToken,
      updateUser,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
