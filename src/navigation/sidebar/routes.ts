export enum ROUTES_TYPE {
  management = '/management',
  cms = '/cms',
  auth = '/auth',
  dashboard = '/dashboard',
  profile = '/profile',
  settings = '/settings',
}
export const ROUTES = {
  dashboard: ROUTES_TYPE.dashboard,
  dashboardDefault: `${ROUTES_TYPE.dashboard}/default`,
  profile: `${ROUTES_TYPE.dashboard}/profile`,
  settings: `${ROUTES_TYPE.dashboard}/settings`,
  adminCms: {
    list: `${ROUTES_TYPE.dashboard}/cms`,
    edit: (slug: string) => `${ROUTES_TYPE.dashboard}/cms/${slug}`,
  },
  users: {
    list: `${ROUTES_TYPE.dashboard}/users`,
    add: `${ROUTES_TYPE.dashboard}/users/add`,
    view: (id: string) => `${ROUTES_TYPE.dashboard}/users/${id}`,
    edit: (id: string) => `${ROUTES_TYPE.dashboard}/users/edit/${id}`,
  },

  auth: {
    login: `${ROUTES_TYPE.auth}/login`,
    signup: `${ROUTES_TYPE.auth}/sign-up`,
    forgetPassword: `${ROUTES_TYPE.auth}/forget-password`,
    changePassword: `${ROUTES_TYPE.auth}/change-password`,
  },
};
