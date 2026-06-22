import { useEffect, useCallback } from 'react';

type KeyHandler = () => void;

interface ShortcutMap {
  [key: string]: KeyHandler;
}

/**
 * Hook to register keyboard shortcuts.
 * @param shortcuts - Map of key combos to handlers
 * @example useKeyboard({ 'cmd+k': openSearch, 'escape': closeModal })
 */
export function useKeyboard(shortcuts: ShortcutMap) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const ctrlKey = isMac ? event.metaKey : event.ctrlKey;

      for (const [combo, handler] of Object.entries(shortcuts)) {
        const parts = combo.toLowerCase().split('+');
        const key = parts[parts.length - 1];
        const needsCtrl = parts.includes('cmd') || parts.includes('ctrl');
        const needsShift = parts.includes('shift');
        const needsAlt = parts.includes('alt');

        if (
          event.key.toLowerCase() === key &&
          (!needsCtrl || ctrlKey) &&
          (!needsShift || event.shiftKey) &&
          (!needsAlt || event.altKey)
        ) {
          event.preventDefault();
          handler();
          break;
        }
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
