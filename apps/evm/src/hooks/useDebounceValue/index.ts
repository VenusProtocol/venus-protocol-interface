import { useEffect, useState } from 'react';
import { DEFAULT_DEBOUNCE_DELAY } from 'utilities';

export default function useDebounceValue<T>(value: T, delay = DEFAULT_DEBOUNCE_DELAY) {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedValue(value), delay);

    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
}
