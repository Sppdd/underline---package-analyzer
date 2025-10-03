import { parse } from '@babel/parser';
import traverse from '@babel/traverse';
import { readFileSync } from 'fs';
import { DetectedFeature } from '../types';
import { detectCSSFeatures } from '../detectors/css';

export function parseReactFile(filename: string): DetectedFeature[] {
  const features: DetectedFeature[] = [];
  const code = readFileSync(filename, 'utf-8');

  try {
    const ast = parse(code, {
      sourceType: 'module',
      plugins: ['jsx', 'typescript'],
    });

    traverse(ast, {
      // Detect inline styles with modern CSS
      JSXAttribute(path) {
        if (path.node.name.name === 'style' && path.node.value?.type === 'JSXExpressionContainer') {
          const value = path.node.value.expression;
          
          if (value.type === 'ObjectExpression') {
            value.properties.forEach((prop: any) => {
              if (prop.type === 'ObjectProperty' && prop.key.type === 'Identifier') {
                const styleProp = prop.key.name;
                
                // Convert camelCase to kebab-case
                const cssProp = styleProp.replace(/([A-Z])/g, '-$1').toLowerCase();
                
                // Check for aspect-ratio
                if (cssProp === 'aspect-ratio') {
                  features.push({
                    type: 'css-property',
                    feature: 'aspect-ratio',
                    location: {
                      file: filename,
                      line: prop.loc?.start.line || 0,
                      column: prop.loc?.start.column || 0,
                    },
                    context: `style={{ ${styleProp}: ... }}`,
                  });
                }

                // Check for gap
                if (cssProp === 'gap') {
                  features.push({
                    type: 'css-property',
                    feature: 'gap',
                    location: {
                      file: filename,
                      line: prop.loc?.start.line || 0,
                      column: prop.loc?.start.column || 0,
                    },
                    context: `style={{ ${styleProp}: ... }}`,
                  });
                }
              }
            });
          }
        }
      },

      // Detect HTML elements
      JSXElement(path) {
        const openingElement = path.node.openingElement;
        if (openingElement.name.type === 'JSXIdentifier') {
          const elementName = openingElement.name.name;
          
          // Check for modern HTML elements
          const modernElements: Record<string, string> = {
            'dialog': 'dialog',
            // Add more as needed
          };

          if (modernElements[elementName.toLowerCase()]) {
            features.push({
              type: 'html-element',
              feature: modernElements[elementName.toLowerCase()],
              location: {
                file: filename,
                line: openingElement.loc?.start.line || 0,
                column: openingElement.loc?.start.column || 0,
              },
              context: `<${elementName}>`,
            });
          }
        }
      },

      // Detect JavaScript APIs
      NewExpression(path) {
        if (path.node.callee.type === 'Identifier') {
          const apiName = path.node.callee.name;
          
          const modernAPIs: Record<string, string> = {
            'IntersectionObserver': 'intersection-observer',
            'ResizeObserver': 'resize-observer',
            'MutationObserver': 'mutation-observer',
          };

          if (modernAPIs[apiName]) {
            features.push({
              type: 'js-api',
              feature: modernAPIs[apiName],
              location: {
                file: filename,
                line: path.node.loc?.start.line || 0,
                column: path.node.loc?.start.column || 0,
              },
              context: `new ${apiName}()`,
            });
          }
        }
      },

      // Detect styled-components/emotion
      TaggedTemplateExpression(path) {
        if (path.node.tag.type === 'Identifier' || 
            (path.node.tag.type === 'MemberExpression' && 
             path.node.tag.object.type === 'Identifier')) {
          
          const quasi = path.node.quasi;
          const cssCode = quasi.quasis.map(q => q.value.raw).join('');
          
          // Detect CSS features in template literal
          const cssFeatures = detectCSSFeatures(cssCode, filename);
          features.push(...cssFeatures);
        }
      },
    });

    // Check for external CSS files (look for .css imports)
    // This is a simplified approach - in production you'd want to follow the imports
    const cssImportRegex = /import\s+['"]([^'"]+\.css)['"]/g;
    let match;
    while ((match = cssImportRegex.exec(code)) !== null) {
      // Note: We could parse these CSS files here if needed
      // For now, we'll just note that CSS imports exist
    }

  } catch (error) {
    console.warn(`Failed to parse ${filename}:`, error);
  }

  return features;
}

