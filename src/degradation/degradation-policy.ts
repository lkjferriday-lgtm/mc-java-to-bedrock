/**
 * Degradation Policy Engine
 * 
 * When Java features exceed Bedrock's capabilities, this engine decides how to handle them:
 * - Approximate: Try to recreate similar behavior with available tools
 * - Simplify: Reduce complexity while preserving core functionality
 * - Stub: Create placeholder that maintains API compatibility
 * - Omit: Remove entirely when no alternative exists
 * 
 * The goal is to ensure the output ALWAYS loads and works, even if simplified.
 */

import { Complexity, BehaviorIR, EventHandlerIR, WorldGenIR, GuiIR, RendererIR } from '../ir/java-ir';
import { BEDROCK_CAPABILITIES, UnsupportedFeature } from '../capabilities';
import { Logger } from '../utils/logger';

export type DegradationStrategy = 'approximate' | 'simplify' | 'stub' | 'omit';

export interface DegradationResult {
  /** Original feature that was degraded */
  originalFeature: string;
  
  /** Category of the feature */
  category: string;
  
  /** Strategy used for degradation */
  strategy: DegradationStrategy;
  
  /** What was produced instead */
  replacement?: string;
  
  /** Human-readable explanation */
  explanation: string;
  
  /** Behavioral differences to note */
  differences: string[];
  
  /** Suggestions for manual improvement */
  suggestions: string[];
  
  /** Severity: how much functionality was lost */
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface DegradationConfig {
  /** Strategy for mixin-based features */
  mixinStrategy: DegradationStrategy;
  
  /** Strategy for ASM/coremod features */
  asmStrategy: DegradationStrategy;
  
  /** Strategy for custom renderers */
  rendererStrategy: DegradationStrategy;
  
  /** Strategy for custom dimensions */
  dimensionStrategy: DegradationStrategy;
  
  /** Strategy for complex GUIs */
  guiStrategy: DegradationStrategy;
  
  /** Strategy for network packets */
  networkStrategy: DegradationStrategy;
  
  /** Strategy for reflection-based code */
  reflectionStrategy: DegradationStrategy;
  
  /** Maximum complexity level to attempt porting */
  maxComplexity: Complexity;
  
  /** Whether to generate TODO comments for impossible features */
  generateTodos: boolean;
  
  /** Whether to create stub implementations */
  createStubs: boolean;
}

const DEFAULT_CONFIG: DegradationConfig = {
  mixinStrategy: 'approximate',
  asmStrategy: 'omit',
  rendererStrategy: 'simplify',
  dimensionStrategy: 'omit',
  guiStrategy: 'simplify',
  networkStrategy: 'approximate',
  reflectionStrategy: 'omit',
  maxComplexity: 'very_complex',
  generateTodos: true,
  createStubs: true,
};

export class DegradationPolicy {
  private config: DegradationConfig;
  private logger: Logger;
  private results: DegradationResult[] = [];
  
  constructor(logger: Logger, config: Partial<DegradationConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.logger = logger;
  }
  
  /**
   * Evaluate whether a feature needs degradation and how to handle it
   */
  evaluateFeature(
    featureType: string,
    featureName: string,
    complexity: Complexity,
    context: Record<string, unknown> = {}
  ): DegradationResult | null {
    // Check if feature is in unsupported list
    const unsupported = BEDROCK_CAPABILITIES.unsupportedFeatures.find(
      (f) => f.name.toLowerCase() === featureName.toLowerCase() || f.category === featureType
    );
    
    if (unsupported) {
      return this.handleUnsupportedFeature(unsupported, featureName, context);
    }
    
    // Check complexity threshold
    if (this.exceedsComplexityThreshold(complexity)) {
      return this.handleComplexFeature(featureType, featureName, complexity, context);
    }
    
    return null;
  }
  
