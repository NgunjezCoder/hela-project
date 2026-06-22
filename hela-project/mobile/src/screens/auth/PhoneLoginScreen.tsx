import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParams } from '../../navigation';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParams, 'PhoneLogin'>;
};

export default function PhoneLoginScreen({ navigation }: Props) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async () => {
    const cleaned = phone.replace(/\s/g, '');
    if (cleaned.length < 9) {
      setError('Enter a valid Safaricom number');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const fullNumber = '+254' + (cleaned.startsWith('0')
        ? cleaned.substring(1) : cleaned);

      const confirmation = await auth().signInWithPhoneNumber(fullNumber);
      // Pass confirmation to OTP screen
      navigation.navigate('Otp', {
        phoneNumber: fullNumber,
        // @ts-ignore — passing confirmation object via params
        confirmation,
      });
    } catch (e: any) {
      setError(e?.message ?? 'Failed to send code. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>What's your number?</Text>
        <Text style={styles.sub}>We'll send a one-time code to verify it's you.</Text>

        {/* Phone input */}
        <View style={styles.inputRow}>
          <Text style={styles.flag}>🇰🇪</Text>
          <Text style={styles.prefix}>+254</Text>
          <TextInput
            style={styles.input}
            placeholder="712 345 678"
            placeholderTextColor={Colors.text3}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={t => { setPhone(t); setError(''); }}
            maxLength={12}
            autoFocus
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleSend}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#000" />
            : <Text style={styles.btnText}>Send code</Text>
          }
        </TouchableOpacity>

        <Text style={styles.legal}>
          Standard SMS rates apply. We don't share your number.
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.lg,
  },
  back: { marginBottom: Spacing['2xl'] },
  backText: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.xs,
    color: Colors.green,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  title: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize['2xl'],
    color: Colors.text1,
    letterSpacing: -0.5,
    marginBottom: Spacing.sm,
  },
  sub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
    marginBottom: Spacing['2xl'],
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  flag: { fontSize: FontSize.lg },
  prefix: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
  input: {
    flex: 1,
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.base,
    color: Colors.text1,
  },
  error: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.red,
    marginBottom: Spacing.sm,
  },
  btn: {
    backgroundColor: Colors.green,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.base,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: '#000',
  },
  legal: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    textAlign: 'center',
    lineHeight: 18,
  },
});
