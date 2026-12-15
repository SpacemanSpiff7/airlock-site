import { SiteChrome } from '../components/SiteChrome';
import { useContext, useEffect, useState } from 'react';
import { CampaignLinks } from '../attribution';

export const studyPlanText = `One task ___
Stop at ___
Return at ___
Next action ___

https://airlockapp.org/study/`;

function CopyStudyPlan() {
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'manual' | null>(null);
  useEffect(() => setStatus('idle'), []);
  if (!status) return null;

  async function copyPlan() {
    if (status === 'copying') return;
    setStatus('copying');
    try {
      await navigator.clipboard.writeText(studyPlanText);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  return (
    <div className="study-actions">
      <button type="button" className="study-button" onClick={copyPlan}
        aria-disabled={status === 'copying'} aria-describedby="plan-link">
        Copy blank plan
      </button>
      <span id="plan-link">Includes a link to this guide.</span>
      <span role="status">
        {status === 'copied' && 'Copied. Paste it into your notes or study chat.'}
        {status === 'manual' && 'Couldn’t copy. Select the text below and copy it manually.'}
      </span>
      {status === 'manual' && (
        <textarea aria-label="Blank plan and study guide link" readOnly rows={7}
          value={studyPlanText} onFocus={event => event.currentTarget.select()} />
      )}
    </div>
  );
}

export function StudyPage() {
  const { appStoreUrl, appStoreQr, siteSearch } = useContext(CampaignLinks);
  return (
    <SiteChrome current="study" tone="paper">
      <main id="main" className="study-main">
        <header className="study-heading">
          <p className="eyebrow">A study guide from Airlock</p>
          <h1>Start with <br />one task.</h1>
          <p className="study-lede">Choose a small piece of work, a stop point, and a way back after a break. You can use this guide with paper and a pen.</p>
          <div className="study-actions">
            <button className="study-button" onClick={() => window.print()}>Print this guide</button>
            <a href="/study/airlock-study-guide-letter.pdf" download>Download fillable US Letter PDF</a>
            <a href="/study/airlock-study-guide-a4.pdf" download>Download fillable A4 PDF</a>
          </div>
        </header>

        <ol className="study-steps" aria-label="Plan your next study block">
          <li>
            <h2>Name one concrete task.</h2>
            <p>Try “answer biology questions 1–4 without notes” or “outline the first two paragraphs.” If it feels too big, start with one question. Put away anything you don’t need for that task.</p>
          </li>
          <li>
            <h2>Choose a stop point and a break.</h2>
            <p>Pick a window that fits your day, such as 25 minutes. Work until the time or task ends. Then take a short break: stand up or get water. Decide when you’ll return before stepping away.</p>
          </li>
          <li>
            <h2>Leave a line to return to.</h2>
            <p>Before the break, write the next action: “Check question 2 against the lecture notes.” When you return, start there. If the plan no longer fits, make the next task smaller.</p>
          </li>
        </ol>

        <section className="study-plan" aria-labelledby="study-plan-title">
          <h2 id="study-plan-title">Your next block</h2>
          <p>Copy these four lines, or print and fill them in.</p>
          <dl>
            <div><dt>One task</dt><dd><span className="write-line" aria-hidden="true" /><span className="sr-only">Space to write your task</span></dd></div>
            <div><dt>Stop at</dt><dd><span className="write-line" aria-hidden="true" /><span className="sr-only">Space to write a time or task endpoint</span></dd></div>
            <div><dt>Return at</dt><dd><span className="write-line" aria-hidden="true" /><span className="sr-only">Space to write when you will return</span></dd></div>
            <div><dt>Next action</dt><dd><span className="write-line" aria-hidden="true" /><span className="sr-only">Space to write your first action after the break</span></dd></div>
          </dl>
          <CopyStudyPlan />
        </section>

        <aside className="study-app" aria-labelledby="study-app-title">
          <div>
            <p className="eyebrow">An optional tool</p>
            <h2 id="study-app-title">Want guided breathing, too?</h2>
            <p>Airlock is an iPhone app for iOS 26 or later. Guided breathing works on its own. With optional App Blocking, choose apps or websites, breathe to earn Airtime, choose an unlock duration, then tap Unlock.</p>
            <p>All features are free, with optional tips and no subscription.</p>
            <p><a href={`../${siteSearch}#breathe`}>Watch a recorded Airlock breathing session</a></p>
            <a className="primary-link" href={appStoreUrl}>Download Airlock free <span aria-hidden="true">↗</span></a>
          </div>
          <figure className="study-qr" aria-hidden="true">
            <img src={appStoreQr} alt="" width="141" height="141" loading="lazy" />
            <figcaption>Scan with your iPhone to open the App Store.</figcaption>
          </figure>
        </aside>

        <section className="study-sources" aria-labelledby="study-sources-title">
          <h2 id="study-sources-title">More study guidance</h2>
          <p>For more on specific tasks, active study and planned breaks, explore the <a href="https://learningcenter.unc.edu/tips-and-tools/studying-101-study-smarter-not-harder/">UNC Learning Center’s study guide</a> and <a href="https://lsc.cornell.edu/managing-time/">Cornell’s time-management guide</a>. These are independent resources, not endorsements of Airlock.</p>
          <p className="study-print-source">Get another copy at <a href="https://airlockapp.org/study/">airlockapp.org/study/</a></p>
        </section>
      </main>
    </SiteChrome>
  );
}
