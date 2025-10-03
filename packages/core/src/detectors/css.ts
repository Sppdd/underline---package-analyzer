import postcss from 'postcss';
import { DetectedFeature } from '../types';

// Feature mapping for CSS properties and values
// Based on web-features package IDs from https://web.dev/articles/baseline-tools-web-features
const CSS_FEATURE_MAP: Record<string, string> = {
  // Grid
  'display:grid': 'grid',
  'grid-template-columns': 'grid',
  'grid-template-rows': 'grid',
  'subgrid': 'subgrid',
  
  // Flexbox
  'display:flex': 'flexbox',
  'flex-direction': 'flexbox',
  'flex-wrap': 'flexbox',
  
  // Container Queries
  'container-type': 'container-queries',
  'container-name': 'container-queries',
  '@container': 'container-queries',
  
  // Modern CSS
  'aspect-ratio': 'aspect-ratio',
  'gap': 'flexbox-gap',
  'color-mix': 'color-mix',
  'oklch': 'oklab-oklch',
  'oklab': 'oklab-oklch',
  'dvh': 'viewport-units',
  'dvw': 'viewport-units',
  'svh': 'viewport-units',
  'svw': 'viewport-units',
  'lvh': 'viewport-units',
  'lvw': 'viewport-units',
  
  // Selectors
  ':has': 'has',
  ':is': 'is',
  ':where': 'where',
  '::backdrop': 'backdrop',
  
  // At-rules
  '@layer': 'cascade-layers',
  '@scope': 'scope',
  
  // Position
  'position-anchor': 'anchor-positioning',
  'anchor-name': 'anchor-positioning',
};

export function detectCSSFeatures(css: string, filename: string): DetectedFeature[] {
  const features: DetectedFeature[] = [];

  try {
    const root = postcss.parse(css, { from: filename });

    root.walkAtRules((atRule) => {
      const atRuleName = `@${atRule.name}`;
      const featureId = CSS_FEATURE_MAP[atRuleName];

      if (featureId) {
        features.push({
          type: 'css-at-rule',
          feature: featureId,
          location: {
            file: filename,
            line: atRule.source?.start?.line || 0,
            column: atRule.source?.start?.column || 0,
          },
          context: atRule.toString().substring(0, 100),
        });
      }
    });

    root.walkDecls((decl) => {
      const prop = decl.prop;
      const value = decl.value;

      // Check property
      if (CSS_FEATURE_MAP[prop]) {
        features.push({
          type: 'css-property',
          feature: CSS_FEATURE_MAP[prop],
          location: {
            file: filename,
            line: decl.source?.start?.line || 0,
            column: decl.source?.start?.column || 0,
          },
          context: `${prop}: ${value}`,
        });
      }

      // Check for display values
      if (prop === 'display' && (value === 'grid' || value === 'flex')) {
        const featureId = CSS_FEATURE_MAP[`display:${value}`];
        if (featureId) {
          features.push({
            type: 'css-value',
            feature: featureId,
            location: {
              file: filename,
              line: decl.source?.start?.line || 0,
              column: decl.source?.start?.column || 0,
            },
            context: `${prop}: ${value}`,
          });
        }
      }

      // Check for subgrid
      if ((prop === 'grid-template-columns' || prop === 'grid-template-rows') && value.includes('subgrid')) {
        features.push({
          type: 'css-value',
          feature: CSS_FEATURE_MAP['subgrid'],
          subFeature: 'subgrid',
          location: {
            file: filename,
            line: decl.source?.start?.line || 0,
            column: decl.source?.start?.column || 0,
          },
          context: `${prop}: ${value}`,
        });
      }

      // Check for color functions
      if (value.includes('color-mix(')) {
        features.push({
          type: 'css-value',
          feature: CSS_FEATURE_MAP['color-mix'],
          location: {
            file: filename,
            line: decl.source?.start?.line || 0,
            column: decl.source?.start?.column || 0,
          },
          context: `${prop}: ${value}`,
        });
      }

      if (value.includes('oklch(') || value.includes('oklab(')) {
        features.push({
          type: 'css-value',
          feature: CSS_FEATURE_MAP['oklch'],
          location: {
            file: filename,
            line: decl.source?.start?.line || 0,
            column: decl.source?.start?.column || 0,
          },
          context: `${prop}: ${value}`,
        });
      }

      // Check for viewport units
      const viewportUnits = ['dvh', 'dvw', 'svh', 'svw', 'lvh', 'lvw'];
      for (const unit of viewportUnits) {
        if (value.includes(unit)) {
          features.push({
            type: 'css-value',
            feature: CSS_FEATURE_MAP[unit],
            subFeature: unit,
            location: {
              file: filename,
              line: decl.source?.start?.line || 0,
              column: decl.source?.start?.column || 0,
            },
            context: `${prop}: ${value}`,
          });
          break;
        }
      }
    });

    root.walkRules((rule) => {
      const selector = rule.selector;

      // Check for modern selectors
      const selectorPatterns = [':has', ':is', ':where', '::backdrop'];
      for (const pattern of selectorPatterns) {
        if (selector.includes(pattern)) {
          const featureId = CSS_FEATURE_MAP[pattern];
          if (featureId) {
            features.push({
              type: 'css-selector',
              feature: featureId,
              location: {
                file: filename,
                line: rule.source?.start?.line || 0,
                column: rule.source?.start?.column || 0,
              },
              context: selector.substring(0, 100),
            });
          }
        }
      }
    });
  } catch (error) {
    console.warn(`Failed to parse CSS in ${filename}:`, error);
  }

  return features;
}

