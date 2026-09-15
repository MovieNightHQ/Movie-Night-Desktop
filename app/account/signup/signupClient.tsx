"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FcGoogle } from "react-icons/fc";
import { signupUserStep1, verifySignupOtp } from "@/lib/services/authManager";
import {
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaUser,
} from "react-icons/fa";
import AuthScreen, {
  AuthAlert,
  AuthDivider,
  AuthField,
  AuthPrimaryButton,
  OtpInput,
  PasswordStrength,
  authSecondaryButtonClass,
} from "@/components/ui/AuthScreen";

export default function SignupPage() {
  const router = useRouter();
  const usernameRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (step === 1) usernameRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendIn]);

  const passwordsMatch =
    confirmPassword.length === 0 || confirmPassword === password;

  const sendSignup = async () => {
    const data = await signupUserStep1(email, password, username);
    if (data.error) {
      throw new Error(data.error || "Signup failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    if (step === 1) {
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (password.length < 8) {
        setError("Use at least 8 characters for your password.");
        return;
      }
      setLoading(true);
      try {
        await sendSignup();
        setStep(2);
        setResendIn(45);
        toast.success("Verification code sent");
      } catch (err) {
        console.error("Signup error:", err);
        setError(err instanceof Error ? err.message : "Signup failed");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (verificationCode.length !== 8) {
      setError("Enter the 8-digit code from your email.");
      return;
    }

    setLoading(true);
    try {
      const data = await verifySignupOtp(email, verificationCode);
      if (data.error) {
        setError(data.error || "Verification failed");
        return;
      }
      toast.success("Account verified. You can sign in now.");
      router.push("/account/login");
    } catch (err) {
      console.error("Verification error:", err);
      setError("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendIn > 0 || loading) return;
    setError(null);
    setLoading(true);
    try {
      await sendSignup();
      setResendIn(45);
      toast.success("A new code is on the way");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    toast.info("Google sign-up is coming to the desktop app soon.");
  };

  return (
    <AuthScreen
      mode="signup"
      signupStep={step}
      title={step === 1 ? "Create account" : "Verify email"}
      subtitle={
        step === 1
          ? "Save playlists and get NightGuide picks on this desktop."
          : `We sent an 8-digit code to ${email}. Paste it or type it below.`
      }
      asideTitle="Start your watchlist here."
      asideBody="Create an account to keep bookmarks, playlists, and AI picks synced in the desktop app."
    >
      <AuthAlert message={error} />

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        {step === 1 ? (
          <>
            <AuthField
              ref={usernameRef}
              label="Username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="e.g. John Doe"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError(null);
              }}
              required
              disabled={loading}
              icon={<FaUser size={13} />}
            />

            <AuthField
              label="Email Address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              required
              disabled={loading}
              icon={<FaEnvelope size={13} />}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <AuthField
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  required
                  minLength={8}
                  disabled={loading}
                  icon={<FaLock size={13} />}
                  trailing={
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 transition-colors hover:text-neutral-300 focus:outline-none"
                    >
                      {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                    </button>
                  }
                />
                <PasswordStrength password={password} />
              </div>

              <div>
                <AuthField
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading}
                  error={
                    confirmPassword.length > 0 && !passwordsMatch
                      ? "Passwords do not match."
                      : undefined
                  }
                  icon={<FaLock size={13} />}
                  trailing={
                    <button
                      type="button"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 transition-colors hover:text-neutral-300 focus:outline-none"
                    >
                      {showConfirmPassword ? (
                        <FaEyeSlash size={14} />
                      ) : (
                        <FaEye size={14} />
                      )}
                    </button>
                  }
                />
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
                8-Digit Verification Code
              </p>
              <OtpInput
                value={verificationCode}
                onChange={(next) => {
                  setVerificationCode(next);
                  if (error) setError(null);
                }}
                disabled={loading}
              />
              <p className="mt-2 text-center text-[11px] text-neutral-500">
                {verificationCode.length}/8 · Check spam if it is not in your inbox.
              </p>
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setVerificationCode("");
                  setError(null);
                }}
                className="text-xs font-semibold text-neutral-500 transition-colors hover:text-white"
              >
                Edit details
              </button>
              <span className="text-neutral-800">|</span>
              <button
                type="button"
                onClick={handleResend}
                disabled={resendIn > 0 || loading}
                className="text-xs font-semibold text-red-500 transition-colors hover:text-red-400 disabled:cursor-not-allowed disabled:text-neutral-600"
              >
                {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
              </button>
            </div>
          </div>
        )}

        <div className="pt-1">
          <AuthPrimaryButton
            loading={loading}
            disabled={step === 2 && verificationCode.length !== 8}
          >
            {loading
              ? step === 1
                ? "Creating account..."
                : "Verifying..."
              : step === 1
                ? "Continue"
                : "Verify Code"}
          </AuthPrimaryButton>
        </div>
      </form>

      {step === 1 && (
        <>
          <AuthDivider label="Or sign up with" />
          <button
            onClick={handleGoogleSignup}
            type="button"
            disabled={loading}
            className={authSecondaryButtonClass}
          >
            <FcGoogle className="text-xl" />
            <span>Google</span>
          </button>
        </>
      )}
    </AuthScreen>
  );
}
