import { useEffect, useRef, memo, type CSSProperties } from "react";

export interface KakaoAdBannerProps {
  className?: string;
  unit?: string;
  width?: string | number;
  height?: string | number;
  style?: CSSProperties;
}

/**
 * Kakao AdFit Official Banner Component
 * Implements the standard React/Next.js dynamic <ins> + <script> insertion pattern
 * directly into the document DOM without iframes.
 */
function isElementVisibleForAd(el: HTMLElement | null): boolean {
  if (!el || typeof window === "undefined") return false;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;

  let cur: HTMLElement | null = el;
  while (cur && cur.nodeType === 1) {
    const cs = window.getComputedStyle(cur);
    if (cs.display === "none" || cs.visibility === "hidden") {
      return false;
    }
    const opacity = parseFloat(cs.opacity || "1");
    if (!Number.isFinite(opacity) || opacity <= 0) {
      return false;
    }
    cur = cur.parentElement;
  }
  return true;
}

export const KakaoAdBanner = memo(function KakaoAdBanner({
  className = "",
  unit = "DAN-keG6pMHM3YLMdQa4",
  width = "320",
  height = "50",
  style
}: KakaoAdBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const w = String(width);
  const h = String(height);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let mounted = false;
    let pollTimer: number | undefined;
    let resizeObs: ResizeObserver | undefined;

    const mountAd = () => {
      if (cancelled || mounted || !container) return;
      if (!isElementVisibleForAd(container)) return;

      mounted = true;
      if (pollTimer !== undefined) {
        window.clearInterval(pollTimer);
        pollTimer = undefined;
      }
      if (resizeObs) {
        resizeObs.disconnect();
        resizeObs = undefined;
      }

      container.innerHTML = "";

      // 1. Create official Kakao AdFit <ins> element
      const ins = document.createElement("ins");
      ins.className = "kakao_ad_area";
      ins.style.display = "none";
      ins.setAttribute("data-ad-unit", unit);
      ins.setAttribute("data-ad-width", w);
      ins.setAttribute("data-ad-height", h);

      // 2. Create official Kakao AdFit script element
      const script = document.createElement("script");
      script.type = "text/javascript";
      script.src = "https://t1.daumcdn.net/kas/static/ba.min.js";
      script.charset = "utf-8";
      script.async = true;

      container.appendChild(ins);
      container.appendChild(script);
    };

    // Attempt after layout paint so <style> tags and initial frames settle
    const rafId = window.requestAnimationFrame(() => {
      mountAd();
      if (!mounted && !cancelled) {
        let attempts = 0;
        pollTimer = window.setInterval(() => {
          attempts += 1;
          mountAd();
          if (mounted || attempts >= 30) {
            if (pollTimer !== undefined) {
              window.clearInterval(pollTimer);
              pollTimer = undefined;
            }
          }
        }, 120);
      }
    });

    if (typeof ResizeObserver !== "undefined") {
      resizeObs = new ResizeObserver(() => {
        mountAd();
      });
      resizeObs.observe(container);
    }

    const onResize = () => mountAd();
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (pollTimer !== undefined) window.clearInterval(pollTimer);
      if (resizeObs) resizeObs.disconnect();
      window.removeEventListener("resize", onResize);
      try {
        const adfit = (window as unknown as { adfit?: { destroy?: (u: string) => void } }).adfit;
        if (mounted && adfit?.destroy) {
          adfit.destroy(unit);
        }
      } catch {
        // Ignore adfit cleanup errors
      }
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [unit, w, h]);

  return (
    <div
      className={`kakao-ad-wrapper ${className}`}
      style={{
        width: `${w}px`,
        minHeight: `${h}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        margin: "0 auto",
        position: "relative",
        boxSizing: "border-box",
        ...style
      }}
    >
      <div
        ref={containerRef}
        style={{
          width: `${w}px`,
          minHeight: `${h}px`,
          display: "flex",
          justifyContent: "center",
          alignItems: "center"
        }}
      />
    </div>
  );
});

/**
 * 320x50 Top Page Banner (DAN-keG6pMHM3YLMdQa4)
 * Placed at the top of each page
 */
export const KakaoTopBanner = memo(function KakaoTopBanner({
  className = "",
  style
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`pct-ad-top-wrapper ${className}`}
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        margin: "12px 0 16px 0",
        minHeight: "50px",
        overflow: "hidden",
        ...style
      }}
    >
      <KakaoAdBanner
        unit="DAN-keG6pMHM3YLMdQa4"
        width="320"
        height="50"
      />
    </div>
  );
});

/**
 * 300x250 Middle Page Banner (DAN-yIR46FWNSqGqGUfK)
 * Placed in the middle of each page
 */
export const KakaoMiddleBanner = memo(function KakaoMiddleBanner({
  className = "",
  style
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`pct-ad-middle-wrapper ${className}`}
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        margin: "24px 0",
        minHeight: "250px",
        overflow: "hidden",
        ...style
      }}
    >
      <KakaoAdBanner
        unit="DAN-yIR46FWNSqGqGUfK"
        width="300"
        height="250"
      />
    </div>
  );
});

export default KakaoAdBanner;
