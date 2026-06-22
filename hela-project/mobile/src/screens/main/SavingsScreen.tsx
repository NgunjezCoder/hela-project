import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { savingsApi } from '../../services/api';
import SavingsGoalCard from '../../components/cards/SavingsGoalCard';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

export default function SavingsScreen() {
  const navigation = useNavigation<any>();

  const { data: goals, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['savings'],
    queryFn: async () => (await savingsApi.getActive()).data,
  });

  const totalSaved = goals?.reduce((sum, g) => sum + g.currentAmount, 0) ?? 0;
  const totalTarget = goals?.reduce((sum, g) => sum + g.targetAmount, 0) ?? 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Savings Goals</Text>
        <Text style={styles.sub}>{goals?.length ?? 0} active goals</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.green} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={Colors.green}
            />
          }
        >
          {/* Summary card */}
          {goals && goals.length > 0 && (
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryStat}>
                  <Text style={styles.summaryLabel}>Total saved</Text>
                  <Text style={[styles.summaryValue, { color: Colors.green }]}>
                    KES {Math.round(totalSaved).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryStat}>
                  <Text style={styles.summaryLabel}>Total target</Text>
                  <Text style={styles.summaryValue}>
                    KES {Math.round(totalTarget).toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Goals list */}
          {goals?.map(goal => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              onPress={() => navigation.navigate('CreateSavingsGoal', { goalId: goal.id })}
            />
          ))}

          {goals?.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>💰</Text>
              <Text style={styles.emptyText}>No savings goals yet</Text>
              <Text style={styles.emptySub}>
                Set a goal and link your M-Pesa transfers to track progress
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('CreateSavingsGoal')}
            activeOpacity={0.8}
          >
            <Text style={styles.addBtnText}>+ New savings goal</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
  title: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.xl,
    color: Colors.text1,
  },
  sub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
    marginBottom: Spacing.base,
  },
  content: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing['2xl'],
  },
  summaryCard: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryStat: { flex: 1, alignItems: 'center' },
  summaryLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    marginBottom: 2,
  },
  summaryValue: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.md,
    color: Colors.text1,
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.base,
    color: Colors.text2,
    marginBottom: 4,
  },
  emptySub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text3,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: Spacing.xl,
  },
  addBtn: {
    backgroundColor: Colors.greenDim,
    borderWidth: 1,
    borderColor: Colors.greenMid,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  addBtnText: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.green,
  },
});
