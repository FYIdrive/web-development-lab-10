import { useEffect, useState } from 'react';

// Возвращает значение, которое обновляется только после паузы ввода delay мс
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => setDebouncedValue(value), delay);
    // Новое нажатие отменяет предыдущий таймер — запрос уйдёт один раз
    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
