import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentsApi } from '../../services/api';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

const FEATURES = [
  'Full transaction history — all time',
  'Budgets for all 15 categories',
  'Unlimited savings goals',
  'Monthly PDF report',
  'Spending insights + MoM comparisons',
  'Recurring charge detection',
];

export default function PremiumModal() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: () => paymentsApi.subscribe().then(r => r.data),
    onSuccess: (data) => {
      if (data.success) {
        Alert.alert(
          'Check your phone',
          'An M-Pesa payment prompt has been sent to your phone. Enter your PIN to complete.',
          [{ text: 'OK', onPress: () => {
            queryClient.invalidateQueries({ queryKey: ['subscription'] });
            navigation.goBack();
          }}]
        );
      } else {
        Alert.alert('Payment failed', 'Could not initiate payment. Please try again.');
      }
    },
    onError: () => {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.close}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>HELA PREMIUM</Text>
        </View>

        <Text style={styles.headline}>Unlock the full picture</Text>
        <Text style={styles.sub}>
          Full history, all budgets, insights, reports.
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>KES 299</Text>
          <Text style={styles.pricePer}>/month</Text>
        </View>
        <Text style={styles.priceSub}>Billed via M-Pesa. Cancel anytime.</Text>

        <View style={styles.featureList}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={styles.featureCheck}>
                <Text style={styles.featureCheckText}>✓</Text>
              </View>
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.payBtn, isPending && styles.payBtnDim]}
          onPress={() => mutate()}
          disabled={isPending}
          activeOpacity={0.85}
        >
          {isPending
            ? <ActivityIndicator color="#000" />
            : <Text style={styles.payBtnText}>Pay KES 299 via M-Pesa</Text>
          }
        </TouchableOpacity>

        <Text style={styles.stkNote}>
          You'll get an M-Pesa STK push to confirm payment.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    alignItems: 'flex-end',
  },
  close: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.lg,
    color: Colors.text3,
  },
  content: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing['2xl'],
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#2D2200',
    borderWidth: 1,
    borderColor: '#5A4400',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    marginBottom: Spacing.base,
  },
  badgeText: {
    fontFamily: Typography.monoBold,
    fontSize: 10,
    color: Colors.amber,
    letterSpacing: 1,
  },
  headline: {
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
    marginBottom: Spacing.xl,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 4,
  },
  price: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize['3xl'],
    color: Colors.text1,
    letterSpacing: -1,
  },
  pricePer: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
  priceSub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    marginBottom: Spacing.xl,
  },
  featureList: {
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  featureCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.greenDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCheckText: {
    fontFamily: Typography.monoBold,
    fontSize: 11,
    color: Colors.green,
  },
  featureText: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
    flex: 1,
  },
  payBtn: {
    backgroundColor: Colors.green,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  payBtnDim: { opacity: 0.5 },
  payBtnText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: '#000',
  },
  stkNote: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    textAlign: 'center',
  },
});
