// Decide whether to run the live WebGL cake or show the pre-rendered stills.
// Phones/tablets, software-rendered WebGL (no GPU), Data Saver and low-memory devices get the stills:
// rendering the cake on the CPU freezes the page for seconds on those devices.
// Override for testing with ?cake=live or ?cake=still.
let cached: boolean | null = null;

export function liveCakeOK(): boolean {
  if (cached !== null) return cached;
  const force = new URLSearchParams(location.search).get('cake');
  if (force === 'live' || force === 'still') return (cached = force === 'live');
  // Phones and tablets get the stills: the live cake costs ~0.7 s of main-thread time
  // on a mid-range phone and its touch interaction is minimal anyway.
  if (matchMedia('(max-width: 759px), (pointer: coarse)').matches) return (cached = false);
  try {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (nav.connection?.saveData) return (cached = false);
    if (nav.deviceMemory && nav.deviceMemory < 4) return (cached = false);
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return (cached = false);
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cached = !/swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i.test(renderer);
  } catch {
    cached = false;
  }
  return cached;
}
