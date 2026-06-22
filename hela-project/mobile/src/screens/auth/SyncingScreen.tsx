import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { AuthStackParams } from '../../navigation';
import { readMpesaSms } from '../../services/smsService';
import { transactionsApi } from '../../services/api';
import { Colors, Typography, FontSize, Spacing } from '../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParams, 'Syncing'>;
};

const STEPS = [
  'Reading transactions...',
  'Categorizing...',
  'Building your dashboard...',
  'Done',
];

export default function SyncingScreen({ navigation }: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const [txnCount, setTxnCount] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    runSync();
  }, []);

  const runSync = async () => {
    // Step 1 — read SMS
    setStepIndex(0);
    animateTo(0.2);
    const messages = await readMpesaSms();
    setTxnCount(messages.length);

    // Step 2 — ingest to backend in batches of 100
    setStepIndex(1);
    animateTo(0.5);

    if (messages.length > 0) {
      const BATCH = 100;
      for (let i = 0; i < messages.length; i += BATCH) {
        const batch = messages.slice(i, i + BATCH);
        try {
          await transactionsApi.ingest(batch);
        } catch (e) {
          console.warn('Ingest batch failed:', e);
        }
      }
    }

    // Step 3 — build dashboard
    setStepIndex(2);
    animateTo(0.85);
    await new Promise(r => setTimeout(r, 800));

    // Done
    setStepIndex(3);
    animateTo(1);
    await new Promise(r => setTimeout(r, 600));

    // Navigate to main app — reset stack so user can't go back to auth
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Main' as any }],
      })
    );
  };

  const animateTo = (toValue: number) => {
    Animated.timing(progress, {
      toValue,
      duration: 600,
      useNativeDriver: false,
    }).start();
  };

  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>

        <View style={styles.logoArea}>
          <Text style={styles.logo}>Hela</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.step}>{STEPS[stepIndex]}</Text>

          {txnCount > 0 && stepIndex >= 1 && (
            <Text style={styles.count}>
              {txnCount} M-Pesa transactions found
            </Text>
          )}

          {/* Progress bar */}
          <View style={styles.track}>
            <Animated.View style={[styles.fill, { width }]} />
          </View>

          <Text style={styles.hint}>
            This only takes a moment
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing['3xl'],
  },
  logoArea: { marginBottom: Spacing['3xl'] * 2 },
  logo: {
    fontFamily: Typography.monoBold,
    fontSize: 34,
    color: Colors.green,
    letterSpacing: -2,
  },
  content: { alignItems: 'center' },
  step: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.lg,
    color: Colors.text1,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  count: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.sm,
    color: Colors.green,
    marginBottom: Spacing.xl,
  },
  track: {
    width: '100%',
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: Spacing.base,
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.green,
    borderRadius: 2,
  },
  hint: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text3,
  },
});
