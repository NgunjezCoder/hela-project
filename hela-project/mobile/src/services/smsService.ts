import { Platform, PermissionsAndroid } from 'react-native';

// Type stub — react-native-get-sms-android types
interface SmsFilter {
  box?: 'inbox' | 'sent' | 'draft' | 'outbox' | 'failed' | 'queued';
  minDate?: number;
  maxDate?: number;
  bodyRegex?: string;
  address?: string;
  read?: 0 | 1;
  _id?: string;
  indexFrom?: number;
  maxCount?: number;
}

interface SmsMessage {
  _id: string;
  address: string;
  body: string;
  date: string;
  date_sent: string;
  read: string;
  type: string;
}

// -------------------------------------------------------------------------
// PERMISSIONS
// -------------------------------------------------------------------------

export const requestSmsPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return false;

  try {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_SMS,
      {
        title: 'Hela SMS Permission',
        message:
          'Hela reads your M-Pesa SMS messages to automatically track your spending. ' +
          'Your messages never leave your device without your consent.',
        buttonPositive: 'Allow',
        buttonNegative: 'Upload Statement Instead',
      }
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
};

// -------------------------------------------------------------------------
// READ M-PESA SMS
// -------------------------------------------------------------------------

const MPESA_ADDRESS = 'MPESA';
const MPESA_SENDER_PATTERNS = ['MPESA', 'M-PESA', 'Safaricom'];

/**
 * Read all M-Pesa SMS from inbox.
 * Optionally filter by date range for incremental sync.
 */
export const readMpesaSms = async (
  sinceDate?: Date
): Promise<string[]> => {
  if (Platform.OS !== 'android') return [];

  const hasPermission = await requestSmsPermission();
  if (!hasPermission) return [];

  return new Promise(resolve => {
    try {
      // Dynamic import — only available on Android bare workflow
      const SmsAndroid = require('react-native-get-sms-android');

      const filter: SmsFilter = {
        box: 'inbox',
        address: MPESA_ADDRESS,
        maxCount: 1000,
      };

      if (sinceDate) {
        filter.minDate = sinceDate.getTime();
      }

      SmsAndroid.list(
        JSON.stringify(filter),
        (fail: string) => {
          console.warn('SMS read failed:', fail);
          resolve([]);
        },
        (count: number, smsList: string) => {
          try {
            const messages: SmsMessage[] = JSON.parse(smsList);
            const bodies = messages
              .filter(msg =>
                MPESA_SENDER_PATTERNS.some(p =>
                  msg.address?.toUpperCase().includes(p.toUpperCase())
                )
              )
              .map(msg => msg.body)
              .filter(Boolean);

            resolve(bodies);
          } catch {
            resolve([]);
          }
        }
      );
    } catch {
      // react-native-get-sms-android not available (iOS / Expo Go)
      resolve([]);
    }
  });
};

/**
 * Read only new M-Pesa SMS since last sync.
 * Stores last sync timestamp in MMKV.
 */
export const readNewMpesaSms = async (): Promise<string[]> => {
  const { MMKV } = require('react-native-mmkv');
  const storage = new MMKV();

  const lastSync = storage.getNumber('last_sms_sync');
  const sinceDate = lastSync ? new Date(lastSync) : undefined;

  const messages = await readMpesaSms(sinceDate);

  if (messages.length > 0) {
    storage.set('last_sms_sync', Date.now());
  }

  return messages;
};
