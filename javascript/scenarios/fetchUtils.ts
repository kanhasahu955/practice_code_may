const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type RetryOptions = {
  retries?: number;
  baseDelayMs?: number;
  backoff?: "linear" | "exponential";
  onAttempt?: (attempt: number, error?: Error) => void;
};

/**
 * Fetch with retry + exponential backoff.
 * Stops immediately if signal is aborted.
 */
export async function fetchWithRetry<T = unknown>(
  url: string,
  init?: RequestInit,
  retry: RetryOptions = {},
  customFetch: typeof fetch = fetch
): Promise<T> {
  const {
    retries = 3,
    baseDelayMs = 800,
    backoff = "exponential",
    onAttempt,
  } = retry;
  const signal = init?.signal;
  let lastError: Error = new Error("Unknown error");

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      onAttempt?.(attempt + 1);
      const res = await customFetch(url, init);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      return (await res.json()) as T;
    } catch (err) {
      if (signal?.aborted || (err instanceof DOMException && err.name === "AbortError")) {
        throw err;
      }
      lastError = err instanceof Error ? err : new Error(String(err));
      onAttempt?.(attempt + 1, lastError);

      if (attempt < retries) {
        const wait =
          backoff === "exponential"
            ? baseDelayMs * Math.pow(2, attempt)
            : baseDelayMs * (attempt + 1);
        await delay(wait);
      }
    }
  }

  throw lastError;
}

export type SettledResult<T> = {
  url: string;
  status: "fulfilled" | "rejected";
  data?: T;
  error?: string;
};

/** Run multiple fetches in parallel; all finish (allSettled). */
export async function fetchAllSettled<T = unknown>(
  urls: string[],
  init?: RequestInit,
  retry?: RetryOptions
): Promise<SettledResult<T>[]> {
  const results = await Promise.allSettled(
    urls.map((url) => fetchWithRetry<T>(url, init, retry))
  );

  return results.map((result, i) => {
    if (result.status === "fulfilled") {
      return { url: urls[i], status: "fulfilled", data: result.value };
    }
    return {
      url: urls[i],
      status: "rejected",
      error: result.reason?.message ?? "Failed",
    };
  });
}

/** Demo helper: fails first `failCount` times then uses real fetch. */
export function createFlakyFetch(failCount: number) {
  let attempts = 0;

  return async (url: string, init?: RequestInit): Promise<Response> => {
    attempts += 1;
    if (attempts <= failCount) {
      throw new Error(`Simulated network failure (attempt ${attempts})`);
    }
    return fetch(url, init);
  };
}
