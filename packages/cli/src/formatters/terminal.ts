import chalk from 'chalk';
import Table from 'cli-table3';
import { AnalysisSummary, AnalysisResult, AnalyzedFeature } from '@underline/core';

export function formatTerminalOutput(summary: AnalysisSummary): string {
  const output: string[] = [];

  // Header
  output.push('');
  output.push(chalk.bold.blue('📊 Baseline Analysis Report'));
  output.push(chalk.gray('─'.repeat(60)));
  output.push('');

  // Summary statistics
  output.push(chalk.bold('Summary:'));
  output.push(`  Files scanned: ${chalk.cyan(summary.totalFiles)}`);
  output.push(`  Features detected: ${chalk.cyan(summary.totalFeatures)}`);
  output.push('');
  
  const widelyPct = summary.totalFeatures > 0 
    ? Math.round((summary.widelyAvailable / summary.totalFeatures) * 100) 
    : 0;
  const newlyPct = summary.totalFeatures > 0 
    ? Math.round((summary.newlyAvailable / summary.totalFeatures) * 100) 
    : 0;
  const limitedPct = summary.totalFeatures > 0 
    ? Math.round((summary.limitedAvailability / summary.totalFeatures) * 100) 
    : 0;

  output.push(chalk.bold('Compatibility:'));
  output.push(`  ${chalk.green('✅')} Widely available: ${chalk.green(summary.widelyAvailable)} (${widelyPct}%)`);
  output.push(`  ${chalk.yellow('⚠️ ')} Newly available: ${chalk.yellow(summary.newlyAvailable)} (${newlyPct}%)`);
  output.push(`  ${chalk.red('❌')} Limited availability: ${chalk.red(summary.limitedAvailability)} (${limitedPct}%)`);
  output.push('');
  output.push(chalk.gray('─'.repeat(60)));
  output.push('');

  // Detailed results
  if (summary.results.length > 0) {
    output.push(chalk.bold('Detailed Results:'));
    output.push('');

    for (const result of summary.results) {
      output.push(formatFileResult(result));
      output.push('');
    }
  }

  return output.join('\n');
}

function formatFileResult(result: AnalysisResult): string {
  const output: string[] = [];
  
  output.push(chalk.bold.cyan(`File: ${result.file}`));
  
  // Group features by status
  const widelyFeatures = result.features.filter((f: AnalyzedFeature) => f.baseline.status === 'widely');
  const newlyFeatures = result.features.filter((f: AnalyzedFeature) => f.baseline.status === 'newly');
  const limitedFeatures = result.features.filter((f: AnalyzedFeature) => f.baseline.status === 'limited');

  if (widelyFeatures.length > 0) {
    output.push(chalk.green('  ✅ Widely Available Features:'));
    for (const feature of widelyFeatures) {
      output.push(formatFeature(feature, '    '));
    }
  }

  if (newlyFeatures.length > 0) {
    output.push(chalk.yellow('  ⚠️  Newly Available Features:'));
    for (const feature of newlyFeatures) {
      output.push(formatFeature(feature, '    '));
    }
  }

  if (limitedFeatures.length > 0) {
    output.push(chalk.red('  ❌ Limited Availability Features:'));
    for (const feature of limitedFeatures) {
      output.push(formatFeature(feature, '    '));
    }
  }

  return output.join('\n');
}

function formatFeature(feature: AnalyzedFeature, indent: string): string {
  const output: string[] = [];
  
  const featureName = feature.subFeature 
    ? `${feature.feature} (${feature.subFeature})`
    : feature.feature;
  
  const statusColor = feature.baseline.status === 'widely' ? chalk.green :
                     feature.baseline.status === 'newly' ? chalk.yellow :
                     chalk.red;
  
  output.push(`${indent}${statusColor('●')} ${chalk.bold(featureName)}`);
  output.push(`${indent}  ${chalk.gray(`Line ${feature.location.line}: ${feature.context}`)}`);
  
  // Display baseline status
  if (feature.baseline.baseline === 'high') {
    output.push(`${indent}  ${chalk.gray(`Baseline: Widely available`)}`);
    if (feature.baseline.baselineHighDate) {
      output.push(`${indent}  ${chalk.gray(`Since: ${feature.baseline.baselineHighDate}`)}`);
    }
  } else if (feature.baseline.baseline === 'low') {
    output.push(`${indent}  ${chalk.gray(`Baseline: Newly available`)}`);
    if (feature.baseline.baselineLowDate) {
      output.push(`${indent}  ${chalk.gray(`Since: ${feature.baseline.baselineLowDate}`)}`);
    }
  } else {
    output.push(`${indent}  ${chalk.gray('Baseline: Limited availability (not Baseline)')}`);
  }
  
  // Show browser support
  const support = feature.baseline.support;
  if (Object.keys(support).length > 0) {
    const supportStr = Object.entries(support)
      .filter(([_, version]) => version)
      .map(([browser, version]) => `${browser} ${version}`)
      .join(', ');
    if (supportStr) {
      output.push(`${indent}  ${chalk.gray(`Support: ${supportStr}`)}`);
    }
  }

  if (feature.suggestion) {
    output.push(`${indent}  ${chalk.blue('💡')} ${chalk.italic(feature.suggestion)}`);
  }

  return output.join('\n');
}

export function formatTable(summary: AnalysisSummary): string {
  const table = new Table({
    head: [
      chalk.bold('Feature'),
      chalk.bold('Status'),
      chalk.bold('Baseline'),
      chalk.bold('Count'),
    ],
    colWidths: [30, 15, 15, 10],
  });

  // Count features by name
  const featureCounts = new Map<string, { feature: AnalyzedFeature; count: number }>();
  
  for (const result of summary.results) {
    for (const feature of result.features) {
      const key = feature.feature;
      if (featureCounts.has(key)) {
        featureCounts.get(key)!.count++;
      } else {
        featureCounts.set(key, { feature, count: 1 });
      }
    }
  }

  // Sort by status priority (limited > newly > widely)
  const sorted = Array.from(featureCounts.values()).sort((a, b) => {
    const priority: Record<string, number> = { limited: 0, newly: 1, widely: 2, unknown: 3 };
    return priority[a.feature.baseline.status] - priority[b.feature.baseline.status];
  });

  for (const { feature, count } of sorted) {
    const statusEmoji = 
      feature.baseline.status === 'widely' ? chalk.green('✅') :
      feature.baseline.status === 'newly' ? chalk.yellow('⚠️ ') :
      chalk.red('❌');
    
    const baselineText = 
      feature.baseline.baseline === 'high' ? 'Widely available' :
      feature.baseline.baseline === 'low' ? 'Newly available' :
      chalk.gray('Limited');
    
    table.push([
      feature.feature,
      statusEmoji,
      baselineText,
      count.toString(),
    ]);
  }

  return table.toString();
}