  /**
   * Handle a known unsupported feature
   */
  private handleUnsupportedFeature(
    unsupported: UnsupportedFeature,
    featureName: string,
    context: Record<string, unknown>
  ): DegradationResult {
    const strategy = this.getStrategyForCategory(unsupported.category);
    
    const result: DegradationResult = {
      originalFeature: featureName,
      category: unsupported.category,
      strategy,
      explanation: unsupported.reason,
      differences: [],
      suggestions: [],
      severity: this.getSeverityForStrategy(strategy),
    };
    
    switch (strategy) {
      case 'approximate':
        result.replacement = this.createApproximation(unsupported, context);
        result.differences.push('Behavior is similar but not identical to Java version');
        if (unsupported.workaround) {
          result.suggestions.push(unsupported.workaround);
        }
        break;
        
      case 'simplify':
        result.replacement = this.createSimplification(unsupported, context);
        result.differences.push('Reduced functionality compared to Java version');
        result.suggestions.push('Consider if simplified behavior is acceptable');
        break;
        
      case 'stub':
        result.replacement = this.createStub(unsupported, context);
        result.differences.push('Feature exists but has no functionality');
        result.suggestions.push('Implement manually if critical functionality');
        break;
        
      case 'omit':
        result.differences.push('Feature completely removed');
        result.suggestions.push('No Bedrock equivalent exists');
        break;
    }
    
    this.results.push(result);
    this.logger.warn(`Degraded feature: ${featureName} (${strategy})`);
    
    return result;
  }
  
  /**
   * Handle features that exceed complexity threshold
   */
  private handleComplexFeature(
    featureType: string,
    featureName: string,
    complexity: Complexity,
    context: Record<string, unknown>
  ): DegradationResult {
    const result: DegradationResult = {
      originalFeature: featureName,
      category: featureType,
      strategy: complexity === 'impossible' ? 'omit' : 'simplify',
      explanation: `Feature complexity (${complexity}) exceeds porting threshold`,
      differences: ['Simplified version may behave differently'],
      suggestions: ['Review generated code for correctness'],
      severity: complexity === 'impossible' ? 'critical' : 'high',
    };
    
    if (complexity !== 'impossible') {
      result.replacement = this.createSimplifiedVersion(featureType, featureName, context);
    }
    
    this.results.push(result);
    return result;
  }
  
  /**
   * Get degradation strategy for a category
   */
  private getStrategyForCategory(category: string): DegradationStrategy {
    switch (category) {
      case 'mixin': return this.config.mixinStrategy;
      case 'asm': return this.config.asmStrategy;
      case 'coremod': return this.config.asmStrategy;
      case 'rendering': return this.config.rendererStrategy;
      case 'worldgen': return 'simplify';
      case 'networking': return this.config.networkStrategy;
      case 'reflection': return this.config.reflectionStrategy;
      default: return 'simplify';
    }
  }
  
  /**
   * Get severity based on strategy
   */
  private getSeverityForStrategy(strategy: DegradationStrategy): DegradationResult['severity'] {
    switch (strategy) {
      case 'approximate': return 'low';
      case 'simplify': return 'medium';
      case 'stub': return 'high';
      case 'omit': return 'critical';
    }
  }
  
  /**
   * Check if complexity exceeds threshold
   */
  private exceedsComplexityThreshold(complexity: Complexity): boolean {
    const levels: Complexity[] = ['simple', 'moderate', 'complex', 'very_complex', 'impossible'];
    const threshold = levels.indexOf(this.config.maxComplexity);
    const current = levels.indexOf(complexity);
    return current > threshold;
  }
  
  /**
   * Create an approximation of the feature
   */
  private createApproximation(
    unsupported: UnsupportedFeature,
    context: Record<string, unknown>
  ): string {
    switch (unsupported.category) {
      case 'mixin':
        return this.approximateMixin(context);
      case 'networking':
        return this.approximateNetworking(context);
      default:
        return `// Approximation of ${unsupported.name}\n// ${unsupported.workaround || 'No direct equivalent'}`;
    }
  }
  
