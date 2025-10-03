import { BaselineStatus } from '../types';

// Import features directly from web-features package
// According to https://web.dev/articles/baseline-tools-web-features
let featuresData: any = null;

interface WebFeature {
  name: string;
  description?: string;
  status?: {
    baseline?: 'high' | 'low' | false;
    baseline_high_date?: string;
    baseline_low_date?: string;
    support?: {
      chrome?: string;
      chrome_android?: string;
      edge?: string;
      firefox?: string;
      firefox_android?: string;
      safari?: string;
      safari_ios?: string;
    };
  };
  compat_features?: string[];
}

interface WebFeaturesData {
  [key: string]: WebFeature;
}

export function loadBaselineData(): WebFeaturesData {
  if (featuresData) {
    return featuresData;
  }

  try {
    // Import from web-features package as recommended in
    // https://web.dev/articles/baseline-tools-web-features
    // The package exports features as the default export
    const webFeatures = require('web-features');
    featuresData = webFeatures.default || webFeatures;
    return featuresData;
  } catch (error) {
    console.warn('Failed to load web-features data:', error);
    featuresData = {};
    return {};
  }
}

export function getFeatureBaseline(featureId: string): BaselineStatus {
  const data = loadBaselineData();
  const feature = data[featureId];

  if (!feature || !feature.status) {
    return {
      status: 'unknown',
      baseline: false,
      support: {},
    };
  }

  const baseline = feature.status.baseline ?? false;
  let status: 'widely' | 'newly' | 'limited' | 'unknown' = 'unknown';

  // Map baseline values according to web-features specification:
  // - "high": Widely available (Baseline Widely available)
  // - "low": Newly available (Baseline Newly available)
  // - false: Limited availability (not Baseline)
  if (baseline === false) {
    status = 'limited';
  } else if (baseline === 'high') {
    status = 'widely';
  } else if (baseline === 'low') {
    status = 'newly';
  }

  return {
    status,
    baseline,
    baselineHighDate: feature.status.baseline_high_date,
    baselineLowDate: feature.status.baseline_low_date,
    support: feature.status.support || {},
  };
}

export function findFeatureByName(searchTerm: string): string | null {
  const data = loadBaselineData();
  
  // Direct match
  if (data[searchTerm]) {
    return searchTerm;
  }

  // Search in feature names and compat_features
  for (const [featureId, feature] of Object.entries(data)) {
    if (feature.name?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return featureId;
    }
    
    if (feature.compat_features?.some(cf => cf.includes(searchTerm))) {
      return featureId;
    }
  }

  return null;
}

