import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { savingsApi } from '../../services/api';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

const EMOJI_OPTIONS = ['💰','📱','✈️','🏠','🚗','💻','🎓','👶','💍','🎯','🏋️','🌍'];

export default function CreateSavingsGoalModal() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [emoji, setEmoji] = useState('💰');
  const [deadline, setDeadline] = useState('');

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      savingsApi.create({
        title,
        targetAmount: parseFloat(amount),
        emoji,
        deadline: deadline || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings'] });
      navigation.goBack();
    },
  });

  const canSave = title.trim() && amount && parseFloat(amount) > 0 && !isPending;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>New Goal</Text>
        <TouchableOpacity onPress={() => canSave && mutate()} disabled={!canSave}>
          {isPending
            ? <ActivityIndicator color={Colors.green} size="small" />
            : <Text style={[styles.save, !canSave && styles.saveDim]}>Create</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Emoji picker */}
        <Text style={styles.fieldLabel}>Icon</Text>
        <View style={styles.emojiRow}>
          {EMOJI_OPTIONS.map(e => (
            <TouchableOpacity
              key={e}
              style={[styles.emojiBtn, emoji === e && styles.emojiBtnSelected]}
              onPress={() => setEmoji(e)}
            >
              <Text style={styles.emoji}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Title */}
        <Text style={styles.fieldLabel}>Goal name</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. New Phone, Holiday Trip"
          placeholderTextColor={Colors.text3}
          value={title}
          onChangeText={setTitle}
          autoFocus
        />

        {/* Target amount */}
        <Text style={styles.fieldLabel}>Target amount (KES)</Text>
        <View style={styles.amountRow}>
          <Text style={styles.amountPrefix}>KES</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor={Colors.text3}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        {/* Deadline (optional) */}
        <Text style={styles.fieldLabel}>Target date (optional)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={Colors.text3}
          value={deadline}
          onChangeText={setDeadline}
          keyboardType="numbers-and-punctuation"
        />
      </ScrollView>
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
  save: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.green,
  },
  saveDim: { opacity: 0.4 },
  content: { padding: Spacing.base },
  fieldLabel: {
    fontFamily: Typography.monoRegular,
    fontSize: 10,
    color: Colors.text3,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: Spacing.sm,
    marginTop: Spacing.base,
  },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiBtnSelected: {
    borderColor: Colors.green,
    backgroundColor: Colors.greenDim,
  },
  emoji: { fontSize: 22 },
  textInput: {
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.base,
    color: Colors.text1,
    marginBottom: Spacing.sm,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  amountPrefix: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
  amountInput: {
    flex: 1,
    fontFamily: Typography.monoBold,
    fontSize: FontSize.xl,
    color: Colors.text1,
  },
});
