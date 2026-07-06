import { ROUTES } from './routes';

export type IconifyIconString = string;

export interface INavSubItem {
  title: string;
  url?: string;
  icon?: IconifyIconString;
  comingSoon?: boolean;
  subItems?: INavSubItem[];
}

export interface INavMainItem {
  title: string;
  url?: string;
  icon?: IconifyIconString;
  subItems?: INavSubItem[];
  comingSoon?: boolean;
}

export interface INavGroup {
  id: number;
  label?: string;
  items: INavMainItem[];
}

export const hiddenSidebarItems: INavGroup[] = [
  {
    id: 101,
    label: 'MANAGEMENT',
    items: [
      {
        title: 'Users',
        icon: 'mdi:account-group-outline',
        url: ROUTES.users.list,
      },
    ],
  },
  {
    id: 102,
    label: 'CMS',
    items: [
      {
        title: 'CMS Pages',
        url: ROUTES.adminCms.list,
        icon: 'mdi:file-document-edit-outline',
      },
    ],
  },
];

export const sidebarItems: INavGroup[] = [
  {
    id: 1,
    label: 'MANAGEMENT',
    items: [
      // {
      //   title: 'Users',
      //   icon: 'mdi:account-group-outline',
      //   url: ROUTES.users.list,
      // },

      {
        title: 'Category',
        icon: 'mdi:tags',
        url: '#',
      },

      {
        title: 'Products list',
        icon: 'mdi:package-variant-closed',
        url: '#',
      },

      {
        title: 'Order list',
        icon: 'mdi:clipboard-list-outline',
        url: '#',
      },
    ],
  },

  // {
  //   id: 2,
  //   label: 'CMS',
  //   items: [
  //     {
  //       title: 'CMS Pages',
  //       url: ROUTES.adminCms.list,
  //       icon: 'mdi:file-document-edit-outline',
  //     },
  //   ],
  // },
];

//   {
//     id: 3,
//     label: 'ORDER MANAGEMENT',
//     items: [
//       {
//         title: 'Products',
//         icon: 'mdi:package-variant',
//         subItems: [
//           {
//             title: 'Product List',
//             icon: 'mdi:format-list-bulleted',
//             url: '',
//           },
//           {
//             title: 'Add Product',
//             icon: 'mdi:plus-box-outline',
//             url: '',
//           },
//         ],
//       },
//       {
//         title: 'Orders',
//         icon: 'mdi:clipboard-list',
//         subItems: [
//           {
//             title: 'Order List',
//             icon: 'mdi:clipboard-list-outline',
//             url: '',
//           },
//           {
//             title: 'Order Detail',
//             icon: 'mdi:clipboard-text-outline',
//             url: '',
//           },
//         ],
//       },
//     ],
//   },
// ];
