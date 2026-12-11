import type { AnalysisAnchorId } from './navigation';

export interface AnalysisGroup {
  readonly id: AnalysisAnchorId;
  readonly title: string;
  readonly items: readonly string[];
}
