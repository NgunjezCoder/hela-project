import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Colors, Typography, FontSize, Spacing } from '../../constants/theme';

const TABS = [
  { name: 'Home',         icon: '⬡',  label: 'Home' },
  { name: 'Transactions', icon: '↕',  label: 'Txns' },
  { name: 'Budgets',      icon: '◎',  label: 'Budgets' },
  { name: 'Savings',      icon: '◈',  label: 'Savings' },
  { name: 'Profile',      icon: '⊙',  label: 'Profile' },
];

export default function TabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const tab = TABS[index];
        const isActive = state.index === index;

        return (
          <TouchableOpacity
            key={route.key}
            style={styles.tab}
            onPress={() => navigation.navigate(route.name)}
            activeOpacity={0.7}
          >
            <Text style={[styles.icon, isActive && styles.iconActive]}>
              {tab.icon}
            </Text>
            {isActive
              ? <View style={styles.dot} />
              : <Text style={styles.label}>{tab.label}</Text>
            }
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.bgCard,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: Spacing.base,
    paddingTop: Spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  icon: {
    fontSize: 18,
    color: Colors.text3,
  },
  iconActive: {
    color: Colors.green,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.green,
  },
  label: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
  },
});
