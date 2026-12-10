import { Alert as NativeAlert, Platform } from 'react-native';

type Btn = { text: string; style?: 'default' | 'cancel' | 'destructive'; onPress?: () => void };

// Works on phones AND in the web browser (React Native's own Alert shows nothing on web).
export const Alert = {
  alert(title: string, message?: string, buttons?: Btn[]) {
    if (Platform.OS !== 'web') { NativeAlert.alert(title, message, buttons as any); return; }
    const text = message ? `${title}\n\n${message}` : title;
    console.warn('[Alert]', text);
    if (!buttons || buttons.length === 0) { window.alert(text); return; }
    if (buttons.length === 1) { window.alert(text); buttons[0].onPress?.(); return; }
    const cancel = buttons.find((b) => b.style === 'cancel');
    const others = buttons.filter((b) => b !== cancel);
    if (cancel) {
      if (window.confirm(text)) others[0]?.onPress?.(); else cancel.onPress?.();
    } else {
      const ok = window.confirm(`${text}\n\nOK = ${buttons[0].text}\nCancel = ${buttons[1].text}`);
      (ok ? buttons[0] : buttons[1]).onPress?.();
    }
  },
};
