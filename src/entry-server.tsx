import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { HomePage } from './pages/HomePage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SupportPage } from './pages/SupportPage';
import { PressPage } from './pages/PressPage';
import { StudyPage } from './pages/StudyPage';

const pages = { '/': HomePage, '/privacy/': PrivacyPage, '/support/': SupportPage, '/study/': StudyPage, '/press/': PressPage };

export function render(path: keyof typeof pages) {
  const Page = pages[path];
  return renderToString(<StrictMode><Page /></StrictMode>, { identifierPrefix: 'airlock-' });
}
