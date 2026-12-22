const avatarOptions = [
  { tokens: ["duy", "khang"], src: "/images/duy-khang.jpg" },
  { tokens: ["gia", "huy"], src: "/images/gia-huy.jpg" },
  { tokens: ["khanh", "phong"], src: "/images/khanh-phong.jpg" },
];

const onlineAvatarIds = [12, 21, 33, 47, 64];

export const fallbackAvatar = "https://i.pravatar.cc/150?img=12";

export function getAvatarForName(name) {
  const nameTokens = normalizeName(name);
  for (const avatar of avatarOptions) {
    if (avatar.tokens.every(token => nameTokens.includes(token))) {
      return avatar.src;
    }
  }

  return getOnlineAvatar(nameTokens);
}

function normalizeName(name) {
  return (typeof name === "string" ? name : "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLocaleLowerCase("vi")
    .split(/\s+/)
    .filter(Boolean);
}

function getOnlineAvatar(nameTokens) {
  const normalizedName = nameTokens.join("");
  let hash = 0;
  for (let index = 0; index < normalizedName.length; index += 1) {
    hash = (hash * 31 + normalizedName.charCodeAt(index)) >>> 0;
  }

  const imageId = onlineAvatarIds[hash % onlineAvatarIds.length];
  return `https://i.pravatar.cc/150?img=${imageId}`;
}
