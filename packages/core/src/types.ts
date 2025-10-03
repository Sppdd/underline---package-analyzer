export interface Location {
  file: string;
  line: number;
  column: number;
}

export interface DetectedFeature {
  type: 'css-property' | 'css-value' | 'css-selector' | 'css-at-rule' | 'html-element' | 'js-api';
  feature: string;
  subFeature?: string;
  location: Location;
  context: string;
}

export interface BaselineStatus {
  status: 'widely' | 'newly' | 'limited' | 'unknown';
  baseline: 'high' | 'low' | false;
  baselineHighDate?: string;
  baselineLowDate?: string;
  support: {
    chrome?: string;
    chrome_android?: string;
    edge?: string;
    firefox?: string;
    firefox_android?: string;
    safari?: string;
    safari_ios?: string;
  };
}

export interface AnalyzedFeature extends DetectedFeature {
  baseline: BaselineStatus;
  suggestion?: string;
}

export interface AnalysisResult {
  file: string;
  features: AnalyzedFeature[];
}

export interface AnalysisSummary {
  totalFiles: number;
  totalFeatures: number;
  widelyAvailable: number;
  newlyAvailable: number;
  limitedAvailability: number;
  results: AnalysisResult[];
}

export interface AnalyzerOptions {
  framework?: 'react' | 'vue' | 'svelte';
  target?: string;
  includeWidelyAvailable?: boolean;
}

