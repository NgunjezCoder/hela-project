import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

interface Props {
  text: string;
}

export default function InsightFlagCard({ text }: Props) {
  // Bold any numbers/percentages in the text for emphasis
  const parts = text.split(/(\d+%|\bKES\s[\d,]+\b)/g);

  return (
    <View style={styles.card}>
      <Text style={styles.text}>
        {parts.map((part, i) =>
          /(\d+%|\bKES\s[\d,]+\b)/.test(part)
            ? <Text key={i} style={styles.highlight}>{part}</Text>
            : <Text key={i}>{part}</Text>
        )}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0D1F30',
    borderWidth: 1,
    borderColor: '#1A3550',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    marginBottom: Spacing.sm,
  },
  text: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
    lineHeight: 20,
  },
  highlight: {
    fontFamily: Typography.sansBold,
    color: Colors.amber,
  },
});
