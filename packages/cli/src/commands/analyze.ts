import { Analyzer, AnalyzerOptions } from '@underline/core';
import fg from 'fast-glob';
import ora from 'ora';
import { formatTerminalOutput, formatTable } from '../formatters/terminal';

export interface AnalyzeCommandOptions {
  framework?: 'react' | 'vue' | 'svelte';
  format?: 'tree' | 'table' | 'json';
  output?: string;
  failOn?: 'limited' | 'newly' | 'none';
  includeWidelyAvailable?: boolean;
}

export async function analyzeCommand(
  paths: string[],
  options: AnalyzeCommandOptions
): Promise<void> {
  const spinner = ora('Scanning files...').start();

  try {
    // Find all matching files
    const patterns = paths.length > 0 ? paths : ['**/*.{tsx,jsx,ts,js,css}'];
    const files = await fg(patterns, {
      ignore: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.next/**'],
      absolute: true,
    });

    spinner.text = `Found ${files.length} files, analyzing...`;

    // Analyze files
    const analyzer = new Analyzer({
      framework: options.framework || 'react',
      includeWidelyAvailable: options.includeWidelyAvailable !== false,
    });

    const summary = analyzer.analyzeFiles(files);
    spinner.succeed(`Analysis complete! Analyzed ${summary.totalFiles} files with features.`);

    // Format output
    let output: string;
    
    if (options.format === 'json') {
      output = JSON.stringify(summary, null, 2);
    } else if (options.format === 'table') {
      output = formatTable(summary);
    } else {
      output = formatTerminalOutput(summary);
    }

    console.log(output);

    // Check for failures
    if (options.failOn) {
      let shouldFail = false;
      let reason = '';

      if (options.failOn === 'limited' && summary.limitedAvailability > 0) {
        shouldFail = true;
        reason = `Found ${summary.limitedAvailability} features with limited availability`;
      } else if (options.failOn === 'newly' && (summary.limitedAvailability > 0 || summary.newlyAvailable > 0)) {
        shouldFail = true;
        reason = `Found ${summary.limitedAvailability + summary.newlyAvailable} features that are not widely available`;
      }

      if (shouldFail) {
        console.error(`\n❌ ${reason}`);
        process.exit(1);
      }
    }

  } catch (error) {
    spinner.fail('Analysis failed');
    console.error(error);
    process.exit(1);
  }
}

