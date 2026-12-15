import { useContext } from 'react';
import { CampaignLinks } from '../attribution';
import { AppStoreQr, SiteChrome } from '../components/SiteChrome';
import { ShareLink } from '../components/ShareLink';

export function BlockInstagramPage() {
  const { appStoreUrl, siteSearch } = useContext(CampaignLinks);
  const fromInstagram = siteSearch === '?utm_source=ig';
  return (
    <SiteChrome current="block-instagram" tone="paper">
      <main id="main" className="study-main one-app">
        <header className="study-heading">
          <p className="eyebrow">Airlock for iPhone</p>
          <h1>Block Instagram. <br />Keep Messages.</h1>
          <p className="study-lede">
            You opened Instagram for the study room number. Now you know how to grout a shower.
            Still no room number.
          </p>
          <p className="study-lede">
            The block includes Instagram DMs inside the app. Try Messages first.
          </p>
          <blockquote>Hey, what room are we in? I’m off Instagram.</blockquote>
        </header>

        <ol className="study-steps" aria-label="Set up and test App Blocking">
          <li>
            <h2>Pick one app.</h2>
            <p>
              Reading this in Instagram? Open this guide in Safari before you block Instagram.
            </p>
            {fromInstagram && <ShareLink item="guide" mode="copyForSafari" />}
            <p>
              <a className="setup-download" href={appStoreUrl} rel="noreferrer">Get Airlock free</a> for iPhone with iOS 26 or later.
            </p>
            <p>
              Follow Airlock’s prompts to allow Screen Time access. Skipped setup? In Greenhouse,
              tap <strong>Set up App Blocking</strong>, then <strong>Allow Screen Time</strong>.
            </p>
            <p>
              In <strong>Apps &amp; websites</strong>, select Instagram alone for your first block.
              Leave Messages and categories unchecked. Tap <strong>Done</strong>.
            </p>
          </li>
          <li>
            <h2>Try both apps.</h2>
            <p>
              With no active unlock, Instagram should be blocked. Messages should open.
              Both blocked? Check Airlock’s Settings → Unlock Settings → <strong>Apps &amp; websites</strong>.
            </p>
          </li>
          <li>
            <h2>Need five minutes?</h2>
            <p>
              In Breathe, tap <strong>Begin</strong>. By default, 15 seconds of breathing earns five minutes of Airtime.
              If you start at 5:00, that’s when the timer reads 4:45.
              To finish early, pause and tap <strong>End session</strong>, then <strong>Done</strong>.
            </p>
            <p>
              In Greenhouse, choose five minutes and tap <strong>Unlock for 5 min</strong>.
              Your whole selection unlocks, then blocks again automatically.
            </p>
            <p>Morning Lock active? Finish its breathing exercise or wait timer first.</p>
          </li>
        </ol>

        <aside className="study-app" aria-labelledby="download-title">
          <div>
            <h2 id="download-title">Try it for your next study session.</h2>
            <p>For iPhone with iOS 26 or later. All features are free, with optional tips and no subscription.</p>
            <a className="primary-link" href={appStoreUrl}>Get Airlock free <span aria-hidden="true">↗</span></a>
            <ShareLink item="guide" mode={fromInstagram ? 'nativeOnly' : 'auto'} />
            <div className="study-actions">
              <p>
                Tried this setup? <a href="mailto:contact@airlockapp.org?subject=Airlock%20Instagram%20guide">Email us</a> about
                your first try or a time you used Airlock again. Please leave out chat details and screenshots.
              </p>
            </div>
          </div>
          <AppStoreQr />
        </aside>
      </main>
    </SiteChrome>
  );
}
