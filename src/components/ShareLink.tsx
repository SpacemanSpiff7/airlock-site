import { useEffect, useState } from 'react';

const links = {
  guide: 'https://airlockapp.org/block-instagram/',
  demo: 'https://airlockapp.org/#session-video'
};
type Item = keyof typeof links;
type LinkState = 'share' | 'copy' | 'offerCopy' | 'copied' | 'manual';

export async function shareLink(browser: Pick<Navigator, 'share' | 'clipboard'>, item: Item, action: 'share' | 'copy') {
  const url = links[item];
  if (action === 'share') {
    try {
      await browser.share({ url });
      return 'share';
    } catch (error) {
      // Never write to the clipboard when the visitor cancels or sharing fails.
      return error instanceof DOMException && error.name === 'AbortError' ? 'share' : 'offerCopy';
    }
  }

  try {
    await browser.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'manual';
  }
}

type Mode = 'auto' | 'copyForSafari' | 'nativeOnly';

export function ShareLink({ item, mode = 'auto' }: { item: Item; mode?: Mode }) {
  const forSafari = mode === 'copyForSafari';
  const label = item === 'demo' ? 'Demo link' : 'Guide link';
  const shareLabel = item === 'demo' ? 'Share demo link' : 'Share this guide';
  const [state, setState] = useState<LinkState | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (mode === 'copyForSafari') setState('copy');
    else if (typeof navigator.share === 'function') setState('share');
    else setState(mode === 'nativeOnly' ? null : 'copy');
  }, [mode]);
  if (!state) return null;

  const action = state === 'share' ? 'share' : 'copy';
  async function handleClick() {
    if (busy) return;
    setBusy(true);
    setState(action);
    setState(await shareLink(navigator, item, action));
    setBusy(false);
  }

  return (
    <div className="study-actions">
      <button type="button" className="study-button" onClick={handleClick} aria-disabled={busy}>
        {forSafari ? 'Copy link for Safari' : action === 'share' ? shareLabel : `Copy ${item} link`}
      </button>
      <span role="status">
        {state === 'offerCopy' && `Sharing didn’t work. You can copy the ${item} link instead.`}
        {state === 'copied' && (forSafari ? 'Copied. Open Safari and paste the link in the address bar.' : `${label} copied.`)}
        {state === 'manual' && 'Couldn’t copy the link. Select and copy it below.'}
      </span>
      {state === 'manual' && (
        <textarea aria-label={label} readOnly rows={5} value={links[item]}
          onFocus={event => event.currentTarget.select()} />
      )}
    </div>
  );
}
