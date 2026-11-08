import { onAuthStateChanged } from 'firebase/auth';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { auth } from '@/lib/firebase';
import { syncDailyReminder } from '@/lib/reminders';

export function ReminderSync() {
  useEffect(() => {
    const refresh = () => {
      const user = auth.currentUser;
      if (!user) return;
      void user.getIdToken().then((idToken) => syncDailyReminder(idToken));
    };

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) refresh();
    });
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });

    return () => {
      unsubscribe();
      subscription.remove();
    };
  }, []);

  return null;
}
