import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParams } from '../../navigation';
import { requestSmsPermission } from '../../services/smsService';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParams, 'SmsPermission'>;
};

export default function SmsPermissionScreen({ navigation }: Props) {
  const [requesting, setRequesting] = useState(false);

  const handleAllow = async () => {
    setRequesting(true);
    const granted = await requestSmsPermission();
    setRequesting(false);
    navigation.navigate('Syncing');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>

        <View style={styles.iconBox}>
          <Text style={styles.icon}>💬</Text>
        </View>

        <Text style={styles.title}>One last thing</Text>
        <Text style={styles.body}>
          Hela reads your M-Pesa SMS messages to automatically categorize your spending.
          {'\n\n'}
          Your messages are processed on your device. Nothing leaves your phone without your consent.
        </Text>

        {/* Trust points */}
        {[
          'No SMS is stored on our servers',
          'Only M-Pesa messages are read',
          'You can revoke access anytime in Settings',
        ].map((point, i) => (
          <View key={i} style={styles.trustRow}>
            <Text style={styles.trustCheck}>✓</Text>
            <Text style={styles.trustText}>{point}</Text>
          </View>
        ))}

        <View style={styles.ctas}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={handleAllow}
            disabled={requesting}
            activeOpacity={0.85}
          >
            <Text style={styles.btnPrimaryText}>Allow SMS access</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnGhost}
            onPress={() => navigation.navigate('Syncing')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnGhostText}>Upload statement instead</Text>
          </TouchableOpacity>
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
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: Colors.greenDim,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  icon: { fontSize: 28 },
  title: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize['2xl'],
    color: Colors.text1,
    letterSpacing: -0.5,
    marginBottom: Spacing.base,
  },
  body: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  trustCheck: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.sm,
    color: Colors.green,
  },
  trustText: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
    flex: 1,
  },
  ctas: {
    position: 'absolute',
    bottom: Spacing['2xl'],
    left: Spacing.base,
    right: Spacing.base,
    gap: Spacing.sm,
  },
  btnPrimary: {
    backgroundColor: Colors.green,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  btnPrimaryText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: '#000',
  },
  btnGhost: {
    backgroundColor: 'transparent',
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  btnGhostText: {
    fontFamily: Typography.sansMedium,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
});
