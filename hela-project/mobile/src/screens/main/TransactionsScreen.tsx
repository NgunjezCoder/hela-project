import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TextInput, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import { transactionsApi } from '../../services/api';
import TransactionItem from '../../components/cards/TransactionItem';
import CategoryFilterPills from '../../components/common/CategoryFilterPills';
import { Colors, Typography, FontSize, Spacing, CategoryMeta } from '../../constants/theme';
import type { SpendingCategory, TopCategory } from '../../types';

const FILTER_OPTIONS = [
  { key: 'ALL', label: 'All' },
  { key: 'INCOME', label: 'Income' },
  ...Object.entries(CategoryMeta)
    .filter(([k]) => !['CHARGES', 'INCOME'].includes(k))
    .map(([key, meta]) => ({ key, label: meta.label })),
];

export default function TransactionsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [filter, setFilter] = useState<string>(route.params?.filter === 'review' ? 'REVIEW' : 'ALL');
  const [search, setSearch] = useState('');

  const isSpendingCategory = !['ALL', 'INCOME', 'REVIEW'].includes(filter);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['transactions', filter],
    queryFn: async ({ pageParam = 0 }) => {
      const params: any = { page: pageParam, size: 20 };
      if (filter === 'INCOME') params.topCategory = 'INCOME' as TopCategory;
      if (isSpendingCategory) params.spendingCategory = filter as SpendingCategory;

      const res = await transactionsApi.list(params);
      return res.data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    initialPageParam: 0,
  });

  const allTransactions = useMemo(() => {
    const flat = data?.pages.flatMap(p => p.content) ?? [];
    if (!search) return flat;
    return flat.filter(t =>
      t.counterparty?.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  const totalCount = data?.pages[0]?.totalElements ?? 0;
  const monthLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        <Text style={styles.sub}>{monthLabel} · {totalCount} total</Text>
      </View>

      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search merchant or person"
          placeholderTextColor={Colors.text3}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.filterWrap}>
        <CategoryFilterPills
          options={FILTER_OPTIONS}
          active={filter}
          onChange={setFilter}
        />
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.green} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={allTransactions}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TransactionItem
              transaction={item}
              onPress={() => {
                if (item.needsReview) {
                  navigation.navigate('Recategorize', {
                    transactionId: item.id,
                    counterparty: item.counterparty ?? 'Unknown',
                  });
                } else {
                  navigation.navigate('TransactionDetail', { transactionId: item.id });
                }
              }}
            />
          )}
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator color={Colors.green} style={{ marginVertical: 16 }} />
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No transactions found</Text>
            </View>
          }
        />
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
  searchBox: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
  filterWrap: {
    paddingHorizontal: Spacing.base,
  },
  listContent: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing['2xl'],
  },
  empty: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.base,
    color: Colors.text3,
  },
});
