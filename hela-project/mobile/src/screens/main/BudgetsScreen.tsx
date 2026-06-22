import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { budgetsApi } from '../../services/api';
import BudgetItem from '../../components/cards/BudgetItem';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

export default function BudgetsScreen() {
  const navigation = useNavigation<any>();

  const { data: budgets, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['budgets'],
    queryFn: async () => (await budgetsApi.list()).data,
  });

  const onTrack = budgets?.filter(b => !b.isOverBudget).length ?? 0;
  const total = budgets?.length ?? 0;
  const monthLabel = new Date().toLocaleDateString('en-US', { month: 'long' });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Budgets</Text>
        <Text style={styles.sub}>
          {monthLabel} · {onTrack} of {total} on track
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.green} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.green} />
          }
        >
          {budgets?.map(b => (
            <BudgetItem
              key={b.budgetId}
              budget={b}
              onPress={() => navigation.navigate('CreateBudget', { category: b.category })}
            />
          ))}

          {budgets?.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No budgets set yet</Text>
              <Text style={styles.emptySub}>
                Set spending limits per category to stay on track
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('CreateBudget', {})}
            activeOpacity={0.8}
          >
            <Text style={styles.addBtnText}>+ Set new budget</Text>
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
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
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
  },
});
