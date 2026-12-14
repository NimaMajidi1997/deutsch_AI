import { GoogleAnalytics } from "@next/third-parties/google";

// Set at build time (Dockerfile build arg, from the GitHub repository variable NEXT_PUBLIC_GA_ID).
// Unset, as in local dev, means no tracking at all.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * Opt-out for the owner's own browsers: /?ga-optout=1 once per browser, /?ga-optout=0 to undo.
 * Sets Google's documented ga-disable-<ID> flag, which must exist before gtag loads, so it goes
 * in <head>.
 */
export function AnalyticsOptOut() {
  if (!GA_ID || process.env.NODE_ENV !== "production") return null;
  const js = `try{var k='dai-ga-optout',v=new URLSearchParams(location.search).get('ga-optout');if(v==='1')localStorage.setItem(k,'1');else if(v==='0')localStorage.removeItem(k);if(localStorage.getItem(k)==='1')window['ga-disable-${GA_ID}']=true}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}

export function Analytics() {
  if (!GA_ID || process.env.NODE_ENV !== "production") return null;
  return <GoogleAnalytics gaId={GA_ID} />;
}
