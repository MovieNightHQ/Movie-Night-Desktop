import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useForm } from "react-hook-form";
import { FaGlobe, FaLink, FaLock, FaPen, FaXmark } from "react-icons/fa6";
import { z } from "zod";
import type { Visibility } from "@/constant/types";
import { showToast } from "@/lib/toast";
import { zodFormResolver } from "@/lib/validations/auth";
import { updatePlaylistById } from "@/services/playlistService";

const editPlaylistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Playlist name must be at least 2 characters")
    .max(60, "Playlist name must be 60 characters or less"),
  description: z
    .string()
    .trim()
    .max(200, "Description must be 200 characters or less"),
  visibility: z.enum(["private", "unlisted", "public"]),
});

type EditPlaylistValues = z.infer<typeof editPlaylistSchema>;

interface EditPlaylistModalProps {
  isOpen: boolean;
  playlist: {
    id: string;
    name: string;
    description?: string;
    visibility: Visibility;
  } | null;
  onUpdated: (updated: {
    id: string;
    name: string;
    description: string;
    visibility: Visibility;
  }) => void;
  onClose: () => void;
}

export default function EditPlaylistModal({
  isOpen,
  playlist,
  onUpdated,
  onClose,
}: EditPlaylistModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EditPlaylistValues>({
    resolver: zodFormResolver(editPlaylistSchema),
    defaultValues: {
      name: "",
      description: "",
      visibility: "private",
    },
  });

  const selectedVisibility = watch("visibility");

  useEffect(() => {
    if (!isOpen || !playlist) return;
    reset({
      name: playlist.name || "",
      description: playlist.description || "",
      visibility: playlist.visibility || "private",
    });
    // Only reset form when modal opens for a playlist
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, playlist?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen || !playlist) return null;

  const onSubmit = async (values: EditPlaylistValues) => {
    try {
      const res = await updatePlaylistById(
        playlist.id,
        values.name,
        values.description,
        values.visibility,
      );
      if (res && "error" in res && res.error) {
        throw new Error(res.error);
      }
      onUpdated({
        id: playlist.id,
        name: values.name,
        description: values.description,
        visibility: values.visibility,
      });
      showToast.success("Playlist updated!");
      onClose();
    } catch (err) {
      console.error(err);
      showToast.error(
        err instanceof Error ? err.message : "Failed to update playlist",
      );
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
      className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
      style={{ fontFamily: "var(--font-roboto), sans-serif" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/95 shadow-2xl backdrop-blur-2xl"
      >
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-48 w-48 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: "var(--accent-color)" }}
        />

        <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5"
              style={{ color: "var(--accent-color)" }}
            >
              <FaPen size={13} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-white">Edit Playlist</h2>
              <p className="text-xs text-neutral-400">
                Update name, description, or visibility
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <FaXmark size={15} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="relative z-10 p-6 space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
              Playlist Name *
            </label>
            <input
              {...register("name")}
              autoFocus
              disabled={isSubmitting}
              placeholder="Playlist name"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-white/30"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
              Description (Optional)
            </label>
            <textarea
              {...register("description")}
              rows={3}
              disabled={isSubmitting}
              placeholder="Short description for this collection..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-white/30 resize-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-neutral-400">
              Visibility
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
              {(
                [
                  { id: "private", label: "Private", icon: FaLock },
                  { id: "unlisted", label: "Unlisted", icon: FaLink },
                  { id: "public", label: "Public", icon: FaGlobe },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = selectedVisibility === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setValue("visibility", opt.id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "text-white shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                    style={
                      active
                        ? { backgroundColor: "var(--accent-color)" }
                        : undefined
                    }
                  >
                    <Icon size={11} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/10">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: "var(--accent-color)",
                boxShadow: "0 4px 14px var(--accent-glow)",
              }}
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
