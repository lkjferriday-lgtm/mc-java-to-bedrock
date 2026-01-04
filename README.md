# Java-to-Bedrock Mod Porter

A tool for porting Minecraft Java Edition mods to Bedrock Edition addons.

> ⚠️ **Early Development**: This tool provides a starting point for mod porting. Complex mods will require manual adjustments. Results vary based on mod complexity.

![GUI Screenshot](docs/screenshot.png)

## Features

- **Automatic Java Mod Analysis**: Analyzes .jar files and source directories to extract blocks, items, entities, recipes, and more
- **Intelligent Mapping**: Maps Java mod concepts to their Bedrock equivalents using capability analysis
- **Graceful Degradation**: When features can't be perfectly ported, applies appropriate fallbacks with documentation
- **Complete Addon Generation**: Produces ready-to-use Bedrock addons with behavior packs, resource packs, and scripts
- **Validation**: Validates generated addons against Bedrock schemas and best practices
- **Detailed Reporting**: Generates comprehensive porting reports in Markdown, JSON, or HTML
- **Modern GUI**: Electron-based desktop application with drag-and-drop support

## Supported Mod Loaders

- Forge (1.12 - 1.20+)
- Fabric
- Quilt

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd ModPorter

# Install dependencies
npm install

# Build TypeScript
npm run build

# (Optional) Build Rust analyzer for enhanced analysis
npm run build:rust
```

### Prerequisites

- Node.js 18+
- TypeScript 5+
- Rust (for building the Java analyzer - optional but recommended)

## Usage

### GUI Application

```bash
# Navigate to GUI directory
cd gui

# Install dependencies
npm install

# Build and run
npm run build
npm run start
```

The GUI provides:
- Drag-and-drop mod file selection
- Visual configuration options
- Real-time porting progress
- Output log viewer

### Command Line

```bash
# Port a Java mod
npx modporter port path/to/mod.jar -o ./output

# Port with verbose logging
npx modporter port mod.jar -o ./output --verbose

# Port without creating .mcpack/.mcaddon files
npx modporter port mod.jar -o ./output --no-packages

# Generate HTML report instead of Markdown
npx modporter port mod.jar -o ./output -f html

# Analyze a mod without porting
npx modporter analyze mod.jar -o analysis.json

# Validate an existing addon
npx modporter validate ./my-addon

# Create a new addon project
npx modporter init my-new-addon
```

### Programmatic API

```typescript
import { ModPorter } from 'modporter';

const porter = new ModPorter({
  input: './my-mod.jar',
  output: './output',
  loader: 'auto',
  createPackages: true,
  validate: true,
  generateReport: true,
});

const result = await porter.port();

if (result.success) {
  console.log(`Ported successfully! Success rate: ${result.report?.statistics.successRate}%`);
} else {
  console.error('Porting failed:', result.errors);
}
```

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Java Mod Input                                  │
│                       (.jar file or source directory)                       │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Rust Java Analyzer                                 │
│  • Bytecode parsing          • AST extraction        • Pattern matching     │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Java Intermediate Representation                      │
│  • Blocks    • Items    • Entities    • Recipes    • Events    • WorldGen   │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                             Mapping Engine                                   │
│  • Feature mapping           • Capability checking   • Script generation    │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          Degradation Policy                                  │
│  • Approximate   • Simplify   • Script fallback   • Stub   • Omit          │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Bedrock Intermediate Representation                    │
│  • Behavior Pack    • Resource Pack    • Scripts    • Manifests            │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            Code Generator                                    │
│  • JSON definitions          • TypeScript scripts    • Pack structure       │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Validator                                       │
│  • Schema validation         • Reference checking    • Script verification  │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Report Generator                                   │
│  • Porting statistics        • Feature mapping       • Recommendations      │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            Bedrock Addon Output                              │
│            (.mcpack / .mcaddon + behavior_pack + resource_pack)             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Output Structure

```
output/
├── behavior_pack/
│   ├── manifest.json
│   ├── blocks/
│   │   └── *.json
│   ├── items/
│   │   └── *.json
│   ├── entities/
│   │   └── *.json
│   ├── recipes/
│   │   └── *.json
│   ├── loot_tables/
│   │   └── *.json
│   └── scripts/
│       └── *.js
├── resource_pack/
│   ├── manifest.json
│   ├── textures/
│   │   ├── blocks/
│   │   ├── items/
│   │   └── entity/
│   ├── models/
│   │   └── *.json
│   ├── texts/
│   │   └── en_US.lang
│   └── sounds/
│       └── sound_definitions.json
├── addon.mcaddon          # Combined pack for distribution
├── behavior_pack.mcpack   # Standalone behavior pack
├── resource_pack.mcpack   # Standalone resource pack
└── porting-report.md      # Detailed porting report
```

## Degradation Strategies

When a Java feature cannot be perfectly mapped to Bedrock, the porter applies degradation strategies:

| Strategy | Description |
|----------|-------------|
| **Approximate** | Use a similar feature that preserves most functionality |
| **Simplify** | Reduce complexity while maintaining core behavior |
| **Script** | Implement in TypeScript using Bedrock Script API |
| **Stub** | Create a non-functional placeholder with TODO comments |
| **Omit** | Remove the feature entirely (with documentation) |

## Configuration

Create a `modporter.config.json` file for project-specific settings:

```json
{
  "output": "./dist",
  "loader": "auto",
  "createPackages": true,
  "validate": true,
  "generateReport": true,
  "reportFormat": "markdown",
  "minifyJson": false,
  "compileScripts": true
}
```

## Known Limitations

- **Custom rendering**: Advanced Java rendering techniques may not have Bedrock equivalents
- **Mixins/ASM**: Bytecode modifications cannot be directly ported
- **Complex GUIs**: Limited to Bedrock's form system (dialogs, action forms)
- **World generation**: Significant differences in biome and structure systems
- **Networking**: Custom packets require Script API reimplementation
- **Complex logic**: Java methods are stubbed; manual Script API implementation needed
- **Pattern detection**: Heuristic-based; may not recognize custom registration patterns
- **Textures**: Paths are mapped but images need manual copying to output

## Current Status

This tool is in **active development**. It works best for:
- Simple mods with standard blocks, items, and recipes
- Mods using common Forge/Fabric registration patterns
- Generating a starting scaffold that you can refine

For complex mods, expect to manually adjust the generated output.

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT License - see [LICENSE](LICENSE) for details.
