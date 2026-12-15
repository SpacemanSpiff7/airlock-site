import { useContext } from 'react';
import dayScreen from '../assets/flower-screen-healthy.webp';
import breathePoster from '../assets/screens/breathe-active.png';
import greenhouseScreen from '../assets/screens/greenhouse.webp';
import unlockScreen from '../assets/screens/greenhouse-unlock.webp';
import breatheVideo from '../assets/video/breathe.mp4';
import CurvedLoop from '../components/CurvedLoop';
import { FlowerLifecycle } from '../components/FlowerLifecycle';
import GhostFibers from '../components/GhostFibers';
import { ShareLink } from '../components/ShareLink';
import { LoopingVideo } from '../components/LoopingVideo';
import { PhoneFrame } from '../components/PhoneFrame';
import { AppStoreQr, SiteChrome } from '../components/SiteChrome';
import { CampaignLinks, flowerReelLink } from '../attribution';

export function HomePage() {
  const { appStoreUrl, siteSearch, secondaryHeroLink } = useContext(CampaignLinks);

  return (
    <SiteChrome current="home">
      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <GhostFibers
            className="hero-fibers"
            lineColor="#5453c8"
            glowColor="#f08b83"
            speed={0.09}
            scale={1.65}
            rotation={-9}
            rotationSpeed={0.025}
            layers={5}
            waveAmplitude={0.012}
            waveFrequency={2.5}
            waveSpeed={0.09}
            twist={0.08}
            twistSpeed={0.3}
            lineFrequency={4.4}
            lineSpacing={1.4}
            lineSharpness={18}
            glowIntensity={0.72}
            brightness={1.42}
            blueBoost={1.05}
            vignette={0.62}
            grain={0}
            dpr={1}
            fps={30}
          />
          <div className="hero-copy">
            <p className="eyebrow"><span className="availability-dot" aria-hidden="true" /> A little space between you and your apps</p>
            <h1 id="hero-title">Breathe before<br />you <em>scroll.</em></h1>
            <p className="hero-explainer">
              Use Airlock for guided breathing on its own. App Blocking is optional: choose what to block,
              breathe to earn Airtime, then choose an unlock time and tap Unlock.
            </p>
            <div className="hero-actions">
              <a
                className="primary-link"
                href={appStoreUrl}
                target="_blank"
                rel="noreferrer"
              >
                Download Airlock free <span aria-hidden="true">↗</span>
              </a>
              <a className="secondary-link" href={secondaryHeroLink.href} rel="noreferrer">
                {secondaryHeroLink.label} <span aria-hidden="true">{secondaryHeroLink.arrow}</span>
              </a>
            </div>
            <p className="availability">
              All features are free, with optional tips and no subscription. Requires an iPhone running iOS 26 or later.
            </p>
          </div>
          <figure className="hero-product">
            <PhoneFrame src={dayScreen} alt="Airlock’s Day screen, with a colorful flower growing against an evening landscape" />
            <figcaption>Your daily practice, taking shape.</figcaption>
          </figure>
        </section>

        <div className="flow-bridge">
          <CurvedLoop
            marqueeText="choose what gets blocked  ·  breathe  ·  earn Airtime  ·  unlock for a few minutes  ·  blocked again when the timer ends  ·  "
            speed={0.22}
            curveAmount={74}
            direction="right"
            className="flow-bridge-text"
          />
        </div>

        <FlowerLifecycle />

        <section className="product-story" id="how-it-works" aria-labelledby="product-story-title">
          <GhostFibers
            className="story-fibers"
            lineColor="#2f7881"
            glowColor="#c675ae"
            speed={0.06}
            scale={1.9}
            rotation={13}
            rotationSpeed={0.018}
            layers={4}
            waveAmplitude={0.016}
            waveFrequency={2.1}
            waveSpeed={0.07}
            twist={0.06}
            twistSpeed={0.22}
            lineFrequency={4.8}
            lineSpacing={1.55}
            lineSharpness={20}
            glowIntensity={0.46}
            brightness={1.18}
            blueBoost={1.04}
            vignette={0.68}
            grain={0}
            dpr={1}
            fps={24}
          />
          <div className="product-story-intro">
            <p className="section-number">The basic loop · 01 — 03</p>
            <h2 id="product-story-title">A pause.<br />Then a choice.</h2>
            <p>With App Blocking, choose what gets blocked, breathe to earn Airtime, then choose a time and tap Unlock.</p>
          </div>

          <article className="story-row story-protection">
            <div className="step-copy">
              <p className="step-number">01</p>
              <h3>Choose what gets blocked.</h3>
              <p>
                Pick apps, websites, or whole categories. Airlock uses Apple’s Screen Time permission to protect that
                selection. Skipped setup? Open Greenhouse and tap <strong>Set up App Blocking</strong>.
              </p>
            </div>
            <PhoneFrame
              src={greenhouseScreen}
              alt="Set up App Blocking at the top of Greenhouse before Screen Time access is granted."
              width={1206}
              height={2622}
              loading="lazy"
            />
          </article>

          <LoopingVideo
            src={breatheVideo}
            poster={breathePoster}
            caption={
              <>
                <p className="real-app-note">Recorded in an earlier version of Airlock.</p>
                <a className="primary-link demo-download" href={appStoreUrl} rel="noreferrer">
                  Download Airlock free <span aria-hidden="true">↗</span>
                </a>
                <ShareLink item="demo" />
              </>
            }
            label="Airlock breathing session recorded in an earlier app version"
          >
            <div className="step-copy">
              <p className="step-number">02</p>
              <h3 id="breathe">Breathe and earn Airtime.</h3>
              <p>
                By default, 15 seconds of guided breathing in Airlock earns 5 minutes of Airtime. To finish early
                and see what you earned, pause the session and tap <strong>End session</strong>. You can change the
                session length, breathing exercise, pace, and haptics.
              </p>
              <a className="text-link" href={flowerReelLink.href} rel="noreferrer">
                {flowerReelLink.label} <span aria-hidden="true">{flowerReelLink.arrow}</span>
              </a>
            </div>
          </LoopingVideo>

          <article className="story-row story-unlock">
            <div className="step-copy">
              <p className="step-number">03</p>
              <h3 id="unlock">Unlock for a few minutes.</h3>
              <p>
                Choose 5 to 30 minutes, then tap the unlock button to use that much Airtime.
                When time runs out, Airlock blocks your selected apps and websites again.
              </p>
              <div className="unlock-actions">
                <AppStoreQr />
                <a className="text-link unlock-download" href={appStoreUrl} target="_blank" rel="noreferrer">
                  Download Airlock free <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <figure className="unlock-example">
              <img
                src={unlockScreen}
                width={854}
                height={770}
                loading="lazy"
                alt="45 minutes of Airtime available. The screen shows “Locked” and the button “Unlock for 15 min”."
              />
              <figcaption>Airlock’s Greenhouse screen with 15 minutes selected.</figcaption>
            </figure>
          </article>
        </section>

        <section className="principles" aria-labelledby="principles-title">
          <p className="section-number">Private by design</p>
          <h2 id="principles-title">Your breathing and blocking records stay on your iPhone.</h2>
          <p className="principles-lede">
            There’s no Airlock account or third-party analytics. Apple's optional usage and crash reports help us
            improve Airlock; you control sharing in iOS Settings.
          </p>
          <div className="principle-list">
            <p>No account</p>
            <p>No tracking</p>
            <p>No ads</p>
          </div>
          <a className="round-link" href={`./privacy/${siteSearch}`}>
            Read the privacy policy <span aria-hidden="true">↗</span>
          </a>
        </section>
      </main>
    </SiteChrome>
  );
}
