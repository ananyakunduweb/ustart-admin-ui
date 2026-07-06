import { getBaseUrlMedia, getSafeMediaUrl, mediaUrl } from '@/api/endpoints/endpoints';

type ResolveMediaUrlOptions = {
  folder?: string;
  fallback?: string;
};

export const resolveMediaUrl = (
  value?: string | null,
  options: ResolveMediaUrlOptions = {},
) => {
  const { folder = 'users', fallback = '' } = options;
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    return fallback;
  }

  if (
    trimmedValue.startsWith('data:') ||
    trimmedValue.startsWith('blob:') ||
    trimmedValue.startsWith('http://') ||
    trimmedValue.startsWith('https://')
  ) {
    return getSafeMediaUrl(trimmedValue);
  }

  const normalizedValue = trimmedValue.replace(/^\/+/, '');
  const baseMediaUrl = getBaseUrlMedia();
  const buildDirectMediaUrl = (path: string) => {
    const normalizedPath = path.replace(/^\/+/, '');

    return baseMediaUrl ? `${baseMediaUrl}${normalizedPath}` : `/${normalizedPath}`;
  };
  const normalizedMediaPath = normalizedValue.startsWith('uploads/')
    ? normalizedValue.replace(/^uploads\/+/, '')
    : normalizedValue;

  if (normalizedValue.startsWith('uploads/')) {
    return buildDirectMediaUrl(normalizedMediaPath);
  }

  if (folder && normalizedMediaPath.startsWith(`${folder}/`)) {
    return buildDirectMediaUrl(normalizedMediaPath);
  }

  if (folder && !normalizedMediaPath.includes('/')) {
    return buildDirectMediaUrl(`${folder}/${normalizedMediaPath}`);
  }

  return folder ? mediaUrl(normalizedMediaPath, folder) : normalizedMediaPath;
};
