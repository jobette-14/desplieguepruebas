import type { MainNavItem, NavItem, SectionId } from '../types/navigation';

export const MAIN_NAV_ITEMS: readonly MainNavItem[] = [
  { kind: 'link', label: 'Inicio', section: 'inicio' },
  { kind: 'link', label: 'Objetivos', section: 'objetivo' },
  {
    kind: 'dropdown',
    label: 'Análisis',
    children: [
      { label: 'Fortalezas', anchor: 'fortalezas' },
      { label: 'Debilidades', anchor: 'debilidades' },
    ],
  },
  { kind: 'link', label: 'Productos', section: 'productos' },
  { kind: 'link', label: 'Pedidos', section: 'formulario' },
];

export const SIDEBAR_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Presentación', section: 'presentacion' },
  { label: 'Objetivos', section: 'objetivo' },
  { label: 'Análisis', section: 'analisis' },
  { label: 'Productos', section: 'productos' },
  { label: 'Pedidos', section: 'formulario' },
];

export const SECTION_IDS: readonly SectionId[] = [
  'inicio',
  'presentacion',
  'objetivo',
  'analisis',
  'productos',
  'formulario',
];

export function isSectionId(value: string): value is SectionId {
  return SECTION_IDS.some((section) => section === value);
}
