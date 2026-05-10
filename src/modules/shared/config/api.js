const LOCAL_API_ORIGIN = "http://127.0.0.1:8000";

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

function deriveOrigin() {
  const apiOriginEnv = import.meta.env.VITE_API_ORIGIN?.trim();
  const apiUrlEnv = import.meta.env.VITE_API_URL?.trim();

  if (apiOriginEnv) {
    return trimTrailingSlash(apiOriginEnv);
  }

  if (apiUrlEnv) {
    if (apiUrlEnv.startsWith("/")) {
      return "";
    }
    return trimTrailingSlash(apiUrlEnv).replace(/\/api\/v1$/, "");
  }

  return LOCAL_API_ORIGIN;
}

function deriveBaseUrl(origin) {
  const apiUrlEnv = import.meta.env.VITE_API_URL?.trim();

  if (apiUrlEnv) {
    const normalized = trimTrailingSlash(apiUrlEnv);
    return normalized.endsWith("/api/v1") ? normalized : `${normalized}/api/v1`;
  }

  return `${origin}/api/v1`;
}

export const API_ORIGIN = deriveOrigin();
export const API_BASE_URL = deriveBaseUrl(API_ORIGIN);

export function resolveStorageUrl(imagePath) {
  if (!imagePath) {
    return null;
  }

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  const normalizedPath = imagePath.startsWith("storage/")
    ? imagePath.slice("storage/".length)
    : imagePath;

  return `${API_ORIGIN}/storage/${normalizedPath.replace(/^\/+/, "")}`;
}
