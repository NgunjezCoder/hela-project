import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { format } from 'date-fns';
import { paymentsApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);

  const { data: subscription } = useQuery({
    queryKey: ['subscription'],
    queryFn: async () => (await paymentsApi.getStatus()).data,
  });

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: logout },
    ]);
  };

  const isPremium = subscription?.isActive;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>

        {/* Avatar + info */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.displayName ?? user?.phoneNumber ?? '?')[0].toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>
            {user?.displayName ?? 'Hela User'}
          </Text>
          <Text style={styles.phone}>{user?.phoneNumber}</Text>
          {isPremium && (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumBadgeText}>⭐ HELA PREMIUM</Text>
            </View>
          )}
        </View>

        {/* Subscription card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription</Text>
          {isPremium ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Status</Text>
              <Text style={[styles.rowValue, { color: Colors.green }]}>Active</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.upgradeBtn}
              onPress={() => navigation.navigate('Premium')}
              activeOpacity={0.85}
            >
              <Text style={styles.upgradeBtnText}>Upgrade to Premium — KES 299/mo</Text>
            </TouchableOpacity>
          )}
          {subscription?.expiresAt && isPremium && (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Renews</Text>
              <Text style={styles.rowValue}>
                {format(new Date(subscription.expiresAt), 'MMM d, yyyy')}
              </Text>
            </View>
          )}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          {[
            { label: 'Re-sync M-Pesa SMS', icon: '🔄', onPress: () => navigation.navigate('Syncing') },
            { label: 'Upload statement (PDF)', icon: '📄', onPress: () => {} },
            { label: 'My bank accounts', icon: '🏦', onPress: () => {} },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={styles.row}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.rowLeft}>
                <Text style={styles.rowIcon}>{item.icon}</Text>
                <Text style={styles.rowLabel}>{item.label}</Text>
              </View>
              <Text style={styles.rowArrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          {[
            { label: 'Privacy policy', onPress: () => {} },
            { label: 'Terms of service', onPress: () => {} },
            { label: 'Version 1.0.0', onPress: () => {} },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={styles.row}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <Text style={styles.rowLabel}>{item.label}</Text>
              <Text style={styles.rowArrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing['2xl'],
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.greenDim,
    borderWidth: 2,
    borderColor: Colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  avatarText: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize['2xl'],
    color: Colors.green,
  },
  name: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.lg,
    color: Colors.text1,
    marginBottom: 2,
  },
  phone: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.sm,
    color: Colors.text3,
    marginBottom: Spacing.sm,
  },
  premiumBadge: {
    backgroundColor: '#2D2200',
    borderWidth: 1,
    borderColor: '#5A4400',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  premiumBadgeText: {
    fontFamily: Typography.monoBold,
    fontSize: 10,
    color: Colors.amber,
    letterSpacing: 1,
  },
  section: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Typography.monoRegular,
    fontSize: 10,
    color: Colors.text3,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rowIcon: { fontSize: 16 },
  rowLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
  },
  rowValue: {
    fontFamily: Typography.sansMedium,
    fontSize: FontSize.sm,
    color: Colors.text2,
  },
  rowArrow: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.text3,
  },
  upgradeBtn: {
    backgroundColor: Colors.green,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm + 2,
    alignItems: 'center',
  },
  upgradeBtnText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.sm,
    color: '#000',
  },
  signOutBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  signOutText: {
    fontFamily: Typography.sansMedium,
    fontSize: FontSize.base,
    color: Colors.red,
  },
});
