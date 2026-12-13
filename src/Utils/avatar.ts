export function getAvatar(photo?: string | null, seed = "User"): string {
  if (photo && photo.trim() !== "") {
    return photo;
  }
  return "https://api.dicebear.com/9.x/avataaars/svg?seed=" + encodeURIComponent(seed);
}
