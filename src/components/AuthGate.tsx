import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { ClientAuthMode } from '../lib/apiClient';

// PUBLIC-HOOK: auth-gate — Fail-closed placeholder UI gate for public deployments without a real auth provider.
// Renders children directly in internal/static mode; renders a locked placeholder screen when
// PUBLIC_MODE=true and AUTH_PROVIDER=none/unset (authMode === 'not_implemented').
interface AuthGateProps {
  publicMode: boolean;
  authMode: ClientAuthMode;
  children: ReactNode;
}

export function AuthGate({ publicMode, authMode, children }: AuthGateProps) {
  if (publicMode && authMode === 'not_implemented') {
    return (
      <div className="min-h-screen bg-[#F8F8F6] text-[#18181B] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#E4E4E7] rounded-md p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-md bg-[#F1F1EE] border border-[#E4E4E7] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4 text-[#18181B]" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#52525B]">
                Beuk - Valhalla
              </p>
              <h1 className="font-editorial text-xl font-semibold text-[#18181B] leading-tight">
                Sign in is not configured
              </h1>
            </div>
          </div>
          <p className="text-sm text-[#52525B] leading-relaxed">
            This instance is running in public mode without an active authentication provider.
            Protected routes remain closed until an identity provider is wired into the server
            authentication hook.
          </p>
          <p className="mt-4 pt-4 border-t border-[#E4E4E7] font-mono text-xs text-[#52525B]">
            See <span className="text-[#18181B]">docs/PUBLIC_CHECKLIST.md</span> to configure{' '}
            <span className="text-[#18181B]">AUTH_PROVIDER</span>.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
