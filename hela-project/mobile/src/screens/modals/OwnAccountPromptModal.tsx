import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { accountsApi } from '../../services/api';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';
import type { OwnAccountIntent } from '../../types';

const OPTIONS: { intent: OwnAccountIntent; emoji: string; label: string; sub: string }[] = [
  {
    intent: 'SAVING',
    emoji: '💰',
    label: 'Saving it',
    sub: 'This is my savings account. Count transfers as savings.',
  },
  {
    intent: 'SPENDING',
    emoji: '💳',
    label: 'Paying something',
    sub: 'I use this account for bills or purchases.',
  },
  {
    intent: 'BUSINESS',
    emoji: '🏢',
    label: 'Business',
    sub: 'This is a business account.',
  },
];

export default function OwnAccountPromptModal() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { transactionId, bankName, paybillNumber } = route.params;
  const queryClient = useQueryClient();

  const [selected, setSelected] = useState<OwnAccountIntent | null>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      accountsApi.resolve({
        paybillNumber,
        bankName,
        intent: selected!,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      navigation.goBack();
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Skip</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Your account?</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.body}>
        <Text style={styles.question}>
          Is <Text style={styles.bankName}>{bankName}</Text> your own account?
        </Text>
        <Text style={styles.sub}>
          We'll use this to correctly categorize future transfers and never ask again.
        </Text>

        {OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.intent}
            style={[styles.option, selected === opt.intent && styles.optionSelected]}
            onPress={() => setSelected(opt.intent)}
            activeOpacity={0.8}
          >
            <Text style={styles.optionEmoji}>{opt.emoji}</Text>
            <View style={styles.optionText}>
              <Text style={[styles.optionLabel, selected === opt.intent && styles.optionLabelSelected]}>
                {opt.label}
              </Text>
              <Text style={styles.optionSub}>{opt.sub}</Text>
            </View>
            {selected === opt.intent && (
              <View style={styles.checkCircle}>
                <Text style={styles.check}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.confirmBtn, (!selected || isPending) && styles.confirmBtnDim]}
          onPress={() => selected && mutate()}
          disabled={!selected || isPending}
          activeOpacity={0.85}
        >
          {isPending
            ? <ActivityIndicator color="#000" />
            : <Text style={styles.confirmBtnText}>Confirm & remember</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.notMine}>
          <Text style={styles.notMineText}>This is not my account</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancel: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
  title: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.text1,
  },
  body: {
    padding: Spacing.base,
  },
  question: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.xl,
    color: Colors.text1,
    marginBottom: Spacing.sm,
    letterSpacing: -0.5,
  },
  bankName: { color: Colors.green },
  sub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
    marginBottom: Spacing.xl,
    lineHeight: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  optionSelected: {
    borderColor: Colors.green,
    backgroundColor: Colors.greenDim,
  },
  optionEmoji: { fontSize: 24 },
  optionText: { flex: 1 },
  optionLabel: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.base,
    color: Colors.text1,
    marginBottom: 2,
  },
  optionLabelSelected: { color: Colors.green },
  optionSub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    lineHeight: 16,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    fontFamily: Typography.sansBold,
    fontSize: 12,
    color: '#000',
  },
  confirmBtn: {
    backgroundColor: Colors.green,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  confirmBtnDim: { opacity: 0.5 },
  confirmBtnText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: '#000',
  },
  notMine: { alignItems: 'center', paddingVertical: Spacing.sm },
  notMineText: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text3,
  },
});
