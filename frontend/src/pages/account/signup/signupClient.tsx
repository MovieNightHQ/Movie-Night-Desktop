import { useEffect, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { FaEnvelope, FaEye, FaEyeSlash, FaLock, FaUser } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import AuthScreen, {
  AuthAlert,
  AuthDivider,
  AuthField,
  AuthPrimaryButton,
  OtpInput,
  PasswordStrength,
  authSecondaryButtonClass,
} from "@/components/ui/AuthScreen";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import {
  signupDetailsSchema,
  zodFormResolver,
  type SignupDetailsFormValues,
} from "@/lib/validations/auth";
import AvatarPicker from "@/components/ui/AvatarPicker";
import { signupUserStep1, verifySignupOtp } from "@/services/authService";

export default function SignupClient() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedAvatar, setSelectedAvatar] = useState<string>("");
  const [pendingUser, setPendingUser] = useState<SignupDetailsFormValues | null>(
    null,
  );
  const [verificationCode, setVerificationCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupDetailsFormValues>({
    resolver: zodFormResolver(signupDetailsSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendIn]);

  const sendSignup = async (values: SignupDetailsFormValues) => {
    const data = await signupUserStep1(
      values.email,
      values.password,
      values.username,
      selectedAvatar || undefined,
    );
    if (data.error) {
      throw new Error(data.error || "Signup failed");
    }
  };

  const onSubmitDetails = async (values: SignupDetailsFormValues) => {
    setServerError(null);
    try {
      await sendSignup(values);
      setPendingUser(values);
      setStep(2);
      setResendIn(45);
      showToast.success("Verification code sent to your email");
    } catch (err) {
      console.error("Signup error:", err);
      setServerError(err instanceof Error ? err.message : "Signup failed");
    }
  };

  const handleVerifySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (verifying || !pendingUser) return;
    setServerError(null);

    if (!/^\d{8}$/.test(verificationCode)) {
      setServerError("Enter the 8-digit verification code from your email.");
      return;
    }

    setVerifying(true);
    try {
      const data = await verifySignupOtp(pendingUser.email, verificationCode);
      if (data.error) {
        setServerError(data.error || "Verification failed");
        return;
      }
      showToast.success("Account verified! You can sign in now.");
      navigate(routes.login());
    } catch (err) {
      console.error("Verification error:", err);
      setServerError("Verification failed. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resendIn > 0 || verifying || !pendingUser) return;
    setServerError(null);
    setVerifying(true);
    try {
      await sendSignup(pendingUser);
      setResendIn(45);
      showToast.success("A new verification code is on the way");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Could not resend code",
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleGoogleSignup = () => {
    showToast.info("Google sign-up is coming to the desktop app soon.");
  };

  return (
    <AuthScreen
      mode="signup"
      step={step}
      stepLabels={["Details", "Verify"]}
      title={step === 1 ? "Create account" : "Verify email"}
      subtitle={
        step === 1
          ? "Save playlists and get NightGuide picks on this desktop."
          : `We sent an 8-digit code to ${pendingUser?.email ?? "your email"}. Paste or type it below.`
      }
      asideTitle="Start your watchlist here."
      asideBody="Create an account to keep bookmarks, playlists, and AI picks synced in the desktop app."
    >
      <AuthAlert message={serverError} />

      {step === 1 ? (
        <form
          onSubmit={handleSubmit(onSubmitDetails)}
          noValidate
          className="space-y-4 text-left"
        >
          <AuthField
            label="Username"
            type="text"
            autoComplete="username"
            autoFocus
            placeholder="e.g. John Doe"
            disabled={isSubmitting}
            icon={<FaUser size={13} />}
            error={errors.username?.message}
            {...register("username", {
              onChange: () => {
                if (serverError) setServerError(null);
              },
            })}
          />

          <AuthField
            label="Email Address"
            type="email"
            autoComplete="email"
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
            <AuthField
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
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
                  {showPassword ? (
                    <FaEyeSlash size={15} />
                  ) : (
                    <FaEye size={15} />
                  )}
                </button>
              }
              {...register("password", {
                onChange: () => {
                  if (serverError) setServerError(null);
                },
              })}
            />
            <PasswordStrength password={passwordValue} />
          </div>

          <AuthField
            label="Confirm Password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            disabled={isSubmitting}
            icon={<FaLock size={13} />}
            error={errors.confirmPassword?.message}
            trailing={
              <button
                type="button"
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 transition-colors hover:text-neutral-200 focus:outline-none cursor-pointer"
              >
                {showConfirmPassword ? (
                  <FaEyeSlash size={15} />
                ) : (
                  <FaEye size={15} />
                )}
              </button>
            }
            {...register("confirmPassword", {
              onChange: () => {
                if (serverError) setServerError(null);
              },
            })}
          />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                Choose Avatar (Optional)
              </span>
              {selectedAvatar && (
                <button
                  type="button"
                  onClick={() => setSelectedAvatar("")}
                  className="text-[11px] text-neutral-400 hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <AvatarPicker
              compact
              selectedUrl={selectedAvatar}
              onSelect={setSelectedAvatar}
            />
          </div>

          <div className="pt-1">
            <AuthPrimaryButton loading={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Continue"}
            </AuthPrimaryButton>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifySubmit} className="space-y-4 text-left">
          <div>
            <label className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
              8-digit verification code
            </label>
            <OtpInput
              value={verificationCode}
              onChange={(next) => {
                setVerificationCode(next);
                if (serverError) setServerError(null);
              }}
              disabled={verifying}
            />
          </div>

          <AuthPrimaryButton
            loading={verifying}
            disabled={verificationCode.length !== 8}
          >
            {verifying ? "Verifying..." : "Verify & Create Account"}
          </AuthPrimaryButton>

          <div className="flex items-center justify-between pt-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setVerificationCode("");
                setServerError(null);
              }}
              className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              Change email
            </button>
            <button
              type="button"
              disabled={resendIn > 0 || verifying}
              onClick={handleResend}
              className="font-semibold transition-opacity hover:opacity-80 disabled:text-neutral-500 cursor-pointer"
              style={
                resendIn > 0 ? undefined : { color: "var(--accent-color)" }
              }
            >
              {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
            </button>
          </div>
        </form>
      )}

      {step === 1 && (
        <>
          <AuthDivider label="Or sign up with" />
          <button
            onClick={handleGoogleSignup}
            type="button"
            disabled={isSubmitting}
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
