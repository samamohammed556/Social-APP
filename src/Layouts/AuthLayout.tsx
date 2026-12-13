import { NavLink, Outlet } from "react-router-dom";
import AuthStatic from "../Components/AuthStatic";

export default function AuthLayout() {
  return (
    <section className="bg-slate-100 p-5 min-h-screen flex items-center">
      <div className="container mx-auto">
        <div className="flex justify-between flex-wrap items-center gap-y-6">
          <div className="md:w-6/12 w-full p-3">
            <AuthStatic />
          </div>

          <div className="md:w-5/12 w-full">
            <div className="bg-white rounded-2xl p-3 shadow-sm">
              <div className="p-3">
                <div className="bg-slate-100 rounded-xl p-1 flex mb-6">
                  <NavLink
                    to="/login"
                    className={({ isActive }) =>
                      `w-1/2 text-center font-extrabold py-2 rounded-lg transition-colors ${
                        isActive ? "bg-white shadow-sm text-main" : "text-slate-500"
                      }`
                    }
                  >
                    Login
                  </NavLink>
                  <NavLink
                    to="/register"
                    className={({ isActive }) =>
                      `w-1/2 text-center font-extrabold py-2 rounded-lg transition-colors ${
                        isActive ? "bg-white shadow-sm text-main" : "text-slate-500"
                      }`
                    }
                  >
                    Register
                  </NavLink>
                </div>

                <Outlet />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
