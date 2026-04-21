import { useMemo } from 'react';

export function useTelegram() {
  const tg = window.Telegram?.WebApp;

  const user = useMemo(() => tg?.initDataUnsafe?.user, [tg]);

  return {
    tg,
    user,
    initData: tg?.initData,
    queryId: tg?.initDataUnsafe?.query_id,
    themeParams: tg?.themeParams,

    showMainButton: (text, onClick) => {
      if (!tg) return;
      tg.MainButton.setText(text);
      tg.MainButton.show();
      tg.MainButton.onClick(onClick);
    },

    hideMainButton: () => {
      if (!tg) return;
      tg.MainButton.hide();
    },

    showBackButton: (onClick) => {
      if (!tg) return;
      tg.BackButton.show();
      tg.BackButton.onClick(onClick);
    },

    hideBackButton: () => {
      if (!tg) return;
      tg.BackButton.hide();
    },

    showAlert: (message) => {
      if (tg) tg.showAlert(message);
      else alert(message);
    },

    showConfirm: (message, callback) => {
      if (tg) tg.showConfirm(message, callback);
      else callback(confirm(message));
    },

    haptic: (type = 'impact', style = 'medium') => {
      if (!tg?.HapticFeedback) return;
      if (type === 'impact') tg.HapticFeedback.impactOccurred(style);
      else if (type === 'notification') tg.HapticFeedback.notificationOccurred(style);
      else if (type === 'selection') tg.HapticFeedback.selectionChanged();
    },

    close: () => tg?.close(),
  };
}
