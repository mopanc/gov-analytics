import type { ComponentType, SVGProps } from 'react';
import {
  HomeIcon,
  EyeIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChartBarIcon,
  DocumentTextIcon,
  UserGroupIcon,
  MapPinIcon,
  GlobeIcon,
  LockIcon,
  DatabaseIcon,
  ScaleIcon,
  BookOpenIcon,
} from '@/components/icons';

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  disabled?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const dashboardItem: NavItem = {
  label: 'Dashboard',
  href: '/',
  icon: HomeIcon,
};

export const navSections: NavSection[] = [
  {
    title: 'ORCAMENTO DO ESTADO',
    items: [
      { label: 'Visao Geral', href: '/orcamento', icon: EyeIcon },
      { label: 'Receitas', href: '/orcamento/receitas', icon: ArrowUpIcon },
      { label: 'Despesas', href: '/orcamento/despesas', icon: ArrowDownIcon },
      { label: 'Analytics', href: '/orcamento/analytics', icon: ChartBarIcon },
    ],
  },
  {
    title: 'CONTRATACAO PUBLICA',
    items: [
      { label: 'Contratos', href: '/contratacao/contratos', icon: DocumentTextIcon },
      { label: 'Fornecedores', href: '/contratacao/fornecedores', icon: UserGroupIcon },
      { label: 'Mapa', href: '/contratacao/mapa', icon: MapPinIcon },
      { label: 'Analytics', href: '/contratacao/analytics', icon: ChartBarIcon },
    ],
  },
  {
    title: 'PANORAMA',
    items: [
      { label: 'Governos', href: '/panorama/governos', icon: GlobeIcon, disabled: true },
      { label: 'Geografico', href: '/panorama/geografico', icon: MapPinIcon, disabled: true },
      { label: 'Tendencias', href: '/panorama/tendencias', icon: ChartBarIcon, disabled: true },
    ],
  },
  {
    title: 'REFERÊNCIA',
    items: [
      { label: 'Fontes de Dados', href: '/referencia/fontes', icon: DatabaseIcon },
      { label: 'Metodologia', href: '/referencia/metodologia', icon: ScaleIcon },
      { label: 'Glossário', href: '/referencia/glossario', icon: BookOpenIcon },
    ],
  },
];

// Flat list of all navigable items (for active state matching)
export const allNavItems: NavItem[] = [
  dashboardItem,
  ...navSections.flatMap((s) => s.items),
];
