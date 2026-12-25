// import { Navbar } from "@/components/common/navbar";
// import Footer from "@/components/common/footer/Footer";

import { Sidebar } from "@/components/ui/layout/sidebar";
import { Outlet, ScrollRestoration, Navigate } from "react-router";
import { useAppSelector } from "@/redux/hooks";

const MainLayout = () => {
  const token = useAppSelector(state => state.auth.token)

  if (!token) {
    return <Navigate to="/auth/login" replace />
  }

  return (
    <div className="bg-[#F8FAFF] min-h-screen">
      <Sidebar />
      {/* Sidebar fixed tai ml-72 diye content-ke side-e soraono hoyeche */}
      <main className="ml-72 p-8 min-h-screen">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}

export default MainLayout;
