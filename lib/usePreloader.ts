import { useState, useCallback } from 'react';

export const usePreloader = () => {
  const [isLoading, setIsLoading] = useState(false);

  const showPreloader = useCallback(() => {
    setIsLoading(true);
  }, []);

  const hidePreloader = useCallback(() => {
    setIsLoading(false);
  }, []);

  return { isLoading, showPreloader, hidePreloader };
};