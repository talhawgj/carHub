'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImageIcon, Upload, Trash2, Check, Loader2, Palette, RotateCcw } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import { saveTheme, removeBrandAsset } from '@/app/actions/site-settings';
import { THEMES, DEFAULT_THEME_ID, HEX_RE, accentOf, buildThemeCss } from '@/lib/theme';
import { useToast } from '@/components/ui/Toast';

type Kind = 'logo' | 'favicon';

function AssetCard({
  kind, title, hint, url, onChanged,
}: { kind: Kind; title: string; hint: string; url: string | null; onChanged: () => void }) {
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    try {
      const body = new FormData();
      body.append('kind', kind);
      body.append('file', file);
      const res = await fetch('/api/admin/branding', { method: 'POST', body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Upload failed');
      toast(`${title} updated`, 'success');
      onChanged();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Upload failed', 'error');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const remove = async () => {
    setBusy(true);
    const r = await removeBrandAsset(kind);
    setBusy(false);
    if (r.success) { toast(`${title} reset to default`, 'success'); onChanged(); }
    else toast(r.message || 'Could not remove', 'error');
  };

  return (
    <div className="slab p-5 space-y-4">
      <div>
        <h2 className="font-bold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{hint}</p>
      </div>
      <div className="flex items-center gap-4">
        <div className={`${kind === 'logo' ? 'w-28 h-20' : 'w-16 h-16'} rounded-xl well flex items-center justify-center overflow-hidden`}>
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={`${title} preview`} className="max-w-full max-h-full object-contain" />
          ) : (
            <ImageIcon className="w-6 h-6 text-slate-400" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={input} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn-3d !px-4 !py-2 !text-xs !font-bold inline-flex items-center gap-1.5">
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {url ? 'Replace' : 'Upload'}
          </button>
          {url && (
            <button type="button" disabled={busy} onClick={remove} className="px-3 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10 rounded-xl inline-flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5" /> Use default
            </button>
          )}
        </div>
      </div>
      {!url && <p className="text-[11px] text-slate-500">Using the built-in default.</p>}
    </div>
  );
}

export default function AdminBrandingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [logo, setLogo] = useState<string | null>(null);
  const [favicon, setFavicon] = useState<string | null>(null);
  const [saved, setSaved] = useState({ themeId: DEFAULT_THEME_ID, accent: '' });
  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  const [accent, setAccent] = useState('');
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    try {
      const { data } = await getSupabaseClient()
        .from('site_settings')
        .select('logo_url, favicon_url, theme_id, accent_color')
        .eq('id', 1)
        .maybeSingle();
      if (data) {
        setLogo(data.logo_url || null);
        setFavicon(data.favicon_url || null);
        const s = { themeId: data.theme_id || DEFAULT_THEME_ID, accent: data.accent_color || '' };
        setSaved(s); setThemeId(s.themeId); setAccent(s.accent);
      }
    } catch (e) {
      console.error('Load site settings failed:', e);
    } finally {
      setLoaded(true);
    }
  };
  useEffect(() => { load(); }, []);

  const validAccent = !accent || HEX_RE.test(accent);
  const dirty = themeId !== saved.themeId || (accent || '') !== saved.accent;

  // Live preview: a later <style> with the same specificity overrides the saved theme.
  useEffect(() => {
    if (!loaded || !validAccent) return;
    const el = document.createElement('style');
    el.id = 'site-theme-preview';
    el.textContent = buildThemeCss(themeId, accent || null);
    document.head.appendChild(el);
    return () => el.remove();
  }, [themeId, accent, validAccent, loaded]);

  const onSave = async () => {
    setSaving(true);
    const r = await saveTheme(themeId, accent || null);
    setSaving(false);
    if (r.success) {
      setSaved({ themeId, accent });
      toast('Theme saved for all visitors', 'success');
      router.refresh();
    } else toast(r.message || 'Could not save theme', 'error');
  };

  const onChanged = async () => { await load(); router.refresh(); };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#f0f5f0]">Branding &amp; Theme</h1>
        <p className="text-gray-500 mt-1">Change the site logo, browser-tab icon and colour theme. Logo and favicon changes apply immediately.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <AssetCard kind="logo" title="Logo" hint="PNG, JPG or WebP, up to 2 MB. Square or wide images work; shown in the header, footer and sign-in pages." url={logo} onChanged={onChanged} />
        <AssetCard kind="favicon" title="Favicon" hint="PNG, JPG or WebP, up to 512 KB. Square, at least 64×64 px. Browsers may cache the old icon for a while." url={favicon} onChanged={onChanged} />
      </div>

      <section className="slab p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-orange-500" />
          <h2 className="font-bold text-slate-900">Theme</h2>
        </div>
        <p className="text-xs text-slate-500 -mt-3">Pick a preset to preview it live on this page, then save to apply it site-wide.</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" role="radiogroup" aria-label="Theme presets">
          {THEMES.map((t) => {
            const active = t.id === themeId;
            return (
              <button
                key={t.id} type="button" role="radio" aria-checked={active}
                onClick={() => setThemeId(t.id)}
                className={`rounded-2xl p-3 text-left transition border ${active ? 'border-orange-500 ring-2 ring-orange-500/40' : 'border-[var(--line)] hover:border-orange-500/50'}`}
                style={{ background: t.bg }}
              >
                <div className="flex gap-1.5 mb-3">
                  {[t.surface, t.raised, t.accent, t.gold].map((c, i) => (
                    <span key={i} className="h-6 flex-1 rounded-md" style={{ background: c, boxShadow: `0 2px 0 ${t.edge}` }} />
                  ))}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold" style={{ color: '#f0f5f0' }}>{t.name}</span>
                  {active && <Check className="w-3.5 h-3.5" style={{ color: t.accent }} />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="accent" className="block text-xs font-bold text-slate-700 mb-1.5">Custom accent colour (optional)</label>
            <div className="flex items-center gap-2">
              <input
                type="color" aria-label="Pick accent colour"
                value={HEX_RE.test(accent) ? accent : accentOf(themeId)}
                onChange={(e) => setAccent(e.target.value)}
                className="h-10 w-12 rounded-lg bg-transparent cursor-pointer"
              />
              <input
                id="accent" value={accent} placeholder={accentOf(themeId)} maxLength={7}
                onChange={(e) => setAccent(e.target.value.trim())}
                className={`form-input !w-32 !py-2 !text-xs font-mono ${validAccent ? '' : '!border-rose-500'}`}
              />
              {accent && (
                <button type="button" onClick={() => setAccent('')} className="text-xs font-bold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" /> Preset colour
                </button>
              )}
            </div>
            {!validAccent && <p className="text-[11px] text-rose-400 mt-1">Use a 6-digit hex like #ff7a00.</p>}
          </div>

          <div className="flex gap-2 ml-auto">
            <button type="button" disabled={!dirty || saving} onClick={() => { setThemeId(saved.themeId); setAccent(saved.accent); }} className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 disabled:opacity-40">
              Discard
            </button>
            <button type="button" disabled={!dirty || saving || !validAccent} onClick={onSave} className="btn-3d btn-3d-orange !px-5 !py-2.5 !text-xs !font-bold inline-flex items-center gap-1.5 disabled:opacity-50">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Save theme
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
