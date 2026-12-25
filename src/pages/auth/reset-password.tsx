import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";
import { useResetPasswordMutation } from "@/redux/features/auth/authApi";
import { toast } from "sonner";

export const ResetPasswordPage = () => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const navigate = useNavigate();
  const email = sessionStorage.getItem("forgotEmail") || "";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email) {
      toast.error("Please restart the reset flow from Forgot Password.");
      navigate("/auth/forgot-password");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      await resetPassword({ email, otp: sessionStorage.getItem("forgotEmailOtp") || "", password: newPassword }).unwrap();
      toast.success("Password updated successfully.");
      sessionStorage.removeItem("forgotEmail");
      sessionStorage.removeItem("forgotEmailOtp");
      navigate("/auth/login");
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Could not update password.");
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <h1 className="text-[28px] font-bold text-[#1A1A1A] mb-4 text-center">Set a new password</h1>
      <p className="text-gray-500 text-sm mb-10 text-center max-w-[340px]">
        Create a new password. Ensure it differs from previous ones for security
      </p>

      <form className="w-full space-y-6" onSubmit={handleSubmit}>
        <PasswordField
          label="New Password"
          value={newPassword}
          onChange={(value) => setNewPassword(value)}
          show={showNewPassword}
          onToggle={() => setShowNewPassword(!showNewPassword)}
        />
        <PasswordField
          label="Confirm New Password"
          value={confirmPassword}
          onChange={(value) => setConfirmPassword(value)}
          show={showConfirmPassword}
          onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
        />

        <div className="flex justify-center pt-4">
          <Button disabled={isLoading} type="submit" className="px-8 h-11 bg-[#00AAFF] hover:bg-[#0099EE] text-white rounded-lg border-none">
            {isLoading ? "Updating..." : "Update Password"}
          </Button>
        </div>
      </form>
    </div>
  );
};

const PasswordField = ({
  label,
  value,
  onChange,
  show,
  onToggle,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  show: boolean
  onToggle: () => void
}) => (
  <div className="space-y-2 text-left w-full">
    <label className="text-sm font-semibold text-gray-700">{label}</label>
    <div className="relative">
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={show ? "text" : "password"}
        placeholder="**********"
        className="w-full h-12 px-4 rounded-lg border border-gray-300 focus:outline-none focus:border-[#00AAFF]"
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  </div>
);
