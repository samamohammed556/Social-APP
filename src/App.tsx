import { BrowserRouter, Route, Routes } from "react-router-dom";
import GuestRoute from "./Components/GuestRoute";
import ProtectedRoute from "./Components/ProtectedRoute";
import AuthLayout from "./Layouts/AuthLayout";
import MainLayout from "./Layouts/MainLayout";
import Feed from "./Pages/Feed";
import Login from "./Pages/Login";
import NotFound from "./Pages/NotFound";
import Notifications from "./Pages/Notifications";
import PostDetails from "./Pages/PostDetails";
import Profile from "./Pages/Profile";
import Register from "./Pages/Register";
import Settings from "./Pages/Settings";
import Suggestions from "./Pages/Suggestions";
import UserProfile from "./Pages/UserProfile";

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Feed />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/:userId" element={<UserProfile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/suggestions" element={<Suggestions />} />
            <Route path="/posts/:id" element={<PostDetails />} />
          </Route>
        </Route>

        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
