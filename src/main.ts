import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/jetbrains-mono';
import './styles/tokens.css';
import './styles/base.css';

import { initSmoothScroll, ScrollTrigger } from './lib/motion';
import { chrome } from './sections/chrome';
import { hero } from './sections/hero';
import { about } from './sections/about';
import { skills } from './sections/skills';
import { projects } from './sections/projects';
import { contact } from './sections/contact';

const app = document.getElementById('app')!;
// chrome renders loader + nav + cursor (outside <main>); contact renders its section AND the <footer>.
app.innerHTML = `
  ${chrome.render()}
  <main id="main" tabindex="-1">
    ${hero.render()}
    ${about.render()}
    ${skills.render()}
    ${projects.render()}
    ${contact.render()}
  </main>
`;

initSmoothScroll();

const sections = [chrome, hero, about, skills, projects, contact];
const boot = () => {
  for (const s of sections) {
    try { s.enhance?.(document.body); } catch (err) { console.error(err); }
  }
  ScrollTrigger.refresh();
};

// Wait for fonts so split-text and pinned layouts measure correctly (cap at 2.5s).
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(boot);
window.addEventListener('load', () => ScrollTrigger.refresh());
