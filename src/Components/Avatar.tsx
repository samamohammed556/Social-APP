import { useState } from "react";
import { getAvatar } from "../Utils/avatar";

interface AvatarProps {
  photo?: string | null;
  seed?: string;
  alt?: string;
  className?: string;
}

export default function Avatar({
  photo,
  seed = "User",
  alt,
  className = "h-10 w-10",
}: AvatarProps) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const src =
    photo && photo !== failedPhoto
      ? getAvatar(photo, seed)
      : getAvatar("", seed);

  return (
    <img
      src={src}
      alt={alt ?? seed}
      onError={() => {
        if (photo && photo !== failedPhoto) {
          setFailedPhoto(photo);
        }
      }}
      className={`${className} shrink-0 rounded-full object-cover bg-slate-200`}
    />
  );
}
