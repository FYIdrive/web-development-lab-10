import { useContext } from 'react';
import { AdsContext } from './AdsContext.js';

export function useAdsContext() {
  const context = useContext(AdsContext);
  if (!context) {
    throw new Error('useAdsContext должен вызываться внутри <AdsProvider>');
  }
  return context;
}
