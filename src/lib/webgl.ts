/** Safe runtime check for WebGL support without throwing or leaking contexts. */
export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    if ('getExtension' in gl) {
      const ext = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
      ext?.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}