  /**
   * Approximate mixin functionality using Script API
   */
  private approximateMixin(context: Record<string, unknown>): string {
    const targetClass = context['targetClass'] as string || 'UnknownClass';
    const targetMethod = context['targetMethod'] as string || 'unknownMethod';
    
    return `
// Approximation of Mixin targeting ${targetClass}.${targetMethod}
// Using Script API events as alternative

world.afterEvents.worldInitialize.subscribe((event) => {
  // TODO: Implement mixin behavior using Script API
  // Original mixin targeted: ${targetClass}
  // Original method: ${targetMethod}
});
`;
  }
  
  /**
   * Approximate networking using script events
   */
  private approximateNetworking(context: Record<string, unknown>): string {
    const channel = context['channel'] as string || 'unknown_channel';
    
    return `
// Approximation of network channel: ${channel}
// Using Script API scriptEvent for communication

import { system } from '@minecraft/server';

// Sending data
function sendPacket(data: Record<string, unknown>) {
  const jsonData = JSON.stringify(data);
  // Use dimension.runCommand or world.sendMessage for cross-player communication
}

// Receiving data
world.afterEvents.scriptEventReceive.subscribe((event) => {
  if (event.id === '${channel}') {
    const data = JSON.parse(event.message);
    // Handle packet data
  }
});
`;
  }
  
  /**
   * Create a simplification of the feature
   */
  private createSimplification(
    unsupported: UnsupportedFeature,
    context: Record<string, unknown>
  ): string {
    return `// Simplified version of ${unsupported.name}\n// Full functionality not available in Bedrock`;
  }
  
  /**
   * Create a stub implementation
   */
  private createStub(
    unsupported: UnsupportedFeature,
    context: Record<string, unknown>
  ): string {
    if (!this.config.createStubs) {
      return '';
    }
    
    return `
// STUB: ${unsupported.name}
// This feature is not available in Bedrock Edition
// Original: ${context['originalCode'] || 'N/A'}

function stub_${(context['methodName'] as string || 'feature').replace(/\W/g, '_')}() {
  console.warn('Stub called: ${unsupported.name} is not implemented');
  ${this.config.generateTodos ? '// TODO: Implement if possible' : ''}
}
`;
  }
  
