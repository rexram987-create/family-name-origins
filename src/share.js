// Use the operating system share sheet when available; otherwise copy the URL.
export async function shareLink(data, api = navigator) {
  if (typeof api.share === 'function') {
    try {
      if (typeof api.canShare !== 'function' || api.canShare(data)) {
        await api.share(data);
        return 'shared';
      }
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    if (typeof api.clipboard?.writeText === 'function') {
      await api.clipboard.writeText(data.url);
      return 'copied';
    }
  } catch { /* Browser denied clipboard access; show a selectable link. */ }
  return 'manual';
}
