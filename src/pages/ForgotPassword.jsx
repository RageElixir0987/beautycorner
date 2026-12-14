import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Loader2, ArrowLeft, KeyRound, MailCheck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_URL || "https://beautycorner-1.onrender.com";

  // step: "email" | "otp" | "reset"
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const encodedEmail = encodeURIComponent(email.trim());

  // Step 1: Request OTP email
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    try {
      setLoading(true);
      const res = await axios.post(`${baseUrl}/api/v1/user/forgot-password`, {
        email: email.trim(),
      });
      if (res.data?.success) {
        toast.add({
          title: "OTP Sent",
          description: res.data.message || "Check your email for the reset OTP.",
          type: "success",
        });
        setStep("otp");
      }
    } catch (error) {
      toast.add({
        title: "Error",
        description: error.response?.data?.message || "Failed to send OTP.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP via /verify-otp/:email
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim()) return;

    try {
      setLoading(true);
      const res = await axios.post(
        `${baseUrl}/api/v1/user/verify-otp/${encodedEmail}`,
        { otp: otp.trim() }
      );
      if (res.data?.success) {
        toast.add({
          title: "OTP Verified",
          description: res.data.message || "Now enter your new password.",
          type: "success",
        });
        setStep("reset");
      }
    } catch (error) {
      toast.add({
        title: "Invalid OTP",
        description: error.response?.data?.message || "OTP verification failed.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Change password via /change-password/:email
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      toast.add({
        title: "Missing Fields",
        description: "Please fill in both password fields.",
        type: "error",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.add({
        title: "Mismatch",
        description: "Passwords do not match.",
        type: "error",
      });
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(
        `${baseUrl}/api/v1/user/change-password/${encodedEmail}`,
        {
          newPassword,
          confirmPassword,
        }
      );
      if (res.data?.success) {
        toast.add({
          title: "Password Changed",
          description: res.data.message || "You can now log in with your new password.",
          type: "success",
        });
        navigate("/login");
      }
    } catch (error) {
      toast.add({
        title: "Reset Failed",
        description: error.response?.data?.message || "Could not change password.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4">
      <Card className="w-full max-w-sm shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            {step === "email" && <MailCheck className="w-5 h-5 text-pink-600" />}
            {step === "otp" && <ShieldCheck className="w-5 h-5 text-pink-600" />}
            {step === "reset" && <KeyRound className="w-5 h-5 text-pink-600" />}
            <CardTitle>
              {step === "email" && "Forgot Password"}
              {step === "otp" && "Verify OTP"}
              {step === "reset" && "Change Password"}
            </CardTitle>
          </div>
          <CardDescription>
            {step === "email" &&
              "Enter your registered email address to receive a password reset OTP."}
            {step === "otp" && `Enter the OTP sent to ${email}.`}
            {step === "reset" && "Create a new password for your account."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {step === "email" && (
            <form id="forgot-email-form" onSubmit={handleSendOtp} className="grid gap-3">
              <div className="grid gap-2">
                <Label htmlFor="reset-email">Email</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </form>
          )}

          {step === "otp" && (
            <form id="verify-otp-form" onSubmit={handleVerifyOtp} className="grid gap-3">
              <div className="grid gap-2">
                <Label htmlFor="reset-otp">Reset OTP</Label>
                <Input
                  id="reset-otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>
            </form>
          )}

          {step === "reset" && (
            <form id="change-password-form" onSubmit={handleChangePassword} className="grid gap-3">
              <div className="grid gap-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm new password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </form>
          )}
        </CardContent>

        <CardFooter className="flex-col gap-2">
          {step === "email" && (
            <Button
              type="submit"
              form="forgot-email-form"
              disabled={loading}
              className="w-full cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending OTP...
                </>
              ) : (
                "Send OTP"
              )}
            </Button>
          )}

          {step === "otp" && (
            <>
              <Button
                type="submit"
                form="verify-otp-form"
                disabled={loading}
                className="w-full cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify OTP"
                )}
              </Button>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="text-xs text-blue-600 hover:underline cursor-pointer"
              >
                Resend OTP
              </button>
            </>
          )}

          {step === "reset" && (
            <Button
              type="submit"
              form="change-password-form"
              disabled={loading}
              className="w-full cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating Password...
                </>
              ) : (
                "Change Password"
              )}
            </Button>
          )}

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900 mt-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Login
          </button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ForgotPassword;