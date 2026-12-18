import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isAuthApiError, type Session, type SupabaseClient } from '@supabase/supabase-js';

export function authErrorMessage(error: unknown) {
  if (isAuthApiError(error) && ['otp_expired', 'access_denied', 'bad_code_verifier'].includes(error.code ?? '')) {
    return 'This link has expired or already been used. Request a new one and try again.';
  }
  return 'We couldn’t complete that request. Please try again.';
}

const SessionContext = createContext({
  client: null as SupabaseClient | null,
  session: null as Session | null,
  loading: true,
  recovering: false,
  error: '',
});

export const useSession = () => useContext(SessionContext);

export function SessionContextProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovering, setRecovering] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void (async () => {
      try {
        const { supabase } = await import('@/integrations/supabase/client');
        if (!active) return;
        const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
          setSession(nextSession);
          if (event === 'PASSWORD_RECOVERY') setRecovering(true);
          if (event === 'USER_UPDATED' || event === 'SIGNED_OUT') setRecovering(false);
          if (event === 'SIGNED_OUT' || event === 'SIGNED_IN') setError('');
        });
        unsubscribe = () => data.subscription.unsubscribe();
        const { error: initError } = await supabase.auth.initialize();
        const { data: initial, error: sessionError } = await supabase.auth.getSession();
        if (!active) return;
        if (initError || sessionError) setError(authErrorMessage(initError ?? sessionError));
        setSession(initial.session);
        setClient(supabase);
      } catch (error) {
        if (active) setError(authErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return <SessionContext.Provider value={{ client, session, loading, recovering, error }}>{children}</SessionContext.Provider>;
}
