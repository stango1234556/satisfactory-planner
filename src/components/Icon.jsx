import { iconUrl } from "../utils/icons";

// Game icon for an item or building id. Hides itself if the file is missing.

export default function Icon({ id, size = 20, className = "", title }) {
  if (!id) return null;
  return (
    <img
      src={iconUrl(id)}
      alt=""
      title={title}
      width={size}
      height={size}
      draggable={false}
      className={`icon ${className}`}
      onError={(event) => (event.currentTarget.style.visibility = "hidden")}
    />
  );
}
