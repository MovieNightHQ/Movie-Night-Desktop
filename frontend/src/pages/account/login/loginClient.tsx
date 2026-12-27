import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { FaEnvelope, FaEye, FaEyeSlash, FaLock } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import AuthScreen, {
  AuthAlert,
  AuthDivider,
  AuthField,
  AuthPrimaryButton,
  authSecondaryButtonClass,
} from "@/components/ui/AuthScreen";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import {
  loginSchema,
  zodFormResolver,
  type LoginFormValues,
} from "@/lib/validations/auth";
import { loginUser } from "@/services/authService";
import { useUserStore } from "@/store/useUserStore";

export default function LoginClient() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const setUserStore = useUserStore((state) => state.setUser);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodFormResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const data = await loginUser(values.email, values.password);
      if (data.error || !data.user) {
        setServerError(
          data.error || "Could not sign in. Check your email and password.",
        );
        return;
      }
      setUserStore({
        id: data.user.id,
        email: data.user.email || "",
        name: data.user.user_metadata?.username || "User",
        avatar: data.user.user_metadata?.avatar_url || undefined,
      });
      showToast.success("Welcome back!");
      navigate(routes.dashboard());
    } catch (err) {
      console.error("Login error:", err);
      setServerError("Something went wrong. Please try again.");
    }
  };

  const handleGoogleLogin = () => {
    showToast.info("Google sign-in is coming to the desktop app soon.");
  };

  return (
    <AuthScreen
      mode="login"
      title="Sign in"
      subtitle="Access playlists, bookmarks, and NightGuide history on this desktop."
      asideTitle="Your cinema, on the desktop."
      asideBody="Sign in to keep watchlists, playlists, and recommendations synced across sessions."
    >
      <AuthAlert message={serverError} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4 text-left"
      >
        <AuthField
          label="Email Address"
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="name@example.com"
          disabled={isSubmitting}
          icon={<FaEnvelope size={13} />}
          error={errors.email?.message}
          {...register("email", {
            onChange: () => {
              if (serverError) setServerError(null);
            },
          })}
        />

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-[11px] font-bold uppercase tracking-widest text-neutral-400"
            >
              Password
            </label>
            <Link
              to={routes.forgotPassword()}
              className="text-xs font-semibold transition-opacity hover:opacity-80"
              style={{ color: "var(--accent-color)" }}
            >
              Forgot password?
            </Link>
          </div>
          <AuthField
            label=""
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            disabled={isSubmitting}
            icon={<FaLock size={13} />}
            error={errors.password?.message}
            trailing={
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 transition-colors hover:text-neutral-200 focus:outline-none cursor-pointer"
              >
                {showPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
              </button>
            }
            {...register("password", {
              onChange: () => {
                if (serverError) setServerError(null);
              },
            })}
          />
        </div>

        <div className="pt-1">
          <AuthPrimaryButton loading={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign In"}
          </AuthPrimaryButton>
        </div>
      </form>

      <AuthDivider label="Or continue with" />

      <button
        onClick={handleGoogleLogin}
        type="button"
        disabled={isSubmitting}
        className={authSecondaryButtonClass}
      >
        <FcGoogle className="text-xl" />
        <span>Google</span>
      </button>
    </AuthScreen>
  );
}