  /**
   * Create a simplified version of complex code
   */
  private createSimplifiedVersion(
    featureType: string,
    featureName: string,
    context: Record<string, unknown>
  ): string {
    return `
// Simplified: ${featureName}
// Original complexity reduced for Bedrock compatibility

${this.config.generateTodos ? `// TODO: Review and enhance this simplified implementation` : ''}
`;
  }
  
  /**
   * Handle behavior degradation
   */
  degradeBehavior(behavior: BehaviorIR): DegradationResult | null {
    if (behavior.complexity === 'simple' || behavior.complexity === 'moderate') {
      return null;
    }
    
    return this.evaluateFeature(
      'behavior',
      `${behavior.className}.${behavior.methodName}`,
      behavior.complexity,
      {
        methodName: behavior.methodName,
        className: behavior.className,
        originalCode: behavior.code,
      }
    );
  }
  
  /**
   * Handle event handler degradation
   */
  degradeEventHandler(handler: EventHandlerIR): DegradationResult | null {
    return this.evaluateFeature(
      'event',
      `${handler.handlerClass}.${handler.handlerMethod}`,
      handler.complexity,
      {
        eventType: handler.eventType,
        methodName: handler.handlerMethod,
        originalCode: handler.code,
      }
    );
  }
  
  /**
   * Handle world generation degradation
   */
  degradeWorldGen(worldgen: WorldGenIR): DegradationResult | null {
    // Dimensions are always omitted
    if (worldgen.featureType === 'dimension') {
      return {
        originalFeature: worldgen.id,
        category: 'worldgen',
        strategy: 'omit',
        explanation: 'Custom dimensions are not supported in Bedrock Edition',
        differences: ['Dimension completely removed'],
        suggestions: ['Consider using custom biomes or structure modifications instead'],
        severity: 'critical',
      };
    }
    
    return this.evaluateFeature(
      'worldgen',
      worldgen.id,
      worldgen.complexity,
      { featureType: worldgen.featureType }
    );
  }
  
  /**
   * Handle GUI degradation
   */
  degradeGui(gui: GuiIR): DegradationResult {
    const result: DegradationResult = {
      originalFeature: gui.id,
      category: 'gui',
      strategy: this.config.guiStrategy,
      explanation: 'Custom GUIs must be converted to Bedrock forms or JSON UI',
      differences: [],
      suggestions: [],
      severity: 'medium',
    };
    
    switch (gui.guiType) {
      case 'container':
        result.differences.push('Container GUI converted to form-based interface');
        result.suggestions.push('Consider using server forms API for complex interactions');
        result.replacement = this.createFormGui(gui);
        break;
        
      case 'screen':
        result.differences.push('Custom screen converted to modal form');
        result.replacement = this.createModalForm(gui);
        break;
        
      default:
        result.differences.push('GUI type may not have direct equivalent');
        result.strategy = 'stub';
    }
    
    this.results.push(result);
    return result;
  }
  
  /**
   * Handle renderer degradation
   */
  degradeRenderer(renderer: RendererIR): DegradationResult {
    return {
      originalFeature: renderer.className,
      category: 'rendering',
      strategy: 'omit',
      explanation: 'Custom renderers cannot be ported - Bedrock uses fixed render pipeline',
      differences: ['Custom rendering effects removed'],
      suggestions: [
        'Use render controllers for entity rendering',
        'Use material instances for block rendering',
        'Custom shaders are not available',
      ],
      severity: 'high',
    };
  }
  
  /**
   * Create form-based GUI replacement
   */
  private createFormGui(gui: GuiIR): string {
    return `
import { ActionFormData } from '@minecraft/server-ui';

// Replacement for GUI: ${gui.id}
async function show${gui.id.replace(/\W/g, '')}Form(player) {
  const form = new ActionFormData()
    .title('${gui.id}')
    .body('This GUI has been converted to a form interface.');
  
  ${gui.inventorySlots.map((slot, i) => 
    `form.button('Slot ${i + 1}');`
  ).join('\n  ')}
  
  const response = await form.show(player);
  if (response.canceled) return;
  
  // Handle button selection
  switch (response.selection) {
    ${gui.inventorySlots.map((slot, i) => 
      `case ${i}: /* Handle slot ${i + 1} */ break;`
    ).join('\n    ')}
  }
}
`;
  }
  
  /**
   * Create modal form replacement
   */
  private createModalForm(gui: GuiIR): string {
    return `
import { ModalFormData } from '@minecraft/server-ui';

// Replacement for screen: ${gui.id}
async function show${gui.id.replace(/\W/g, '')}Screen(player) {
  const form = new ModalFormData()
    .title('${gui.id}');
  
  // Add form elements based on original GUI components
  ${gui.components.map((comp, i) => 
    `// Original component: ${comp.componentType}`
  ).join('\n  ')}
  
  const response = await form.show(player);
  if (response.canceled) return;
  
  // Handle form values
  const values = response.formValues;
  // Process values...
}
`;
  }
  
  /**
   * Get all degradation results
   */
  getResults(): DegradationResult[] {
    return this.results;
  }
  
  /**
   * Get summary statistics
   */
  getSummary(): {
    total: number;
    byStrategy: Record<DegradationStrategy, number>;
    bySeverity: Record<DegradationResult['severity'], number>;
  } {
    const summary = {
      total: this.results.length,
      byStrategy: { approximate: 0, simplify: 0, stub: 0, omit: 0 },
      bySeverity: { low: 0, medium: 0, high: 0, critical: 0 },
    };
    
    for (const result of this.results) {
      summary.byStrategy[result.strategy]++;
      summary.bySeverity[result.severity]++;
    }
    
    return summary;
  }
  
  /**
   * Clear results for a new run
   */
  clear(): void {
    this.results = [];
  }
}
