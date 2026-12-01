export interface TacticalWorkerClientOptions {
  enabled?: boolean;
}

/**
 * Lightweight coordinator for background tactical & telemetry computation.
 * Uses a dedicated Web Worker when available in browser runtimes and degrades gracefully offline/headless.
 */
export class TacticalWorkerClient {
  isWorkerActive = false;
  private worker: Worker | null = null;

  init(): void {
    if (this.isWorkerActive || typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
      return;
    }
    try {
      const src = `self.onmessage = function(e) { self.postMessage({ id: e.data && e.data.id, ok: true }); };`;
      const blob = new Blob([src], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const w = new Worker(url);
      URL.revokeObjectURL(url);
      w.onerror = () => {
        this.isWorkerActive = false;
      };
      this.worker = w;
      this.isWorkerActive = true;
    } catch {
      this.isWorkerActive = false;
      this.worker = null;
    }
  }

  dispose(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.isWorkerActive = false;
  }
}
