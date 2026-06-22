import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV();

// -------------------------------------------------------------------------
// CONFIGURATION
// -------------------------------------------------------------------------

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// -------------------------------------------------------------------------
// PERMISSIONS + TOKEN REGISTRATION
// -------------------------------------------------------------------------

export const registerForPushNotifications = async (): Promise<string | null> => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Push notification permission denied');
      return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync();
    const token = tokenData.data;

    storage.set('push_token', token);

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Hela Notifications',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#00D26A',
      });

      await Notifications.setNotificationChannelAsync('budget-alerts', {
        name: 'Budget Alerts',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FFB547',
      });
    }

    return token;
  } catch (e) {
    console.warn('Push registration failed:', e);
    return null;
  }
};

// -------------------------------------------------------------------------
// NOTIFICATION TYPES (matches backend triggers)
// -------------------------------------------------------------------------

export type NotificationType =
  | 'BUDGET_WARNING'      // 80% of budget used
  | 'BUDGET_EXCEEDED'     // over budget
  | 'WEEKLY_SUMMARY'      // Sunday digest
  | 'UNUSUAL_SPEND'       // anomaly detected
  | 'FORGOTTEN_SUB'       // recurring charge flagged
  | 'GOAL_REACHED'        // savings goal completed
  | 'REVIEW_REMINDER';    // uncategorized transactions pending

interface NotificationData {
  type: NotificationType;
  transactionId?: string;
  budgetId?: string;
  goalId?: string;
}

// -------------------------------------------------------------------------
// LOCAL NOTIFICATION HELPERS (for testing / immediate triggers)
// -------------------------------------------------------------------------

export const sendLocalNotification = async (
  title: string,
  body: string,
  data?: NotificationData
) => {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: true },
    trigger: null, // immediate
  });
};

// -------------------------------------------------------------------------
// NOTIFICATION RESPONSE HANDLING
// -------------------------------------------------------------------------

/**
 * Call this once in App.tsx to handle taps on notifications.
 * Returns the navigation target based on notification type.
 */
export const getNavigationTarget = (data: NotificationData): { screen: string; params?: any } => {
  switch (data.type) {
    case 'BUDGET_WARNING':
    case 'BUDGET_EXCEEDED':
      return { screen: 'Budgets' };
    case 'WEEKLY_SUMMARY':
      return { screen: 'MonthlyReport', params: {} };
    case 'UNUSUAL_SPEND':
      return data.transactionId
        ? { screen: 'TransactionDetail', params: { transactionId: data.transactionId } }
        : { screen: 'Transactions' };
    case 'FORGOTTEN_SUB':
      return { screen: 'MonthlyReport', params: {} };
    case 'GOAL_REACHED':
      return { screen: 'Savings' };
    case 'REVIEW_REMINDER':
      return { screen: 'Transactions', params: { filter: 'review' } };
    default:
      return { screen: 'Home' };
  }
};

export const getPushToken = (): string | null => {
  return storage.getString('push_token') ?? null;
};
