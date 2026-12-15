import { useContext, type ReactNode } from 'react';
import { CampaignLinks } from '../attribution';
import appIcon from '../assets/app-icon.png';

type PageName = 'home' | 'privacy' | 'support' | 'study' | 'press';

interface SiteChromeProps {
  current: PageName | 'block-instagram';
  children: ReactNode;
  tone?: 'night' | 'paper' | 'sky';
}

const routes = {
  home: { fromHome: './', fromInside: '../' },
  privacy: { fromHome: './privacy/', fromInside: '../privacy/' },
  support: { fromHome: './support/', fromInside: '../support/' },
  press: { fromHome: './press/', fromInside: '../press/' },
  study: { fromHome: './study/', fromInside: '../study/' }
};

export function AppStoreQr() {
  const { appStoreQr } = useContext(CampaignLinks);

  return (
    <figure className="app-store-qr" aria-hidden="true">
      <img src={appStoreQr} alt="" width="141" height="141" loading="lazy" />
      <figcaption>Scan with your iPhone to open the App Store.</figcaption>
    </figure>
  );
}

export function SiteChrome({ current, children, tone = 'night' }: SiteChromeProps) {
  const inside = current !== 'home';
  const { siteSearch, appStoreUrl } = useContext(CampaignLinks);
  const link = (page: PageName) => (inside ? routes[page].fromInside : routes[page].fromHome) + siteSearch;

  return (
    <div className={`site-shell tone-${tone}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a className="wordmark" href={link('home')} aria-label="Airlock home">
          <img src={appIcon} alt="" width="38" height="38" />
          <span>Airlock</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href={link('privacy')} aria-current={current === 'privacy' ? 'page' : undefined}>
            Privacy
          </a>
          <a href={link('support')} aria-current={current === 'support' ? 'page' : undefined}>
            Support
          </a>
        </nav>
      </header>
      {children}
      <footer className="site-footer">
        <p className="copyright">© 2026 Airlock.</p>
        <div className="footer-links">
          <a href={link('study')} aria-current={current === 'study' ? 'page' : undefined}>Study guide</a>
          {current === 'home' && <a href={link('press')}>Press kit</a>}
          {current !== 'privacy' && <a href={link('privacy')}>Privacy</a>}
          {current !== 'support' && <a href={link('support')}>Support</a>}
          {(current === 'privacy' || current === 'support') && (
            <a href={appStoreUrl} target="_blank" rel="noreferrer">Airlock on the App Store</a>
          )}
          {current === 'home' && (
            <a href="https://www.instagram.com/airlockapp/" rel="noreferrer">Instagram</a>
          )}
        </div>
      </footer>
    </div>
  );
}
