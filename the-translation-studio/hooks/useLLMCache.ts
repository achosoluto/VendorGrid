import { useState, useEffect } from 'react';
import { getTranslationService, CacheStatistics } from '../services/geminiService';
import { getGroup, setGroup, ABGroup } from '../services/abTestService';

export const useLLMCache = () => {
  const [stats, setStats] = useState<CacheStatistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [abGroup, setAbGroup] = useState<ABGroup>('treatment');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const cacheStats = await getTranslationService().getCacheStats();
      setStats(cacheStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cache statistics');
    } finally {
      setLoading(false);
    }
  };

  const refreshStats = async () => {
    await fetchStats();
  };

  const clearCache = async () => {
    try {
      setLoading(true);
      setError(null);
      await getTranslationService().clearCache();
      // After clearing, refresh stats to reflect the changes
      await fetchStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear cache');
      setLoading(false);
    }
  };

  const switchAbGroup = (group: ABGroup) => {
    setGroup(group);
    setAbGroup(group);
  };

  useEffect(() => {
    fetchStats();
    // Initialize A/B group
    setAbGroup(getGroup());
  }, []);

  return {
    stats,
    loading,
    error,
    refreshStats,
    clearCache,
    abGroup,
    switchAbGroup,
  };
};
