// The compact gzip asset also works on static hosts without Content-Encoding.
export async function loadModel(signal) {
  const response = await fetch(new URL('./assets/rig.gz', import.meta.url), { signal });
  if (!response.ok) throw new Error('Rig HTTP ' + response.status);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const body = bytes[0] === 0x1f ? new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')) : bytes;
  return new Response(body).json();
}
