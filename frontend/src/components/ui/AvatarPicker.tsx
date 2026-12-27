import { useQuery } from "@tanstack/react-query";
import { FaCheck } from "react-icons/fa6";
import AppImage from "@/components/ui/AppImage";
import { listPublicAvatars } from "@/services/authService";

interface AvatarPickerProps {
  selectedUrl?: string;
  onSelect: (url: string) => void;
  compact?: boolean;
}

export default function AvatarPicker({
  selectedUrl,
  onSelect,
  compact = false,
}: AvatarPickerProps) {
  const { data: avatars = [], isLoading } = useQuery({
    queryKey: ["public-avatars"],
    queryFn: listPublicAvatars,
    staleTime: 1000 * 60 * 30,
  });

  if (isLoading) {
    return (
      <div
        className={`grid gap-2.5 ${
          compact ? "grid-cols-5 sm:grid-cols-6" : "grid-cols-4 sm:grid-cols-5"
        }`}
      >
        {Array.from({ length: compact ? 6 : 10 }).map((_, idx) => (
          <div
            key={idx}
            className="aspect-square rounded-2xl bg-white/[0.06] animate-pulse border border-white/10"
          />
        ))}
      </div>
    );
  }

  if (avatars.length === 0) {
    return (
      <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs text-neutral-400">
        No preset avatars found in storage right now.
      </p>
    );
  }

  return (
    <div
      className={`grid gap-2.5 ${
        compact
          ? "grid-cols-5 sm:grid-cols-6 max-h-36 overflow-y-auto pr-1 custom-scrollbar"
          : "grid-cols-3 sm:grid-cols-4 md:grid-cols-5 max-h-72 overflow-y-auto pr-1 custom-scrollbar"
      }`}
    >
      {avatars.map((avatar) => {
        const isSelected = selectedUrl === avatar.url;
        return (
          <button
            key={avatar.url}
            type="button"
            onClick={() => onSelect(avatar.url)}
            title={avatar.name}
            className={`group relative aspect-square overflow-hidden rounded-2xl border bg-neutral-900 transition-all cursor-pointer ${
              isSelected
                ? "scale-[0.98]"
                : "border-white/10 opacity-80 hover:opacity-100 hover:border-white/30"
            }`}
            style={
              isSelected
                ? {
                    borderColor: "var(--accent-color)",
                    boxShadow: "0 0 14px var(--accent-glow)",
                  }
                : undefined
            }
          >
            <AppImage
              src={avatar.url}
              alt={avatar.name}
              fill
              className="object-cover transition-transform duration-200 group-hover:scale-105"
            />
            {isSelected && (
              <span
                className="absolute right-1.5 bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white shadow-md"
                style={{ backgroundColor: "var(--accent-color)" }}
              >
                <FaCheck size={9} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
