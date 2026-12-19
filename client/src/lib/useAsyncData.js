import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an async fetcher and tracks loading / error / data.
 * - Re-runs when `deps` change or `reload()` is called.
 * - `isLoading` is derived (request key !== last settled key), so state is only set
 *   in async callbacks, never synchronously inside the effect.
 * - The `ignore` flag discards responses from outdated requests (unmounts, fast filter changes).
 */
export function useAsyncData(fetcher, deps = []) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  const requestKey = `${JSON.stringify(deps)}#${reloadCount}`;

  useEffect(() => {
    let ignore = false;
    fetcher()
      .then((data) => {
        if (!ignore) setResult({ key: requestKey, data, error: null });
      })
      .catch((error) => {
        if (!ignore) setResult({ key: requestKey, data: null, error });
      });
    return () => {
      ignore = true;
    };
    // `fetcher` is intentionally excluded: callers pass inline functions, and
    // `requestKey` already encodes everything that should trigger a new request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  const isLoading = result.key !== requestKey;

  return {
    data: result.data,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
  };
}