import { Outlet } from "react-router-dom";
import Navbar from "../Components/Navbar";

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <main className="bg-slate-100 px-3 pt-4 pb-4">
        <Outlet />
      </main>
    </div>
  );
}
