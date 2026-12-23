export function prepareAudio(root, player, controls) {
  // Some static preview servers ignore byte ranges. Load the short clip as a
  // seekable local blob near the gallery, keeping play() in the tap handler.

  if (player.src.startsWith("data:")) return;
  const prepare = new IntersectionObserver(
    async ([entry]) => {
      if (!entry.isIntersecting) return;
      prepare.disconnect();
      controls.forEach((button) => (button.disabled = true));
      try {
        const response = await fetch(player.src, { headers: { Range: "bytes=0-0" } });
        if (response.status !== 200) return; // A 206 response supports native seeking.
        const audio = URL.createObjectURL(await response.blob());
        player.preload = "metadata";
        player.src = audio;
      } catch {
        // Keep the original URL available for native playback on a retry.
      } finally {
        controls.forEach((button) => (button.disabled = false));
      }
    },
    { rootMargin: "300px" },
  );
  prepare.observe(root);
}
