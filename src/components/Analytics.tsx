"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { captureUtm } from "@/lib/track";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

// GA4 con Consent Mode v2 (denegado por defecto) y Meta Pixel solo tras aceptar.
export function Analytics() {
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    captureUtm();
    const t = window.setTimeout(() => {
      try {
        const c = localStorage.getItem("lk_consent");
        setConsent(c === "granted" || c === "denied" ? c : null);
        if (c !== "granted" && c !== "denied") setAsk(true);
      } catch {
        setConsent("denied");
      }
    }, 1200);
    return () => window.clearTimeout(t);
  }, []);

  const decide = (value: "granted" | "denied") => {
    setConsent(value);
    setAsk(false);
    try {
      localStorage.setItem("lk_consent", value);
      window.dispatchEvent(new Event("lk-consent"));
    } catch {}
    window.gtag?.("consent", "update", {
      ad_storage: value,
      analytics_storage: value,
      ad_user_data: value,
      ad_personalization: value,
    });
  };

  return (
    <>
      {GA_ID && (
        <>
          <Script id="ga-consent" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
            try { if (localStorage.getItem('lk_consent') === 'granted') gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'}); } catch (e) {}
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}</Script>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        </>
      )}
      {PIXEL_ID && consent === "granted" && (
        <Script id="meta-pixel" strategy="afterInteractive">{`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
          n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
          document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('init','${PIXEL_ID}');fbq('track','PageView');
        `}</Script>
      )}
      {ask && consent === null && (
        <div
          role="region"
          aria-label="Cookies"
          className="fixed inset-x-3 bottom-3 z-[500] flex flex-col gap-2 rounded-[var(--radius-card)] border border-rule bg-paper-2 p-3 text-[var(--text-xs)] sm:left-auto sm:right-24 sm:max-w-md sm:gap-3 sm:p-4 sm:text-[var(--text-sm)] md:bottom-7"
        >
          <p className="text-ink-2">
            Usamos cookies para medir visitas y mejorar nuestros anuncios.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary min-h-11 sm:min-h-[40px]" onClick={() => decide("granted")}>Aceptar</button>
            <button type="button" className="btn btn-ghost min-h-11 sm:min-h-[40px]" onClick={() => decide("denied")}>Seguir sin cookies</button>
          </div>
        </div>
      )}
    </>
  );
}
