import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { useForgotPasswordMutation } from "@/redux/features/auth/authApi";
import { toast } from "sonner";

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      await forgotPassword({ email }).unwrap();
      sessionStorage.setItem("forgotEmail", email);
      toast.success("Verification code sent to your email.");
      navigate("/auth/verify-code");
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Could not send reset code.");
    }
  };

  return (
    <div className="flex flex-col items-center w-full py-8">
      <h1 className="text-[28px] font-bold text-[#1A1A1A] mb-8 text-center">Forgot password ?</h1>
      
      <form className="w-full space-y-8" onSubmit={handleSubmit}>
        <div className="space-y-2 text-left w-full">
          <label className="text-sm font-semibold text-gray-700">Email</label>
          <input 
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email" 
            placeholder="enter your email"
            className="w-full h-12 px-4 rounded-lg border border-gray-300 focus:outline-none focus:border-[#00AAFF]"
          />
        </div>

        <div className="flex justify-center">
          <Button disabled={isLoading} className="px-8 h-11 bg-[#00AAFF] hover:bg-[#0099EE] text-white rounded-lg border-none">
            {isLoading ? "Sending..." : "Send Code"}
          </Button>
        </div>
      </form>
    </div>
  );
};