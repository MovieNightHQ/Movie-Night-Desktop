import {
  forwardRef,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaBookmark,
  FaCircleExclamation,
  FaCloudArrowUp,
  FaCommentDots,
  FaSpinner,
} from "react-icons/fa6";
import { MdPlaylistPlay } from "react-icons/md";
import AppImage from "@/components/ui/AppImage";
import { routes } from "@/lib/routes";

const highlights = [
  {
    icon: FaBookmark,
    label: "Saved Bookmarks",
    detail: "Keep favorite movies & series in one place",
  },
  {
    icon: MdPlaylistPlay,
    label: "Custom Playlists",
    detail: "Create, organize & share watchlists",
  },
  {
    icon: FaCommentDots,
    label: "Comments & Reviews",
    detail: "Join discussions on titles you watch",
  },
  {
    icon: FaCloudArrowUp,
    label: "Cloud Account Sync",
    detail: "Your library stays synced across sessions",
  },
];

type AuthScreenProps = {
  mode: "login" | "signup" | "forgot";
  title: string;
  subtitle: string;
  asideTitle: string;
  asideBody: string;
  step?: 1 | 2;
  stepLabels?: [string, string];
  children: ReactNode;
};

export default function AuthScreen({
  mode,
  title,
  subtitle,
  asideTitle,
  asideBody,
  step,
  stepLabels = ["Details", "Verify"],
  children,
}: AuthScreenProps) {
  const { pathname } = useLocation();
  const isLogin = mode === "login" || pathname?.startsWith("/account/login");
  const isSignup = mode === "signup" || pathname?.startsWith("/account/signup");

  return (
    <div className="relative flex min-h-full w-full bg-black text-white">
      {/* Ambient Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <AppImage
          src="/install_page_background.png"
          alt=""
          fill
          className="object-cover object-center opacity-25 brightness-75"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/90 via-black/80 to-black" />
        <div
          className="absolute -top-24 left-[10%] h-[420px] w-[420px] rounded-full blur-[160px] opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />
        <div
          className="absolute -bottom-32 right-[-6%] h-[360px] w-[360px] rounded-full blur-[150px] opacity-15"
          style={{ backgroundColor: "var(--accent-color)" }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full items-stretch gap-6 lg:grid-cols-[0.94fr_1.06fr]">
          {/* Auth Card */}
          <section className="relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] shadow-2xl backdrop-blur-2xl">
            <div
              className="h-1 w-full"
              style={{
                background:
                  "linear-gradient(90deg, var(--accent-color), transparent)",
              }}
            />

            {/* Top Tab Switcher */}
            <div
              className="border-b border-white/10 px-4 pt-4 pb-3"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <div className="mb-3 flex items-center gap-3 lg:hidden">
                <Link to={routes.home()} className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black">
                    <AppImage
                      src="/favicon.png"
                      alt="Movie Night"
                      width={28}
                      height={28}
                      className="object-contain"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-base font-bold uppercase tracking-widest text-white">
                      Movie Night
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                      Desktop Edition
                    </span>
                  </div>
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-black/50 p-1">
                <Link
                  to={routes.login()}
                  className={`rounded-lg px-3 py-2 text-center text-xs font-semibold transition-all ${
                    isLogin
                      ? "text-white shadow-md"
                      : "text-neutral-400 hover:bg-white/[0.05] hover:text-white"
                  }`}
                  style={
                    isLogin
                      ? {
                          backgroundColor: "var(--accent-color)",
                          boxShadow: "0 4px 14px var(--accent-glow)",
                        }
                      : undefined
                  }
                >
                  Sign in
                </Link>
                <Link
                  to={routes.signup()}
                  className={`rounded-lg px-3 py-2 text-center text-xs font-semibold transition-all ${
                    isSignup
                      ? "text-white shadow-md"
                      : "text-neutral-400 hover:bg-white/[0.05] hover:text-white"
                  }`}
                  style={
                    isSignup
                      ? {
                          backgroundColor: "var(--accent-color)",
                          boxShadow: "0 4px 14px var(--accent-glow)",
                        }
                      : undefined
                  }
                >
                  Create account
                </Link>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              {step && (
                <ol
                  className="mb-5 flex items-center gap-3"
                  style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                >
                  <StepDot
                    index={1}
                    active={step === 1}
                    done={step > 1}
                    label={stepLabels[0]}
                  />
                  <span className="h-px flex-1 bg-white/10" />
                  <StepDot
                    index={2}
                    active={step === 2}
                    done={false}
                    label={stepLabels[1]}
                  />
                </ol>
              )}

              <span
                className="text-[11px] font-bold uppercase tracking-widest"
                style={{
                  color: "var(--accent-color)",
                  fontFamily: "var(--font-roboto), sans-serif",
                }}
              >
                {mode === "login"
                  ? "Welcome back"
                  : mode === "forgot"
                    ? "Account recovery"
                    : step === 2
                      ? "Almost there"
                      : "New account"}
              </span>

              <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white">
                {title}
              </h1>
              <p
                className="mt-1.5 text-xs sm:text-sm leading-relaxed text-neutral-400"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                {subtitle}
              </p>

              <div
                className="mt-6 flex flex-1 flex-col"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                {children}
              </div>
            </div>
          </section>

          {/* Aside Panel */}
          <aside className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur-2xl lg:flex">
            <div
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-[120px] opacity-20"
              style={{ backgroundColor: "var(--accent-color)" }}
            />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5">
                <AppImage
                  src="/favicon.png"
                  alt="Movie Night"
                  width={16}
                  height={16}
                  className="object-contain"
                />
                <span
                  className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-200"
                  style={{ fontFamily: "var(--font-roboto), sans-serif" }}
                >
                  Movie Night Desktop
                </span>
              </div>

              <h2 className="mt-6 max-w-md text-4xl font-bold uppercase tracking-wide leading-[1.1] text-white">
                {asideTitle}
              </h2>
              <p
                className="mt-3 max-w-md text-sm leading-relaxed text-neutral-400"
                style={{ fontFamily: "var(--font-roboto), sans-serif" }}
              >
                {asideBody}
              </p>
            </div>

            {/* 2x2 Bento Perks */}
            <div
              className="relative z-10 my-8 grid grid-cols-2 gap-3"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/10 bg-black/40 p-4 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                      <Icon
                        size={15}
                        style={{ color: "var(--accent-color)" }}
                      />
                    </div>
                    <p className="text-xs font-semibold text-white">
                      {item.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-neutral-400">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            <div
              className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5"
              style={{ fontFamily: "var(--font-roboto), sans-serif" }}
            >
              <span className="text-xs text-neutral-500">
                Prefer browsing locally?
              </span>
              <Link
                to={routes.home()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                Continue as Guest
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function StepDot({
  active,
  done,
  label,
  index,
}: {
  active: boolean;
  done: boolean;
  label: string;
  index: number;
}) {
  return (
    <li className="flex items-center gap-2">
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
          active || done
            ? "text-white"
            : "bg-white/5 text-neutral-500 border border-white/10"
        }`}
        style={
          active || done
            ? {
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 0 10px var(--accent-glow)",
              }
            : undefined
        }
      >
        {done ? "✓" : index}
      </span>
      <span
        className={`text-[11px] font-bold uppercase tracking-widest ${
          active ? "text-white" : "text-neutral-500"
        }`}
      >
        {label}
      </span>
    </li>
  );
}

export const authInputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 transition-colors focus:border-white/30 focus:bg-white/[0.06] focus:outline-none disabled:opacity-60";

export const authLabelClass =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-neutral-400";

export const authPrimaryButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";

export const authSecondaryButtonClass =
  "flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] py-2.5 text-sm font-semibold text-white transition-colors hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";

export function AuthAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs sm:text-[13px] text-red-200"
    >
      <FaCircleExclamation className="mt-0.5 shrink-0 text-red-400" size={14} />
      <p className="leading-relaxed">{message}</p>
    </div>
  );
}

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  error?: string;
};

export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(
  function AuthField(
    { label, icon, trailing, error, id, className = "", ...inputProps },
    ref,
  ) {
    const fieldId = id || inputProps.name;
    return (
      <div>
        {label ? (
          <label htmlFor={fieldId} className={authLabelClass}>
            {label}
          </label>
        ) : null}
        <div className="relative">
          {icon ? (
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500">
              {icon}
            </span>
          ) : null}
          <input
            ref={ref}
            id={fieldId}
            aria-invalid={Boolean(error)}
            className={`${authInputClass} ${icon ? "pl-10" : ""} ${
              trailing ? "pr-11" : ""
            } ${error ? "border-red-500/60 focus:border-red-500" : ""} ${className}`}
            {...inputProps}
          />
          {trailing}
        </div>
        {error ? (
          <p className="mt-1.5 text-xs text-red-400">{error}</p>
        ) : null}
      </div>
    );
  },
);

export function AuthPrimaryButton({
  loading,
  children,
  style,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type="submit"
      className={authPrimaryButtonClass}
      style={{
        backgroundColor: "var(--accent-color)",
        boxShadow: "0 6px 20px var(--accent-glow)",
        ...style,
      }}
      {...props}
      disabled={props.disabled || loading}
    >
      {loading ? <FaSpinner className="animate-spin" size={14} /> : null}
      {children}
    </button>
  );
}

export function AuthDivider({ label }: { label: string }) {
  return (
    <div className="my-5 flex items-center">
      <div className="h-px flex-1 bg-white/10" />
      <span className="px-3 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
        {label}
      </span>
      <div className="h-px flex-1 bg-white/10" />
    </div>
  );
}

export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const checks = [
    password.length >= 8,
    /[A-Za-z]/.test(password),
    /\d/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const labels = ["Weak", "Okay", "Strong"];
  const colors = ["bg-red-500", "bg-amber-500", "bg-emerald-500"];

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full ${
              i < score ? colors[score - 1] : "bg-white/10"
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-neutral-400">
        {labels[score - 1]}. Use 8+ characters with letters and a number.
      </p>
    </div>
  );
}

export function OtpInput({
  value,
  onChange,
  disabled,
  length = 8,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  length?: number;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const setDigit = (index: number, digit: string) => {
    const next = Array.from({ length }, (_, i) => value[i] ?? "");
    next[index] = digit;
    onChange(next.join("").replace(/\s/g, "").slice(0, length));
    if (digit && index < length - 1) refs.current[index + 1]?.focus();
  };

  return (
    <div
      className="flex justify-between gap-1.5"
      role="group"
      aria-label={`${length}-digit verification code`}
    >
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          value={value[index] ?? ""}
          onChange={(e) => {
            const digit = e.target.value.replace(/\D/g, "").slice(-1);
            setDigit(index, digit);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[index] && index > 0) {
              refs.current[index - 1]?.focus();
              onChange(value.slice(0, index - 1));
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const pasted = e.clipboardData
              .getData("text")
              .replace(/\D/g, "")
              .slice(0, length);
            if (pasted) {
              onChange(pasted);
              refs.current[Math.min(pasted.length, length - 1)]?.focus();
            }
          }}
          className="h-11 w-full min-w-0 rounded-xl border border-white/10 bg-white/[0.04] text-center text-base font-bold text-white transition-colors focus:border-white/35 focus:outline-none disabled:opacity-60"
        />
      ))}
    </div>
  );
}
