import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParams } from '../../navigation';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParams, 'Welcome'>;
};

export default function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>

        {/* Logo */}
        <View style={styles.logoArea}>
          <Text style={styles.logo}>Hela</Text>
          <View style={styles.logoDot} />
        </View>

        {/* Hero copy */}
        <View style={styles.hero}>
          <Text style={styles.headline}>See where every{'\n'}shilling goes.</Text>
          <Text style={styles.sub}>
            Hela reads your M-Pesa history and turns it into a clear picture of your
            spending — automatically.
          </Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>100%</Text>
            <Text style={styles.statLabel}>Auto-categorized</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>16</Text>
            <Text style={styles.statLabel}>Spending categories</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>Free</Text>
            <Text style={styles.statLabel}>To get started</Text>
          </View>
        </View>

        {/* CTAs */}
        <View style={styles.ctas}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => navigation.navigate('PhoneLogin')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnPrimaryText}>Create account</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnGhost}
            onPress={() => navigation.navigate('PhoneLogin')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnGhostText}>Sign in</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.privacy}>Your data stays on your phone.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing['3xl'],
    paddingBottom: Spacing.lg,
  },
  logoArea: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  logo: {
    fontFamily: Typography.monoBold,
    fontSize: 38,
    color: Colors.green,
    letterSpacing: -2,
  },
  logoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.green,
    marginLeft: 4,
    marginBottom: 8,
  },
  hero: {
    marginBottom: Spacing['2xl'],
  },
  headline: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize['4xl'],
    color: Colors.text1,
    letterSpacing: -1,
    lineHeight: 42,
    marginBottom: Spacing.md,
  },
  sub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.base,
    marginBottom: Spacing['2xl'],
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.md,
    color: Colors.green,
    marginBottom: 2,
  },
  statLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.sm,
  },
  ctas: {
    gap: Spacing.sm,
    marginBottom: Spacing.base,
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
  privacy: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    textAlign: 'center',
  },
});
