import { Suspense } from "react";
import { Outlet, Navigate } from "react-router";
import { useAppSelector } from "@/redux/hooks";
import { useCurrentToken } from "@/redux/features/auth/authSlice";

const AuthLayout = () => {
  const accessToken = useAppSelector(useCurrentToken);

  if (accessToken) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F8F9FB] p-4 font-sans">
      <div className="w-full max-w-[560px] bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 md:p-16">
        <Suspense fallback={<div className="text-center">Loading...</div>}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
};

export default AuthLayout;