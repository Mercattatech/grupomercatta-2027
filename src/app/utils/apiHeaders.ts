import { publicAnonKey } from './supabase/info';

/**
 * Get authentication headers for API requests
 * Includes Authorization, apikey, and X-Auth-Token headers required by Supabase Edge Functions
 */
export function getAuthHeaders(token: string | null = null): HeadersInit {
  const headers: HeadersInit = {
    'Authorization': `Bearer ${publicAnonKey}`,
    'apikey': publicAnonKey,
    'Content-Type': 'application/json',
  };

  // Add custom auth token if provided
  if (token) {
    headers['X-Auth-Token'] = token;
  }

  return headers;
}

/**
 * Get authentication headers for file upload requests
 * Does NOT include Content-Type (let browser set it for multipart/form-data)
 */
export function getUploadHeaders(token: string | null = null): HeadersInit {
  const headers: HeadersInit = {
    'Authorization': `Bearer ${publicAnonKey}`,
    'apikey': publicAnonKey,
  };

  // Add custom auth token if provided
  if (token) {
    headers['X-Auth-Token'] = token;
  }

  return headers;
}