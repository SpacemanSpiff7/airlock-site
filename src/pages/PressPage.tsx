import { useContext } from 'react';
import { CampaignLinks } from '../attribution';
import { SiteChrome } from '../components/SiteChrome';
import './press.css';

const images = [
  ['icon', 'App icon', 1024, 1024],
  ['day', 'Day', 1320, 2868],
  ['setup', 'Box Breathing setup', 1206, 2622],
  ['breathe', 'Breathe in', 1206, 2622],
  ['unlock', 'Greenhouse before unlocking', 1320, 2868]
] as const;

function DownloadArrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
    </svg>
  );
}

export function PressPage() {
  const { appStoreUrl } = useContext(CampaignLinks);
  return (
    <SiteChrome current="press">
      <main id="main" className="press">
        <header className="press-intro">
          <div>
            <p className="press-name">Airlock: Breathe &amp; Focus</p>
            <h1>Press kit</h1>
            <p>Get the Airlock 1.1 app icon and four iPhone screenshots. Simulator captures use sample data.</p>
            <a className="press-download" href="/press/airlock-press-kit.zip" download>
              <DownloadArrow /> Download press kit
            </a>
            <span className="press-size">ZIP · 6 MB</span>
          </div>
          <img src="/app-icon-share.png" width="512" height="512" alt="" />
        </header>

        <section className="press-section">
          <h2>How Airlock works</h2>
          <div>
            <p>Airlock lets you earn time on selected iPhone apps through guided breathing.
              Turn on optional App Blocking, allow Screen Time access and choose which apps to block.</p>
            <p>Breathing earns Airtime. Once you have enough, choose how long to unlock your apps and tap <strong>Unlock</strong>.
              When time runs out, Airlock blocks them again. You can also use guided breathing on its own.</p>
            <p>All features are free. Tips are optional. No subscription. Requires iOS 26 or later.</p>
          </div>
        </section>

        <section className="press-section">
          <div>
            <h2>Individual images</h2>
            <p>The Greenhouse shows 45 minutes earned and 15 minutes selected for the next unlock.</p>
          </div>
          <ul>
            {images.map(([id, name, width, height]) => (
              <li key={id}>
                <a href={'/press/airlock-' + id + '.png'} download
                  aria-label={`Download ${name} PNG, ${width} by ${height} pixels`}>
                  <span>{name}<small>PNG · {width} × {height} px</small></span>
                  <DownloadArrow />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="press-section">
          <h2>The Usefuls 2026</h2>
          <div>
            <p>Airlock was a finalist for Best New App, Best No-Subscription App and Best Productivity App.</p>
            <p className="press-links">
              <a href="https://theusefulmedia.com/apps/usefuls/2026/airlock/" rel="noreferrer">See Airlock’s finalist page</a>
            </p>
          </div>
        </section>

        <section className="press-section">
          <h2>Contact &amp; links</h2>
          <div className="press-links">
            <a href="mailto:contact@airlockapp.org">contact@airlockapp.org</a>
            <a href={appStoreUrl} rel="noreferrer">Airlock on the App Store</a>
            <a href="https://www.instagram.com/airlockapp/" rel="noreferrer">@airlockapp on Instagram</a>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
