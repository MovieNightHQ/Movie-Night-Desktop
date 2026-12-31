import AppImage from "@/components/ui/AppImage";
import { getInitials } from "@/lib/generateMovieAvatar";

interface UserAvatarProps {
  src?: string;
  name?: string;
  sizeClass?: string;
  textClass?: string;
  roundedClass?: string;
}

export default function UserAvatar({
  src,
  name = "User",
  sizeClass = "h-12 w-12",
  textClass = "text-base",
  roundedClass = "rounded-full",
}: UserAvatarProps) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${sizeClass} ${roundedClass}`}>
        <AppImage
          src={src}
          alt={name}
          fill
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center font-bold uppercase text-white select-none ${sizeClass} ${textClass} ${roundedClass}`}
      style={{ backgroundColor: "var(--accent-color)" }}
    >
      {getInitials(name)}
    </div>
  );
}
