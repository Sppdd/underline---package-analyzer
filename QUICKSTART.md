# Underline Package - Quick Start

## Installation

```bash
# From the project root
npm install
npm run build

# Link the CLI globally
cd packages/cli
npm link
```

## Basic Usage

### Analyze React components

```bash
# Analyze a directory
underline analyze src/

# Analyze with glob patterns
underline analyze "src/**/*.{tsx,jsx,css}"
```

### Output Formats

#### Tree view (default)
```bash
underline analyze src/ --format tree
```

Shows a hierarchical view of features grouped by file and compatibility status.

#### Table view
```bash
underline analyze src/ --format table
```

Shows a compact table with feature counts.

#### JSON output
```bash
underline analyze src/ --format json
```

Machine-readable JSON for CI/CD integration.

### Options

#### Show all features (including widely available)
```bash
underline analyze src/
```

#### Hide widely available features
```bash
underline analyze src/ --no-include-widely-available
```

#### CI/CD Integration

Fail the build if limited availability features are found:
```bash
underline analyze src/ --fail-on limited
```

Fail if any non-widely-available features are found:
```bash
underline analyze src/ --fail-on newly
```

## Testing the Example

```bash
cd examples/react-app
underline analyze "src/**/*"
```

This will analyze the example React component which includes:
- Modern CSS features (Grid, Subgrid, Container Queries, Cascade Layers)
- Modern JavaScript APIs (IntersectionObserver, ResizeObserver)
- Modern HTML elements (dialog)
- Modern CSS functions (oklch colors)

## What Gets Detected

### CSS Features
- Grid & Flexbox
- Subgrid
- Container Queries (`@container`)
- Modern properties: `aspect-ratio`, `gap`
- Color functions: `oklch()`, `oklab()`, `color-mix()`
- Viewport units: `dvh`, `dvw`, `svh`, `svw`
- Modern selectors: `:has()`, `:is()`, `:where()`
- At-rules: `@layer`, `@scope`
- Anchor positioning

### JavaScript APIs
- IntersectionObserver
- ResizeObserver
- MutationObserver

### HTML Elements
- `<dialog>`

## Package Structure

```
underline-package/
├── packages/
│   ├── core/              # Analysis engine
│   └── cli/               # Command-line interface
└── examples/
    └── react-app/         # Example React app
```

## Development

### Build

```bash
npm run build
```

### Watch mode

```bash
# Terminal 1
cd packages/core
npm run watch

# Terminal 2
cd packages/cli
npm run watch
```

## Roadmap

- [ ] Vue.js support
- [ ] Svelte support
- [ ] HTML report generation
- [ ] VS Code extension
- [ ] Configuration file support
- [ ] More comprehensive feature detection

