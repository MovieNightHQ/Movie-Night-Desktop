import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaKey,
  FaLock,
} from "react-icons/fa";
import AuthScreen, {
  AuthAlert,
  AuthField,
  AuthPrimaryButton,
  PasswordStrength,
} from "@/components/ui/AuthScreen";
import { routes } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import {
  forgotEmailSchema,
  resetPasswordSchema,
  zodFormResolver,
  type ForgotEmailFormValues,
  type ResetPasswordFormValues,
} from "@/lib/validations/auth";
import {
  requestPasswordResetOtp,
  updateRecoveredPassword,
  verifyRecoveryOtp,
} from "@/services/authService";

export default function ForgotPasswordClient() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  const emailForm = useForm<ForgotEmailFormValues>({
    resolver: zodFormResolver(forgotEmailSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodFormResolver(resetPasswordSchema),
    defaultValues: { code: "", password: "", confirmPassword: "" },
  });

  const newPasswordValue = resetForm.watch("password");

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendIn]);

  const onSendResetCode = async (values: ForgotEmailFormValues) => {
    setServerError(null);
    const res = await requestPasswordResetOtp(values.email);
    if (res.error) {
      setServerError(res.error);
      return;
    }
    setEmail(values.email);
    setStep(2);
    setResendIn(45);
    showToast.success("Reset code sent to your email");
  };

  const onResetPassword = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    const verified = await verifyRecoveryOtp(email, values.code);
    if (verified.error) {
      setServerError(verified.error);
      return;
    }

    const updated = await updateRecoveredPassword(values.password);
    if (updated.error) {
      setServerError(updated.error);
      return;
    }

    showToast.success("Password updated! Please sign in.");
    navigate(routes.login());
  };

  const handleResend = async () => {
    if (resendIn > 0 || !email) return;
    setServerError(null);
    const res = await requestPasswordResetOtp(email);
    if (res.error) {
      setServerError(res.error);
      return;
    }
    setResendIn(45);
    showToast.success("A new reset code is on the way");
  };

  return (
    <AuthScreen
      mode="forgot"
      step={step}
      stepLabels={["Email", "Reset"]}
      title={step === 1 ? "Forgot password" : "Set new password"}
      subtitle={
        step === 1
          ? "Enter your account email and we will send a recovery code."
          : `Enter the code sent to ${email} and choose your new password.`
      }
      asideTitle="Back in your seat fast."
      asideBody="Reset your password directly inside Movie Night Desktop without leaving the app."
    >
      <AuthAlert message={serverError} />

      {step === 1 ? (
        <form
          onSubmit={emailForm.handleSubmit(onSendResetCode)}
          noValidate
          className="space-y-4 text-left"
        >
          <AuthField
            label="Email Address"
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="name@example.com"
            disabled={emailForm.formState.isSubmitting}
            icon={<FaEnvelope size={13} />}
            error={emailForm.formState.errors.email?.message}
            {...emailForm.register("email", {
              onChange: () => {
                if (serverError) setServerError(null);
              },
            })}
          />

          <div className="pt-1">
            <AuthPrimaryButton loading={emailForm.formState.isSubmitting}>
              {emailForm.formState.isSubmitting
                ? "Sending code..."
                : "Send Reset Code"}
            </AuthPrimaryButton>
          </div>
        </form>
      ) : (
        <form
          onSubmit={resetForm.handleSubmit(onResetPassword)}
          noValidate
          className="space-y-4 text-left"
        >
          <AuthField
            label="Recovery Code"
            type="text"
            inputMode="numeric"
            autoFocus
            placeholder="6 to 8-digit code"
            disabled={resetForm.formState.isSubmitting}
            icon={<FaKey size={13} />}
            error={resetForm.formState.errors.code?.message}
            {...resetForm.register("code", {
              onChange: () => {
                if (serverError) setServerError(null);
              },
            })}
          />

          <div>
            <AuthField
              label="New Password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              disabled={resetForm.formState.isSubmitting}
              icon={<FaLock size={13} />}
              error={resetForm.formState.errors.password?.message}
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
              {...resetForm.register("password", {
                onChange: () => {
                  if (serverError) setServerError(null);
                },
              })}
            />
            <PasswordStrength password={newPasswordValue} />
          </div>

          <AuthField
            label="Confirm New Password"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            disabled={resetForm.formState.isSubmitting}
            icon={<FaLock size={13} />}
            error={resetForm.formState.errors.confirmPassword?.message}
            trailing={
              <button
                type="button"
                aria-label={showConfirm ? "Hide password" : "Show password"}
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 transition-colors hover:text-neutral-200 focus:outline-none cursor-pointer"
              >
                {showConfirm ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
              </button>
            }
            {...resetForm.register("confirmPassword", {
              onChange: () => {
                if (serverError) setServerError(null);
              },
            })}
          />

          <AuthPrimaryButton loading={resetForm.formState.isSubmitting}>
            {resetForm.formState.isSubmitting
              ? "Updating password..."
              : "Reset Password"}
          </AuthPrimaryButton>

          <div className="flex items-center justify-between pt-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setServerError(null);
              }}
              className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              Change email
            </button>
            <button
              type="button"
              disabled={resendIn > 0}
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

      <div className="mt-6 pt-4 border-t border-white/10">
        <Link
          to={routes.login()}
          className="inline-flex items-center gap-2 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
        >
          <FaArrowLeft size={11} />
          <span>Back to Sign in</span>
        </Link>
      </div>
    </AuthScreen>
  );
}
