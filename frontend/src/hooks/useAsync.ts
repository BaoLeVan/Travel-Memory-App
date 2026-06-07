import { useEffect, useState } from 'react';

export function useAsync<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error>();

  useEffect(() => {
    let active = true;
    setLoading(true);
    loader()
      .then((value) => active && setData(value))
      .catch((err) => active && setError(err instanceof Error ? err : new Error(String(err))))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, deps);

  return { data, loading, error };
}
