import type { AnalysisGroup } from '../types/analysis';

export const ANALYSIS_GROUPS: readonly AnalysisGroup[] = [
  {
    id: 'fortalezas',
    title: 'Fortalezas',
    items: [
      'Productos de calidad.',
      'Atención personalizada.',
      'Posibilidad de automatizar los procesos.',
      'Información organizada en un solo sistema.',
    ],
  },
  {
    id: 'debilidades',
    title: 'Debilidades',
    items: [
      'Inversión inicial en equipos y programas.',
      'Necesidad de capacitar al personal.',
      'Dependencia de la conexión a internet.',
    ],
  },
];
