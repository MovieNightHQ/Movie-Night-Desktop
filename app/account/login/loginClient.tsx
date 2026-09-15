"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FcGoogle } from "react-icons/fc";
import { FaEye, FaEyeSlash, FaEnvelope, FaLock } from "react-icons/fa";
import { useUserStore } from "@/store/useUserStore";
import { loginUser } from "@/lib/services/authManager";
import AuthScreen, {
  AuthAlert,
  AuthDivider,
  AuthField,
  AuthPrimaryButton,
  authSecondaryButtonClass,
} from "@/components/ui/AuthScreen";

export default function LoginPage() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const setUserStore = useUserStore((state) => state.setUser);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      if (data.error || !data.user) {
        setError(data.error || "Could not sign in. Check your email and password.");
        return;
      }
      setUserStore({
        id: data.user.id,
        email: data.user.email || "",
        name: data.user.user_metadata?.username || "User",
      });
      toast.success("Welcome back");
      router.push("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    toast.info("Google sign-in is coming to the desktop app soon.");
  };

  return (
    <AuthScreen
      mode="login"
      title="Sign in"
      subtitle="Access playlists, bookmarks, and NightGuide history on this desktop."
      asideTitle="Your cinema, on the desktop."
      asideBody="Sign in to keep watchlists, playlists, and recommendations synced across sessions."
    >
      <AuthAlert message={error} />

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <AuthField
          ref={emailRef}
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

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-[10px] font-extrabold uppercase tracking-widest text-neutral-500"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() =>
                toast.info("Password reset isn't available in this desktop build yet.")
              }
              className="text-[11px] font-semibold text-red-500 transition-colors hover:text-red-400"
            >
              Forgot password?
            </button>
          </div>
          <AuthField
            label=""
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
            required
            disabled={loading}
            icon={<FaLock size={13} />}
            trailing={
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 transition-colors hover:text-neutral-300 focus:outline-none"
              >
                {showPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
              </button>
            }
          />
        </div>

        <div className="pt-1">
          <AuthPrimaryButton loading={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </AuthPrimaryButton>
        </div>
      </form>

      <AuthDivider label="Or continue with" />

      <button
        onClick={handleGoogleLogin}
        type="button"
        disabled={loading}
        className={authSecondaryButtonClass}
      >
        <FcGoogle className="text-xl" />
        <span>Google</span>
      </button>
    </AuthScreen>
  );
}
