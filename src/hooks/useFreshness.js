import { useState, useEffect } from 'react';

export function useFreshness() {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`);
        if (!res.ok) return;
        const { hash } = await res.json();
        if (hash !== __BUILD_HASH__) setUpdateAvailable(true);
      } catch { /* offline — silently skip */ }
    }

    check();

    const onVisible = () => {
      if (document.visibilityState === 'visible') check();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const refresh = async () => {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      const keys = await caches.keys();
      await Promise.all([
        ...registrations.map(r => r.unregister()),
        ...keys.map(k => caches.delete(k)),
      ]);
    }
    window.location.reload();
  };

  return { updateAvailable, refresh };
}
