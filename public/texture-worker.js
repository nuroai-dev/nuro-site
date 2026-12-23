// Prepare GPU-ready pixel buffers away from scrolling and composition.
// Only one decode at a time, with ownership transferred to the renderer.
self.onmessage = async ({ data: { src, blob } }) => {
  let image;
  try {
    image = await createImageBitmap(blob);
    const { width, height } = image;
    const surface = new OffscreenCanvas(width, height);
    const ctx = surface.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, width, height).data.buffer;
    surface.width = surface.height = 1;
    self.postMessage({ src, width, height, pixels }, [pixels]);
  } catch {
    self.postMessage({ src, unsupported: true });
  } finally {
    image?.close();
  }
};
