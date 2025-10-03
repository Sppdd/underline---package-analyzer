import { readFileSync, statSync } from 'fs';
import { extname } from 'path';
import { DetectedFeature, AnalyzedFeature, AnalysisResult, AnalysisSummary, AnalyzerOptions } from './types';
import { getFeatureBaseline } from './baseline/loader';
import { parseReactFile } from './parsers/react';
import { detectCSSFeatures } from './detectors/css';

export class Analyzer {
  private options: AnalyzerOptions;

  constructor(options: AnalyzerOptions = {}) {
    this.options = {
      framework: 'react',
      includeWidelyAvailable: true,
      ...options,
    };
  }

  analyzeFile(filepath: string): AnalysisResult {
    const ext = extname(filepath).toLowerCase();
    let detectedFeatures: DetectedFeature[] = [];

    try {
      // Check if file exists and is readable
      statSync(filepath);

      if (['.tsx', '.jsx', '.ts', '.js'].includes(ext)) {
        // Parse as React component
        detectedFeatures = parseReactFile(filepath);
      } else if (['.css', '.scss', '.sass'].includes(ext)) {
        // Parse as CSS
        const css = readFileSync(filepath, 'utf-8');
        detectedFeatures = detectCSSFeatures(css, filepath);
      }

      // Analyze each detected feature
      const analyzedFeatures = detectedFeatures.map(feature => this.analyzeFeature(feature));

      // Filter based on options
      const filteredFeatures = this.options.includeWidelyAvailable
        ? analyzedFeatures
        : analyzedFeatures.filter(f => f.baseline.status !== 'widely');

      return {
        file: filepath,
        features: filteredFeatures,
      };
    } catch (error) {
      console.warn(`Error analyzing ${filepath}:`, error);
      return {
        file: filepath,
        features: [],
      };
    }
  }

  analyzeFiles(filepaths: string[]): AnalysisSummary {
    const results: AnalysisResult[] = [];
    
    for (const filepath of filepaths) {
      const result = this.analyzeFile(filepath);
      if (result.features.length > 0) {
        results.push(result);
      }
    }

    // Calculate summary statistics
    const allFeatures = results.flatMap(r => r.features);
    const summary: AnalysisSummary = {
      totalFiles: results.length,
      totalFeatures: allFeatures.length,
      widelyAvailable: allFeatures.filter(f => f.baseline.status === 'widely').length,
      newlyAvailable: allFeatures.filter(f => f.baseline.status === 'newly').length,
      limitedAvailability: allFeatures.filter(f => f.baseline.status === 'limited').length,
      results,
    };

    return summary;
  }

  private analyzeFeature(feature: DetectedFeature): AnalyzedFeature {
    const baseline = getFeatureBaseline(feature.feature);
    
    let suggestion: string | undefined;
    if (baseline.status === 'limited') {
      suggestion = this.getSuggestion(feature.feature);
    }

    return {
      ...feature,
      baseline,
      suggestion,
    };
  }

  private getSuggestion(featureId: string): string {
    const suggestions: Record<string, string> = {
      'css-subgrid': 'Consider using nested grid containers as a fallback',
      'css-container-queries': 'Consider using media queries with JavaScript resize observer as fallback',
      'css-anchor-positioning': 'Consider using absolute positioning with JavaScript calculations',
      'css-has': 'Consider using JavaScript to add conditional classes',
      'aspect-ratio': 'Consider using padding-bottom percentage technique as fallback',
    };

    return suggestions[featureId] || 'Consider providing a fallback for older browsers';
  }
}

