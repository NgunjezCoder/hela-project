import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { dashboardApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import BalanceCard from '../../components/cards/BalanceCard';
import CategoryDonut from '../../components/charts/CategoryDonut';
import ReviewBanner from '../../components/cards/ReviewBanner';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();

  const { data: dashboard, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await dashboardApi.get()).data,
  });

  const greeting = getGreeting();
  const firstName = user?.displayName?.split(' ')[0] ?? 'there';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.green}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.name}>{firstName}</Text>
          </View>
          <TouchableOpacity style={styles.bellBtn}>
            <Text style={styles.bellIcon}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* Review banner */}
        {dashboard && dashboard.transactionsNeedingReview > 0 && (
          <ReviewBanner
            count={dashboard.transactionsNeedingReview}
            onPress={() => navigation.navigate('Transactions', { filter: 'review' })}
          />
        )}

        {/* Balance card */}
        {dashboard && (
          <BalanceCard
            balance={dashboard.mpesaBalance}
            income={dashboard.totalIncome}
            spending={dashboard.totalSpending}
          />
        )}

        {/* Charges callout */}
        {dashboard && dashboard.totalCharges > 0 && (
          <TouchableOpacity
            style={styles.chargesCard}
            onPress={() => navigation.navigate('MonthlyReport', {})}
            activeOpacity={0.8}
          >
            <Text style={styles.chargesIcon}>💸</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.chargesLabel}>M-Pesa fees this month</Text>
              <Text style={styles.chargesAmount}>
                KES {dashboard.totalCharges.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
              </Text>
            </View>
            <Text style={styles.chargesArrow}>→</Text>
          </TouchableOpacity>
        )}

        {/* Category breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top categories</Text>
          {dashboard && <CategoryDonut breakdown={dashboard.categoryBreakdown} />}
        </View>

        {/* Quick links */}
        <View style={styles.quickLinks}>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => navigation.navigate('MonthlyReport', {})}
          >
            <Text style={styles.quickLinkIcon}>📊</Text>
            <Text style={styles.quickLinkText}>Monthly Report</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickLink}
            onPress={() => navigation.navigate('Premium')}
          >
            <Text style={styles.quickLinkIcon}>⭐</Text>
            <Text style={styles.quickLinkText}>Go Premium</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing['2xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  greeting: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
  },
  name: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.lg,
    color: Colors.text1,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellIcon: { fontSize: 15 },
  chargesCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    gap: Spacing.sm,
  },
  chargesIcon: { fontSize: 20 },
  chargesLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
  },
  chargesAmount: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.base,
    color: Colors.red,
  },
  chargesArrow: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.text3,
  },
  section: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
    marginBottom: Spacing.md,
  },
  quickLinks: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  quickLink: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.base,
    alignItems: 'center',
    gap: 6,
  },
  quickLinkIcon: { fontSize: 18 },
  quickLinkText: {
    fontFamily: Typography.sansMedium,
    fontSize: FontSize.xs,
    color: Colors.text2,
  },
});
