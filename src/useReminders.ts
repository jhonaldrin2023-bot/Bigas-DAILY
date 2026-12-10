import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { syncReminders } from './notifications';
import { syncIfDirty } from './cloud';

// Keeps reminders up to date whenever the Home screen is shown.
export function useReminderSync() {
  useFocusEffect(useCallback(() => { syncReminders(); syncIfDirty(); }, []));
}
