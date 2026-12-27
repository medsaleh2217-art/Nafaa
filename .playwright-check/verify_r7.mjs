
import { execSync } from "child_process";

const run = (cmd) => execSync(cmd, { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
const safeRun = (cmd) => { try { return run(cmd); } catch (e) { return e.stdout || e.stderr || e.message; } };

console.log("Opening desktop...");
safeRun("playwright-cli open http://localhost:3000 --viewport=1440x900");
safeRun("playwright-cli eval "sessionStorage.setItem('nafe_intro_seen_v3', '1'); location.reload()"");
await new Promise(r => setTimeout(r, 2500));

// Scroll to mission section + capture
safeRun("playwright-cli eval "(() => { const h = Array.from(document.querySelectorAll('h2')).find(el => el.textContent?.includes('رسالتنا')); if (h) h.scrollIntoView({ behavior: 'instant', block: 'center' }); })()"");
await new Promise(r => setTimeout(r, 1200));
safeRun("playwright-cli screenshot --filename=.playwright-check/r7-desktop-mission.png");

// Scroll to bottom CTA + skyline footer
safeRun("playwright-cli eval "window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })"");
await new Promise(r => setTimeout(r, 1200));
safeRun("playwright-cli screenshot --filename=.playwright-check/r7-desktop-footer.png");

const statsDesktop = safeRun("playwright-cli eval "JSON.stringify({ overflow: document.documentElement.scrollWidth > window.innerWidth, totalImgs: document.querySelectorAll('img').length, brokenImgs: Array.from(document.querySelectorAll('img')).filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src) })"");
console.log("Desktop stats:", statsDesktop.trim());

// Check mobile hero with strengthened scrim
safeRun("playwright-cli resize 390 844");
safeRun("playwright-cli eval "window.scrollTo({ top: 0, behavior: 'instant' })"");
await new Promise(r => setTimeout(r, 800));
safeRun("playwright-cli screenshot --filename=.playwright-check/r7-mobile-hero.png");

const statsMobile = safeRun("playwright-cli eval "JSON.stringify({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, overflow: document.documentElement.scrollWidth > window.innerWidth })"");
console.log("Mobile stats:", statsMobile.trim());

const consoleLogs = safeRun("playwright-cli console");
console.log("Console:", consoleLogs.trim().slice(0, 600));
safeRun("playwright-cli close");
