import {
  BuildingIcon,
  EyeIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  TruckIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react';

import { defineNav } from '@/shared/navigation/define-nav';

/** Single registry for app shell nav. IA: DESIGN.md → App shell / navegación. */
export const appNav = defineNav({
  brand: {
    title: 'Nexo',
    href: '/dashboard',
  },
  sections: [
    {
      id: 'trabajo',
      label: 'Trabajo',
      items: [
        {
          id: 'dashboard',
          title: 'Inicio',
          href: '/dashboard',
          match: 'exact',
          icon: LayoutDashboardIcon,
        },
        {
          id: 'clients',
          title: 'Clientes',
          href: '/clients',
          icon: UsersIcon,
          recordLabel: 'Cliente',
          description: 'Gestiona contactos para cotizaciones y cobros.',
        },
        {
          id: 'quotes',
          title: 'Cotizaciones',
          href: '/quotes',
          icon: FileTextIcon,
          description: 'Crea, emite y da seguimiento a tus propuestas comerciales.',
        },
        {
          id: 'suppliers',
          title: 'Proveedores',
          href: '/suppliers',
          icon: TruckIcon,
          recordLabel: 'Proveedor',
          description: 'Gestiona proveedores para pagos salientes.',
        },
        {
          id: 'payments',
          title: 'Pagos',
          href: '/payments',
          icon: WalletIcon,
          recordLabel: 'Pago',
          description: 'Registra pagos entrantes y salientes y su aplicación.',
        },
      ],
    },
    {
      id: 'herramientas',
      label: 'Herramientas',
      items: [
        {
          id: 'preview',
          title: 'Vista previa',
          href: '/preview',
          icon: EyeIcon,
        },
        {
          id: 'issuers',
          title: 'Emisores',
          href: '/settings/issuers',
          icon: BuildingIcon,
          recordLabel: 'Emisor',
          description: 'Administra los emisores usados para facturar y cotizar.',
        },
      ],
    },
  ],
});
