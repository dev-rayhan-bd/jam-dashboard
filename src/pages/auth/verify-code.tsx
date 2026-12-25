import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";
import { useVerifyOtpMutation, useResendOtpMutation } from "@/redux/features/auth/authApi";
import { toast } from "sonner";

export const VerifyCodePage = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();
  const email = sessionStorage.getItem("forgotEmail") || "";

  const updateOtpAtIndex = (value: string, index: number) => {
    const nextOtp = [...otp]
    nextOtp[index] = value.slice(-1)
    setOtp(nextOtp)
  }

  const handleVerify = async () => {
    if (!email) {
      toast.error("Please enter your email again.")
      navigate("/auth/forgot-password")
      return
    }

    const code = otp.join("")

    if (code.length < 6) {
      toast.error("Please enter the full 6-digit code.")
      return
    }

    try {
      await verifyOtp({ email, otp: code }).unwrap()
      sessionStorage.setItem("forgotEmailOtp", code)
      toast.success("Code verified. You can reset your password now.")
      navigate("/auth/reset-password")
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Verification failed.")
    }
  }

  const handleResend = async () => {
    if (!email) {
      toast.error("Please enter your email first.")
      navigate("/auth/forgot-password")
      return
    }

    try {
      await resendOtp({ email }).unwrap()
      toast.success("A new code has been sent to your email.")
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Could not resend code.")
    }
  }

  return (
    <div className="flex flex-col items-center w-full">
      <h1 className="text-[28px] font-bold text-[#1A1A1A] mb-6 text-center">Verification code</h1>
      <p className="text-gray-500 text-sm mb-8 text-center max-w-[320px] leading-relaxed">
        We sent a reset code to {email || "your email"}. Enter the 6-digit code to continue.
      </p>

      <div className="flex gap-3 mb-10">
        {otp.map((value, index) => (
          <input
            key={index}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={value}
            onChange={(event) => updateOtpAtIndex(event.target.value, index)}
            className="w-12 h-12 md:w-14 md:h-14 text-center text-xl font-semibold border border-gray-300 rounded-xl focus:border-[#00AAFF] focus:ring-1 focus:ring-[#00AAFF] outline-none"
          />
        ))}
      </div>

      <Button
        onClick={handleVerify}
        disabled={isVerifying}
        className="px-10 h-11 bg-[#00AAFF] hover:bg-[#0099EE] text-white rounded-lg border-none mb-8"
      >
        {isVerifying ? "Verifying..." : "Verify Code"}
      </Button>

      <p className="text-sm text-gray-500">
        You have not received the email?{' '}
        <button type="button" onClick={handleResend} className="text-[#00D289] font-medium hover:underline">
          {isResending ? "Sending..." : "Resend"}
        </button>
      </p>
    </div>
  );
};