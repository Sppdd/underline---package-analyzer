#!/usr/bin/env node

import { Command } from 'commander';
import { analyzeCommand } from './commands/analyze';

const program = new Command();

program
  .name('underline')
  .description('Analyze framework components for Baseline web feature compatibility')
  .version('0.1.0');

program
  .command('analyze [paths...]')
  .description('Analyze files for web feature usage')
  .option('-f, --framework <framework>', 'Framework to analyze (react, vue, svelte)', 'react')
  .option('--format <format>', 'Output format (tree, table, json)', 'tree')
  .option('--no-include-widely-available', 'Exclude widely available features from output')
  .option('--fail-on <level>', 'Exit with error code if features found (limited, newly, none)', 'none')
  .option('-o, --output <file>', 'Output file (default: stdout)')
  .action(async (paths: string[], options: any) => {
    await analyzeCommand(paths, options);
  });

program.parse();

