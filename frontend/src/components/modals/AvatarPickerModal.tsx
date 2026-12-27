import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaUserSlash, FaXmark } from "react-icons/fa6";
import AvatarPicker from "@/components/ui/AvatarPicker";
import UserAvatar from "@/components/ui/UserAvatar";
import { showToast } from "@/lib/toast";
import { updateUserAvatar as updateRemoteAvatar } from "@/services/authService";
import { useUserStore } from "@/store/useUserStore";

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AvatarPickerModal({
  isOpen,
  onClose,
}: AvatarPickerModalProps) {
  const user = useUserStore((state) => state.user);
  const currentAvatar = user?.avatar || "";
  const setStoreAvatar = useUserStore((state) => state.updateUserAvatar);
  const [draft, setDraft] = useState(currentAvatar);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(currentAvatar);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, currentAvatar, onClose]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await updateRemoteAvatar(draft);
      if (res.error) {
        showToast.error(res.error);
        return;
      }
      setStoreAvatar(draft || undefined);
      showToast.success(
        draft ? "Profile avatar updated!" : "Switched to initials avatar!",
      );
      onClose();
    } catch {
      showToast.error("Could not update avatar. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
      style={{ fontFamily: "var(--font-roboto), sans-serif" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/95 shadow-2xl backdrop-blur-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-20 rounded-full bg-black/50 p-2 text-neutral-300 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
        >
          <FaXmark size={15} />
        </button>

        {/* Facebook-style Cover + Centered Profile Preview */}
        <div className="relative">
          <div
            className="h-24 w-full opacity-35"
            style={{
              background:
                "linear-gradient(135deg, var(--accent-color), rgba(0,0,0,0.4))",
            }}
          />

          <div className="relative z-10 -mt-14 flex flex-col items-center px-6 text-center">
            <div className="relative h-28 w-28 overflow-hidden rounded-full shadow-[0_0_24px_var(--accent-glow)]">
              <UserAvatar
                src={draft || undefined}
                name={user?.name || "User"}
                sizeClass="h-full w-full"
                textClass="text-3xl"
                roundedClass="rounded-full"
              />
            </div>

            <h2 className="mt-3 text-xl font-bold text-white tracking-wide">
              {user?.name || "User"}
            </h2>
            {user?.email && (
              <p className="mt-0.5 text-xs text-neutral-400">{user.email}</p>
            )}
          </div>
        </div>

        {/* Picker */}
        <div className="relative z-10 px-6 pt-5 pb-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
              Choose Avatar
            </span>
            <button
              type="button"
              onClick={() => setDraft("")}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                draft === ""
                  ? "border-white/30 bg-white/10 text-white"
                  : "border-white/10 bg-white/[0.03] text-neutral-400 hover:border-white/25 hover:text-white"
              }`}
            >
              <FaUserSlash size={10} />
              <span>Use Initials Only</span>
            </button>
          </div>

          <AvatarPicker selectedUrl={draft} onSelect={setDraft} />
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-end gap-2.5 border-t border-white/10 bg-black/30 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || draft === currentAvatar}
            onClick={() => void handleSave()}
            className="rounded-xl px-5 py-2 text-xs font-semibold text-white transition-all hover:opacity-90 disabled:opacity-45 cursor-pointer"
            style={{
              backgroundColor: "var(--accent-color)",
              boxShadow: "0 4px 14px var(--accent-glow)",
            }}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
