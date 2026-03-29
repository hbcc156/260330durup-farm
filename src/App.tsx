import { lazy, Suspense } from "react";
import PremiumLandingPage from "./landing/PremiumLandingPage";

const AdminPage = lazy(() => import("./admin/AdminPage"));

function checkAdminPath(): boolean {
  if (typeof window === "undefined") return false;
  const path = (window.location.pathname.replace(/\/$/, "") || "/").toLowerCase();
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "").toLowerCase();
  if (!base || base === "/") return path === "/admin";
  return path === `${base}/admin`;
}

export default function App() {
  const isAdminRoute = checkAdminPath();

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: "100vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            로딩 중...
          </div>
        }
      >
        <AdminPage />
      </Suspense>
    );
  }
  return <PremiumLandingPage />;
}
