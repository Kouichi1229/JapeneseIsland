/**
 * English-mode DOM audit: shared result types.
 */

import type { UncoveredState, ViewportId } from './plan';

export type SampleSource =
  | 'text'
  | 'aria-label'
  | 'title'
  | 'alt'
  | 'placeholder'
  | 'document-title';

export interface ResidualRecord {
  routeId: string;
  routeLabel: string;
  stateId: string;
  stateLabel: string;
  viewport: ViewportId;
  source: SampleSource;
  text: string;
  occurrences: number;
  selectors: string[];
  inDialog: boolean;
}

export interface ScreenshotEntry {
  routeId: string;
  routeLabel: string;
  stateId: string;
  stateLabel: string;
  viewport: ViewportId;
  file: string;
  width: number;
  height: number;
  dialogs: string[];
  residualCount: number;
}

export interface SkippedState {
  routeId: string;
  routeLabel: string;
  stateId: string;
  stateLabel: string;
  viewport: ViewportId;
  reason: string;
}

export interface AuditResult {
  generatedAt: string;
  baseUrl: string;
  outDir: string;
  viewports: Array<{ id: ViewportId; width: number; height: number }>;
  plannedStates: number;
  capturedStates: number;
  residuals: ResidualRecord[];
  screenshots: ScreenshotEntry[];
  skipped: SkippedState[];
  staticUncovered: readonly UncoveredState[];
  extraAllowlist: string[];
}

export const VISIBLE_TEXT_SOURCES: readonly SampleSource[] = ['text', 'document-title'];
