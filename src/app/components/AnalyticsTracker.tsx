import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-176c04f1`;

export function AnalyticsTracker() {
  const location = useLocation();

  // Track page views
  useEffect(() => {
    trackPageView();
  }, [location.pathname]);

  // Track page view
  const trackPageView = async () => {
    try {
      await fetch(`${API_URL}/analytics/track`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          type: 'pageview',
          page: location.pathname,
          referrer: document.referrer,
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.error('Error tracking page view:', error);
    }
  };

  // Setup click tracking
  useEffect(() => {
    const handleClick = async (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Track button clicks
      if (target.tagName === 'BUTTON' || target.closest('button')) {
        const button = target.tagName === 'BUTTON' ? target : target.closest('button');
        const buttonText = button?.textContent?.trim() || 'Unknown Button';
        
        await trackEvent('button_click', {
          button: buttonText,
          page: location.pathname
        });
      }

      // Track link clicks
      if (target.tagName === 'A' || target.closest('a')) {
        const link = target.tagName === 'A' ? target as HTMLAnchorElement : target.closest('a');
        const linkText = link?.textContent?.trim() || link?.href || 'Unknown Link';
        
        await trackEvent('link_click', {
          link: linkText,
          href: link?.href,
          page: location.pathname
        });
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [location.pathname]);

  // Track session time
  useEffect(() => {
    const startTime = Date.now();

    return () => {
      const sessionTime = Math.floor((Date.now() - startTime) / 1000); // in seconds
      trackEvent('session_time', {
        page: location.pathname,
        duration: sessionTime
      });
    };
  }, [location.pathname]);

  return null;
}

// Helper function to track custom events
export const trackEvent = async (eventType: string, data: Record<string, any>) => {
  try {
    await fetch(`${API_URL}/analytics/track`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      },
      body: JSON.stringify({
        type: eventType,
        ...data,
        timestamp: new Date().toISOString()
      })
    });
  } catch (error) {
    console.error(`Error tracking event ${eventType}:`, error);
  }
};

// Export a hook for manual tracking
export const useAnalytics = () => {
  return {
    trackEvent: (eventType: string, data: Record<string, any>) => {
      trackEvent(eventType, data);
    },
    trackServiceClick: (serviceName: string) => {
      trackEvent('service_click', { service: serviceName });
    },
    trackEventClick: (eventName: string) => {
      trackEvent('event_click', { event: eventName });
    },
    trackFormSubmit: (formName: string) => {
      trackEvent('form_submit', { form: formName });
    }
  };
};
