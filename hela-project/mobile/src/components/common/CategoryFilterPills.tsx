import React from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

interface Props {
  options: { key: string; label: string }[];
  active: string;
  onChange: (key: string) => void;
}

export default function CategoryFilterPills({ options, active, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {options.map(opt => {
        const isActive = opt.key === active;
        return (
          <TouchableOpacity
            key={opt.key}
            style={[styles.pill, isActive ? styles.pillActive : styles.pillInactive]}
            onPress={() => onChange(opt.key)}
            activeOpacity={0.8}
          >
            <Text style={[styles.text, isActive ? styles.textActive : styles.textInactive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 6,
    paddingBottom: Spacing.sm,
  },
  pill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  pillActive: {
    backgroundColor: Colors.green,
  },
  pillInactive: {
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  text: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.xs,
  },
  textActive: { color: '#000' },
  textInactive: { color: Colors.text2 },
});
