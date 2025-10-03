# Underline Package

A lightweight framework analyzer for detecting web feature usage and Baseline compatibility in your React applications.

## Features

- 🎯 **Framework-Aware Analysis** - Detects modern web features in React/JSX components
- 📊 **Baseline Integration** - Cross-references features with W3C Baseline data
- 🎨 **CSS Feature Detection** - Identifies modern CSS properties, values, selectors, and at-rules
- 🔍 **JavaScript API Detection** - Detects usage of modern browser APIs
- 💻 **CLI Tool** - Easy-to-use command-line interface with colorized output
- ⚡ **Lightweight** - Minimal dependencies, fast analysis

## Installation

```bash
# Install dependencies
npm install

# Build packages
npm run build

# Link CLI globally for local testing
cd packages/cli
npm link
```

## Usage

### Basic Analysis

Analyze all React files in your project:

```bash
underline analyze ./src
```

### Specific Files

Analyze specific files or patterns:

```bash
underline analyze src/components/**/*.tsx
```

### Output Formats

#### Tree View (Default)
```bash
underline analyze ./src --format tree
```

#### Table View
```bash
underline analyze ./src --format table
```

#### JSON Output
```bash
underline analyze ./src --format json > report.json
```

### Options

- `--framework <framework>` - Specify framework (currently supports: react)
- `--format <format>` - Output format: `tree`, `table`, or `json` (default: tree)
- `--no-include-widely-available` - Hide widely available features from output
- `--fail-on <level>` - Exit with error code if issues found: `limited`, `newly`, or `none`

### CI/CD Integration

Fail builds if limited availability features are detected:

```bash
underline analyze ./src --fail-on limited
```

Fail if any non-widely-available features are found:

```bash
underline analyze ./src --fail-on newly
```

## Detected Features

### CSS Features

- **Grid & Flexbox**: `display: grid`, `display: flex`, and related properties
- **Subgrid**: `grid-template-columns: subgrid`
- **Container Queries**: `@container`, `container-type`, `container-name`
- **Modern Properties**: `aspect-ratio`, `gap`
- **Color Functions**: `oklch()`, `oklab()`, `color-mix()`
- **Viewport Units**: `dvh`, `dvw`, `svh`, `svw`, `lvh`, `lvw`
- **Modern Selectors**: `:has()`, `:is()`, `:where()`, `::backdrop`
- **At-rules**: `@layer`, `@container`, `@scope`
- **Anchor Positioning**: `position-anchor`, `anchor-name`

### JavaScript APIs

- **IntersectionObserver**
- **ResizeObserver**
- **MutationObserver**

### HTML Elements

- **`<dialog>` element**

## Example

See the `examples/react-app` directory for a sample React application with modern features:

```bash
# Analyze the example app
cd examples/react-app
underline analyze src/
```

## Output Example

```
📊 Baseline Analysis Report
────────────────────────────────────────────────────────────

Summary:
  Files scanned: 2
  Features detected: 15

Compatibility:
  ✅ Widely available: 8 (53%)
  ⚠️  Newly available: 5 (33%)
  ❌ Limited availability: 2 (13%)

────────────────────────────────────────────────────────────

Detailed Results:

File: src/ModernComponent.tsx
  ✅ Widely Available Features:
    ● intersection-observer
      Line 11: new IntersectionObserver()
      Baseline: 2019

  ⚠️  Newly Available Features:
    ● aspect-ratio
      Line 42: style={{ aspectRatio: '16/9' }}
      Baseline: 2022
      Support: chrome 88, firefox 89, safari 15

  ❌ Limited Availability Features:
    ● dialog
      Line 52: <dialog>
      Baseline: Not yet baseline
      💡 Consider providing a polyfill for older browsers
```

## Architecture

```
underline-package/
├── packages/
│   ├── core/              # Analysis engine
│   │   ├── src/
│   │   │   ├── baseline/  # Baseline data integration
│   │   │   ├── detectors/ # Feature detectors (CSS, JS, HTML)
│   │   │   ├── parsers/   # Framework parsers (React)
│   │   │   └── analyzer.ts
│   │   └── package.json
│   │
│   └── cli/               # Command-line interface
│       ├── src/
│       │   ├── commands/  # CLI commands
│       │   └── formatters/# Output formatters
│       └── package.json
│
└── examples/              # Example applications
    └── react-app/
```

## Development

### Build

```bash
npm run build
```

### Watch Mode

```bash
# In packages/core
npm run watch

# In packages/cli (in another terminal)
npm run watch
```

## Data Source

This tool uses the `web-features` package from the W3C WebDX Community Group, which contains comprehensive Baseline data including browser support information.

## Roadmap

- [ ] Vue.js support
- [ ] Svelte support
- [ ] HTML report generation
- [ ] VS Code extension
- [ ] More JavaScript API detection
- [ ] CSS-in-JS library support (styled-components, emotion)
- [ ] Configuration file support

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

