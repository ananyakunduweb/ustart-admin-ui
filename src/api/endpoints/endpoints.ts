const normalizeBaseUrl = (value?: string) => {
  if (!value) return '';

  return value.endsWith('/') ? value : `${value}/`;
};

const withApiPath = (value?: string) => {
  const normalizedValue = normalizeBaseUrl(value);

  if (!normalizedValue) return '/api/';

  const withoutTrailingSlash = normalizedValue.replace(/\/+$/, '');

  if (withoutTrailingSlash.endsWith('/api')) {
    return normalizedValue;
  }

  if (withoutTrailingSlash.endsWith('/api/v1')) {
    return `${withoutTrailingSlash.replace(/\/v1$/, '')}/`;
  }

  return `${normalizedValue}api/`;
};

const withoutApiPath = (value?: string) => {
  const normalizedValue = normalizeBaseUrl(value);

  return normalizedValue.replace(/\/api\/v1\/?$/, '/').replace(/\/api\/?$/, '/');
};

export const baseUrl = normalizeBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL,
);
export const baseUrlApi = withApiPath(baseUrl);
export const baseUrlMedia = normalizeBaseUrl(
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL ||
    withoutApiPath(process.env.NEXT_PUBLIC_API_BASE_URL) ||
    'https://cdn.webskitterscdn.com/ustart',
);

export const getBaseUrlMedia = () => {
  return baseUrlMedia;
};

export const getSafeMediaUrl = (url: string) => {
  return url;
};

export const mediaUrl = (url?: string | null, path: string = 'users') => {
  const value = url?.trim();
  const baseMediaPath = getBaseUrlMedia();

  if (!value) {
    return '/next.svg';
  }

  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('data:')) {
    return getSafeMediaUrl(value);
  }

  const normalizedValue = value.replace(/^\/+/, '');

  const mediaPath = normalizedValue.replace(/^uploads\/+/, '');

  if (mediaPath.startsWith(`${path}/`)) {
    return baseMediaPath ? `${baseMediaPath}${mediaPath}` : `/${mediaPath}`;
  }

  const resolvedPath = `${path}/${mediaPath}`;

  return baseMediaPath ? `${baseMediaPath}${resolvedPath}` : `/${resolvedPath}`;
};

export const endpoints = {
  auth: {
    login: 'v1/auth/login',
    logout: 'v1/auth/logout',
    forgot: 'v1/auth/forgot-password',
    reset: 'v1/auth/reset-password',
    refresh: 'v1/auth/refresh',
    check: 'v1/users/summary/overview',
    profileDetails: 'v1/auth/profile-details',
    changePassword: 'v1/auth/change-password',
    revokeSessions: (userId: string) => `v1/admin/auth/sessions/${userId}`,
  },
  user: {
    users: {
      list: 'v1/users',
      summary: 'v1/users/summary/overview',
      get: (id: string) => `v1/users/${id}`,
      update: (id: string) => `v1/users/${id}`,
      delete: (id: string) => `v1/users/${id}`,
      changePassword: 'v1/auth/change-password',
    },
    fontend: {
      all: 'v1/users',
      save: 'v1/users',
      update: 'v1/users',
      delete: 'v1/users',
      status: 'v1/users',
    },
  },
  beautyProfiles: {
    getByUser: (userId: string) => `v1/beauty-profiles/users/${userId}`,
  },
  catalog: {
    brands: 'v1/admin/catalog/brands',
    brand: (id: string) => `v1/admin/catalog/brands/${id}`,
    categories: 'v1/admin/catalog/categories',
    category: (id: string) => `v1/admin/catalog/categories/${id}`,
    products: 'v1/admin/catalog/products',
    product: (id: string) => `v1/admin/catalog/products/${id}`,
    productMedia: (id: string) => `v1/admin/catalog/products/${id}/media`,
    productTags: (id: string) => `v1/admin/catalog/products/${id}/tags`,
  },
  taxonomy: {
    items: 'v1/admin/taxonomy/items',
    item: (id: string) => `v1/admin/taxonomy/items/${id}`,
  },
  moderation: {
    reports: 'v1/admin/moderation/reports',
    report: (id: string) => `v1/admin/moderation/reports/${id}`,
  },
  cms: {
    entries: 'v1/admin/cms/entries',
    entry: (id: string) => `v1/admin/cms/entries/${id}`,
    entryStatus: (id: string) => `v1/admin/cms/entries/${id}/status`,
    list: 'v1/admin/cms/entries',
    bySlug: (slug: string) => `v1/admin/cms/entries/${slug}`,
    privacyPolicy: {
      get: 'v1/admin/cms/entries/privacy-policy',
      update: 'v1/admin/cms/entries/privacy-policy',
    },
    termsConditions: {
      get: 'v1/admin/cms/entries/terms-conditions',
      update: 'v1/admin/cms/entries/terms-conditions',
    },
  },
  audit: {
    logs: 'v1/admin/audit/logs',
    log: (id: string) => `v1/admin/audit/logs/${id}`,
  },
  category: {
    all: 'v1/admin/catalog/categories',
    get: 'v1/admin/catalog/categories',
    update: 'v1/admin/catalog/categories',
    delete: 'v1/admin/catalog/categories',
    create: 'v1/admin/catalog/categories',
    status: 'v1/admin/catalog/categories',
  },
  faq: {
    faq: {
      all: 'v1/admin/cms/entries',
      get: 'v1/admin/cms/entries',
      update: 'v1/admin/cms/entries',
      delete: 'v1/admin/cms/entries',
      create: 'v1/admin/cms/entries',
      status: 'v1/admin/cms/entries',
    },
    category: {
      all: 'v1/admin/taxonomy/items',
      get: 'v1/admin/taxonomy/items',
      update: 'v1/admin/taxonomy/items',
      delete: 'v1/admin/taxonomy/items',
      create: 'v1/admin/taxonomy/items',
      status: 'v1/admin/taxonomy/items',
    },
  },
};
