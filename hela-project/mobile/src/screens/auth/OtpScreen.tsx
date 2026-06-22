import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { AuthStackParams } from '../../navigation';
import { useAuthStore } from '../../store/authStore';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParams, 'Otp'>;
  route: RouteProp<AuthStackParams, 'Otp'> & {
    params: { phoneNumber: string; confirmation: any };
  };
};

const OTP_LENGTH = 6;

export default function OtpScreen({ navigation, route }: Props) {
  const { phoneNumber, confirmation } = route.params as any;
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const inputRefs = useRef<TextInput[]>([]);
  const login = useAuthStore(s => s.login);

  useEffect(() => {
    const interval = setInterval(() => {
      setResendTimer(t => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (text: string, index: number) => {
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setError('');

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all filled
    if (newOtp.every(d => d !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (code: string) => {
    if (loading) return;
    setLoading(true);
    setError('');

    try {
      const credential = await confirmation.confirm(code);
      const token = await credential.user.getIdToken();
      await login(token);
      navigation.navigate('SmsPermission');
    } catch (e: any) {
      setError('Incorrect code. Please try again.');
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const maskedPhone = phoneNumber.replace(
    /(\+254)(\d{3})(\d{3})(\d{3})/,
    '$1 $2 $3 $4'
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Enter the code</Text>
        <Text style={styles.sub}>Sent to {maskedPhone}</Text>

        {/* OTP boxes */}
        <View style={styles.otpRow}>
          {Array(OTP_LENGTH).fill(0).map((_, i) => (
            <TextInput
              key={i}
              ref={ref => { if (ref) inputRefs.current[i] = ref; }}
              style={[styles.otpBox, otp[i] ? styles.otpBoxFilled : null]}
              value={otp[i]}
              onChangeText={t => handleChange(t, i)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
              autoFocus={i === 0}
            />
          ))}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={() => handleVerify(otp.join(''))}
          disabled={loading || otp.some(d => !d)}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#000" />
            : <Text style={styles.btnText}>Verify</Text>
          }
        </TouchableOpacity>

        <Text style={styles.resend}>
          {resendTimer > 0
            ? `Resend in 0:${resendTimer.toString().padStart(2, '0')}`
            : 'Didn\'t get a code? Tap to resend'
          }
        </Text>
      </View>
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
  otpRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  otpBox: {
    flex: 1,
    height: 52,
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    textAlign: 'center',
    fontFamily: Typography.monoBold,
    fontSize: FontSize.xl,
    color: Colors.text1,
  },
  otpBoxFilled: {
    borderColor: Colors.green,
  },
  error: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.red,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  btn: {
    backgroundColor: Colors.green,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: '#000',
  },
  resend: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text3,
    textAlign: 'center',
  },
});
