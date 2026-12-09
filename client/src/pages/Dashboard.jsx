import { useEffect, useState } from "react";
import {
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Chatbot from "../components/dashboard/Chatbot";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import { getPageForPath, PAGE_SLUGS } from "../utils/dashboardPages";
import { apiFetch } from "../utils/api";

function Dashboard() {
  const navigate = useNavigate();

  const location = useLocation();

  const [user, setUser] = useState(null);

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const activePage = getPageForPath(
    location.pathname
  );

  const setActivePage = (name) => {
    const slug = PAGE_SLUGS[name];

    navigate(
      slug
        ? `/dashboard/${slug}`
        : "/dashboard"
    );
  };

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem(
        "talentVueToken"
      );

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const { ok, data } = await apiFetch(
          "/api/user/profile"
        );

        if (!ok) {
          localStorage.removeItem(
            "talentVueToken"
          );

          localStorage.removeItem(
            "talentVueCurrentUser"
          );

          navigate("/login");
          return;
        }

        localStorage.setItem(
          "talentVueCurrentUser",
          JSON.stringify(data.user)
        );

        setUser(data.user);
      } catch (error) {
        console.log(
          "Token verification error:",
          error
        );

        localStorage.removeItem(
          "talentVueToken"
        );

        localStorage.removeItem(
          "talentVueCurrentUser"
        );

        navigate("/login");
      }
    };

    verifyToken();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem(
      "talentVueToken"
    );

    localStorage.removeItem(
      "talentVueCurrentUser"
    );

    navigate("/login");
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface)] px-8 py-6 text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600"></div>

          <p className="mt-4 text-sm text-slate-500">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activePage={activePage}
        setActivePage={setActivePage}
        user={user}
        handleLogout={handleLogout}
      />

      <div className="lg:ml-[256px]">
        <Topbar
          setSidebarOpen={setSidebarOpen}
          setActivePage={setActivePage}
          user={user}
        />

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <Outlet
            context={{ user, setActivePage }}
          />
        </main>
      </div>

      <Chatbot />
    </div>
  );
}

export default Dashboard;
