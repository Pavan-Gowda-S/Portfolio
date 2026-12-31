import type * as THREE from 'three';

export interface WebGLStats {
  calls: number;
  triangles: number;
  textures: number;
  geometries: number;
  contextCount: number;
}

/**
 * Plain mutable module-level telemetry registry (zero React state updates per frame).
 * Bridges Phase 2 render-loop instrumentation with the URL-gated `?perf=1` HUD.
 */
class PerfRegistry {
  public readonly activeLoops = new Set<string>();
  public readonly renderers = new Map<string, THREE.WebGLRenderer>();

  public markLoopActive(id: string): void {
    this.activeLoops.add(id);
  }

  public markLoopIdle(id: string): void {
    this.activeLoops.delete(id);
  }

  public registerRenderer(id: string, renderer: THREE.WebGLRenderer): void {
    this.renderers.set(id, renderer);
  }

  public unregisterRenderer(id: string): void {
    this.renderers.delete(id);
  }

  public getWebGLStats(): WebGLStats {
    let calls = 0;
    let triangles = 0;
    let textures = 0;
    let geometries = 0;
    for (const renderer of this.renderers.values()) {
      const info = renderer.info;
      calls += info.render.calls;
      triangles += info.render.triangles;
      textures += info.memory.textures;
      geometries += info.memory.geometries;
    }
    return {
      calls,
      triangles,
      textures,
      geometries,
      contextCount: this.renderers.size,
    };
  }
}

export const perfRegistry = new PerfRegistry();
