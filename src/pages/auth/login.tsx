import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppDispatch } from "@/redux/hooks";
import { setUser } from "@/redux/features/auth/authSlice";
import { useLoginMutation } from "@/redux/features/auth/authApi";
import { toast } from "sonner";

export const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const response = await login({ email, password }).unwrap();
  dispatch(setUser({
      user: response.data.user as any, 
      token: response.data.accessToken 
    }));
      toast.success("Welcome back!");
      navigate("/", { replace: true });
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Login failed. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <h1 className="text-[28px] font-bold text-[#1A1A1A] mb-2 text-center">Log in to your account</h1>
      <p className="text-gray-500 text-sm mb-8 text-center">Please enter your email and password to continue</p>

      <form className="w-full space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-2 text-left w-full">
          <label className="text-sm font-semibold text-gray-700">Email</label>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            placeholder="enter your gmail"
            className="w-full h-12 px-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-[#00AAFF] transition-all"
          />
        </div>

        <div className="space-y-2 text-left w-full relative">
          <label className="text-sm font-semibold text-gray-700">Password</label>
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="**********"
            className="w-full h-12 px-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400/20 focus:border-[#00AAFF] transition-all"
          />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between w-full">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[#00AAFF] focus:ring-[#00AAFF]" />
            <span className="text-sm text-gray-600 group-hover:text-gray-800">Remember Password</span>
          </label>
         <Link 
  to="/auth/forgot-password" 
  className={cn(
    buttonVariants({ variant: "link", size: "sm" }), // Shadcn-er variant apply korlam
    "text-[#FF6B35] hover:text-[#FF6B35]/90 p-0 h-auto font-medium" // Custom color/style
  )}
>
            Forgot Password?
          </Link>
        </div>

        <div className="flex justify-center pt-4">
          <Button type="submit" disabled={isLoading} className="w-32 h-11 bg-[#00AAFF] hover:bg-[#0099EE] text-white rounded-lg shadow-sm border-none">
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </div>
      </form>
    </div>
  );
};