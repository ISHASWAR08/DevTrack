import { useCallback, useEffect, useState } from 'react';

// Deterministic serialization so undefined vs null and object key ordering never collide.
function serializeValue(value) {
  if (value === undefined) return '"__undefined__"';
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(serializeValue).join(',')}]`;
  const entries = Object.keys(value)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${serializeValue(value[key])}`);
  return `{${entries.join(',')}}`;
}

function isCanceledError(error) {
  return error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError' || error?.name === 'AbortError';
}

/**
 * Runs an async fetcher and tracks loading / error / data.
 * - Re-runs when `deps` change or `reload()` is called.
 * - Tracks a monotonic version per `depsKey` change (via React's render-time state adjustment),
 *   so returning to a previous filter (e.g. A -> B -> A) still generates a brand-new `requestKey`
 *   and never flashes stale cached data from the earlier A request.
 * - Passes an AbortSignal to `fetcher(signal)` and ignores aborted/outdated responses.
 */
export function useAsyncData(fetcher, deps = []) {
  const depsKey = serializeValue(deps);
  const [reloadCount, setReloadCount] = useState(0);
  const [tracker, setTracker] = useState({ depsKey, version: 0 });

  if (tracker.depsKey !== depsKey) {
    setTracker({ depsKey, version: tracker.version + 1 });
  }

  const version = tracker.depsKey === depsKey ? tracker.version : tracker.version + 1;
  const requestKey = `${version}:${depsKey}#${reloadCount}`;
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();

    Promise.resolve()
      .then(() => {
        if (ignore || controller.signal.aborted) return undefined;
        return fetcher(controller.signal);
      })
      .then((data) => {
        if (!ignore && !controller.signal.aborted) {
          setResult({ key: requestKey, data, error: null });
        }
      })
      .catch((error) => {
        if (!ignore && !controller.signal.aborted && !isCanceledError(error)) {
          setResult({ key: requestKey, data: null, error });
        }
      });

    return () => {
      ignore = true;
      controller.abort();
    };
    // `fetcher` is intentionally excluded: callers pass inline functions, and
    // `requestKey` already encodes every dependency change and manual reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  const isLoading = result.key !== requestKey;

  return {
    data: isLoading ? null : result.data,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
  };
}
