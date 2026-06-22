import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

interface Props {
  count: number;
  onPress: () => void;
}

export default function ReviewBanner({ count, onPress }: Props) {
  if (count === 0) return null;

  return (
    <TouchableOpacity style={styles.banner} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.dot} />
      <Text style={styles.text}>
        {count} transaction{count > 1 ? 's' : ''} need{count === 1 ? 's' : ''} your input
      </Text>
      <Text style={styles.arrow}>→</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2D2200',
    borderWidth: 1,
    borderColor: '#5A4400',
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    gap: Spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.amber,
  },
  text: {
    flex: 1,
    fontFamily: Typography.sansMedium,
    fontSize: FontSize.sm,
    color: Colors.amber,
  },
  arrow: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.amber,
  },
});
