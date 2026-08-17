// Service Worker Registration for CBO ERP PWA

export function registerServiceWorker() {
  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      const swUrl = "/sw.js";

      navigator.serviceWorker
        .register(swUrl)
        .then((registration) => {
          // Check for SW updates periodically (every 60 mins)
          setInterval(() => {
            registration.update();
          }, 1000 * 60 * 60);

          registration.onupdatefound = () => {
            const installingWorker = registration.installing;
            if (installingWorker == null) {
              return;
            }
            installingWorker.onstatechange = () => {
              if (installingWorker.state === "installed") {
                if (navigator.serviceWorker.controller) {
                  // New content is available; notify app
                  window.dispatchEvent(new CustomEvent("cbo_sw_update_ready"));
                }
              }
            };
          };
        })
        .catch((error) => {
          console.warn("CBO PWA Service Worker registration failed:", error);
        });
    });
  }
}

export function unregisterServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
      })
      .catch((error) => {
        console.error(error.message);
      });
  }
}
