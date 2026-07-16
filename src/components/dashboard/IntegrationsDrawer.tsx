import { useState } from 'react';
import { Settings2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { getTokens, setTokens, clearToken } from '@/lib/dashboard/storage';
import { validateTogglToken } from '@/lib/dashboard/toggl';
import { validateOuraToken } from '@/lib/dashboard/oura';
import { initiateFitbitAuth } from '@/lib/dashboard/fitbit';

interface IntegrationsDrawerProps {
  integrationStatus: { fitbit: boolean; oura: boolean; toggl: boolean };
  onSaved: () => void;
}

export function IntegrationsDrawer({ integrationStatus, onSaved }: IntegrationsDrawerProps) {
  const [togglToken, setTogglTokenInput] = useState('');
  const [fitbitClientId, setFitbitClientId] = useState(getTokens().fitbitClientId ?? '');
  const [ouraToken, setOuraTokenInput] = useState('');
  const [validating, setValidating] = useState<string | null>(null);

  async function handleSaveToggl() {
    if (!togglToken.trim()) return;
    setValidating('toggl');
    try {
      const valid = await validateTogglToken(togglToken.trim());
      if (!valid) throw new Error('Invalid token');
      setTokens({ togglApiToken: togglToken.trim() });
      toast.success('Toggl connected');
      setTogglTokenInput('');
      onSaved();
    } catch {
      toast.error('Could not validate Toggl token');
    } finally {
      setValidating(null);
    }
  }

  async function handleSaveOura() {
    if (!ouraToken.trim()) return;
    setValidating('oura');
    try {
      const valid = await validateOuraToken(ouraToken.trim());
      if (!valid) throw new Error('Invalid token');
      setTokens({ ouraAccessToken: ouraToken.trim() });
      toast.success('Oura Ring connected');
      setOuraTokenInput('');
      onSaved();
    } catch {
      toast.error('Could not validate Oura token');
    } finally {
      setValidating(null);
    }
  }

  function handleFitbitAuth() {
    if (!fitbitClientId.trim()) {
      toast.error('Enter your Fitbit Client ID first');
      return;
    }
    setTokens({ fitbitClientId: fitbitClientId.trim() });
    initiateFitbitAuth(fitbitClientId.trim());
  }

  function handleDisconnect(key: 'togglApiToken' | 'fitbitAccessToken' | 'ouraAccessToken') {
    clearToken(key);
    toast.success('Disconnected');
    onSaved();
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 text-white/60 hover:text-white hover:bg-white/8"
        >
          <Settings2 className="w-3.5 h-3.5" />
          Integrations
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Integrations</SheetTitle>
        </SheetHeader>

        <div className="space-y-6">
          {/* Toggl */}
          <div className="rounded-xl border border-white/8 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">⏱️ Toggl Track</h4>
              {integrationStatus.toggl && (
                <span className="text-[10px] text-emerald-400 font-semibold">Connected</span>
              )}
            </div>
            <p className="text-xs text-white/40">
              Paste your API token from{' '}
              <a
                href="https://track.toggl.com/profile"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                track.toggl.com/profile
              </a>
            </p>
            <div className="flex gap-2">
              <Input
                type="password"
                placeholder="API token"
                value={togglToken}
                onChange={(e) => setTogglTokenInput(e.target.value)}
              />
              <Button size="sm" onClick={handleSaveToggl} disabled={validating === 'toggl'}>
                Save
              </Button>
            </div>
            {integrationStatus.toggl && (
              <button
                onClick={() => handleDisconnect('togglApiToken')}
                className="text-[11px] text-red-400/70 hover:text-red-400"
              >
                Disconnect
              </button>
            )}
          </div>

          {/* Fitbit */}
          <div className="rounded-xl border border-white/8 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">🏃 Fitbit</h4>
              {integrationStatus.fitbit && (
                <span className="text-[10px] text-emerald-400 font-semibold">Connected</span>
              )}
            </div>
            <div className="text-xs text-white/40 space-y-1">
              <p>
                1. Create a free Personal app at{' '}
                <a
                  href="https://dev.fitbit.com/apps/new"
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  dev.fitbit.com
                </a>
              </p>
              <p>
                2. Set the OAuth 2.0 callback URL to:{' '}
                <code className="text-white/60 break-all">{window.location.origin}</code>
              </p>
              <p>3. Paste your Client ID below</p>
            </div>
            <div className="flex gap-2">
              <Label htmlFor="fitbit-client" className="sr-only">
                Fitbit Client ID
              </Label>
              <Input
                id="fitbit-client"
                placeholder="Client ID"
                value={fitbitClientId}
                onChange={(e) => setFitbitClientId(e.target.value)}
              />
              <Button size="sm" onClick={handleFitbitAuth}>
                Authorize
              </Button>
            </div>
            {integrationStatus.fitbit && (
              <button
                onClick={() => handleDisconnect('fitbitAccessToken')}
                className="text-[11px] text-red-400/70 hover:text-red-400"
              >
                Disconnect
              </button>
            )}
          </div>

          {/* Oura */}
          <div className="rounded-xl border border-white/8 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">💍 Oura Ring</h4>
              {integrationStatus.oura && (
                <span className="text-[10px] text-emerald-400 font-semibold">Connected</span>
              )}
            </div>
            <p className="text-xs text-white/40">
              Create a personal access token at{' '}
              <a
                href="https://cloud.ouraring.com/personal-access-tokens"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                cloud.ouraring.com
              </a>
            </p>
            <div className="flex gap-2">
              <Input
                type="password"
                placeholder="Access token"
                value={ouraToken}
                onChange={(e) => setOuraTokenInput(e.target.value)}
              />
              <Button size="sm" onClick={handleSaveOura} disabled={validating === 'oura'}>
                Save
              </Button>
            </div>
            {integrationStatus.oura && (
              <button
                onClick={() => handleDisconnect('ouraAccessToken')}
                className="text-[11px] text-red-400/70 hover:text-red-400"
              >
                Disconnect
              </button>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-white/3 p-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-white/35">
              All tokens are stored only in your browser's localStorage. Nothing is sent to a server.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
