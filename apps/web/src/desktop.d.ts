export {};

declare global {
  interface Window {
    /** Present only inside the Mac app (see apps/desktop/src/preload.ts). */
    desktop?: {
      isDesktop: true;
      setTrayTitle: (text: string) => void;
      notify: (title: string, body: string) => void;
    };
  }
}
