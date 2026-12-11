export type SectionId =
  | 'inicio'
  | 'presentacion'
  | 'objetivo'
  | 'analisis'
  | 'productos'
  | 'formulario';

export type AnalysisAnchorId = 'fortalezas' | 'debilidades';

export interface NavItem {
  readonly label: string;
  readonly section: SectionId;
}

export interface NavLink extends NavItem {
  readonly kind: 'link';
}

export interface AnalysisNavItem {
  readonly label: string;
  readonly anchor: AnalysisAnchorId;
}

export interface NavDropdown {
  readonly kind: 'dropdown';
  readonly label: string;
  readonly children: readonly AnalysisNavItem[];
}

export type MainNavItem = NavLink | NavDropdown;
