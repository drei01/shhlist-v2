import { useEffect, useRef, useState } from 'react';

export default function useAppInstall() {
  const [canInstall, setCanInstall] = useState(false);
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const installedRef = useRef(false);

  useEffect(() => {
    const standalone = window.matchMedia ? window.matchMedia('(display-mode: standalone)') : null;
    const isStandalone = () => Boolean(standalone?.matches || window.navigator.standalone);
    installedRef.current = isStandalone();

    const clearPrompt = () => {
      promptRef.current = null;
      setCanInstall(false);
    };
    const handleInstallPrompt = (event: BeforeInstallPromptEvent) => {
      if (installedRef.current || isStandalone()) return;
      event.preventDefault();
      promptRef.current = event;
      setCanInstall(true);
    };
    const handleInstalled = () => {
      installedRef.current = true;
      clearPrompt();
    };
    const handleDisplayMode = () => {
      if (isStandalone()) handleInstalled();
    };

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    if (standalone?.addEventListener) standalone.addEventListener('change', handleDisplayMode);
    else if (standalone?.addListener) standalone.addListener(handleDisplayMode);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
      if (standalone?.removeEventListener) standalone.removeEventListener('change', handleDisplayMode);
      else if (standalone?.removeListener) standalone.removeListener(handleDisplayMode);
    };
  }, []);

  const installApp = async () => {
    const installPrompt = promptRef.current;
    if (!installPrompt || installedRef.current) return;
    // Each browser prompt can only be used once, including when dismissed.
    promptRef.current = null;
    setCanInstall(false);
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === 'accepted') installedRef.current = true;
    } catch (error) {
      console.error('Could not open the app install prompt:', error);
    }
  };

  return { canInstall, installApp };
}
