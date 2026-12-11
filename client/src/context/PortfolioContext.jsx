import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const wantsPreview = searchParams.get('preview') === '1';

  const [portfolio, setPortfolio] = useState(null);
  const [isPublished, setIsPublished] = useState(true);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [contactConfigured, setContactConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (wantsPreview && isAuthenticated) {
        const data = await api.getAdminPreview();
        setPortfolio(data.portfolio);
        setIsPublished(true);
        setIsPreviewMode(true);
        setContactConfigured(Boolean(data.contactConfigured));
      } else {
        const data = await api.getPublicPortfolio();
        setPortfolio(data.portfolio);
        setIsPublished(Boolean(data.isPublished));
        setIsPreviewMode(false);
        setContactConfigured(Boolean(data.contactConfigured));
      }
    } catch (err) {
      setError(err.message || 'Unable to load portfolio content.');
    } finally {
      setLoading(false);
    }
  }, [wantsPreview, isAuthenticated]);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        isPublished,
        isPreviewMode,
        contactConfigured,
        loading,
        error,
        reloadPortfolio: loadPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
