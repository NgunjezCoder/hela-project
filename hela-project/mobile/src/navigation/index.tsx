import React from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../store/authStore';

// Auth screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import PhoneLoginScreen from '../screens/auth/PhoneLoginScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import SmsPermissionScreen from '../screens/auth/SmsPermissionScreen';
import SyncingScreen from '../screens/auth/SyncingScreen';

// Main screens
import HomeScreen from '../screens/main/HomeScreen';
import TransactionsScreen from '../screens/main/TransactionsScreen';
import BudgetsScreen from '../screens/main/BudgetsScreen';
import SavingsScreen from '../screens/main/SavingsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';

// Tab bar
import TabBar from '../components/common/TabBar';

export type AuthStackParams = {
  Welcome: undefined;
  PhoneLogin: undefined;
  Otp: { phoneNumber: string };
  SmsPermission: undefined;
  Syncing: undefined;
};

export type MainTabParams = {
  Home: undefined;
  Transactions: undefined;
  Budgets: undefined;
  Savings: undefined;
  Profile: undefined;
};

export type RootStackParams = {
  Auth: undefined;
  Main: undefined;
  // Modals
  TransactionDetail: { transactionId: string };
  Recategorize: { transactionId: string; counterparty: string };
  CreateBudget: { category?: string };
  CreateSavingsGoal: undefined;
  OwnAccountPrompt: { transactionId: string; bankName: string; paybillNumber: string };
  MonthlyReport: { month?: string };
  Premium: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParams>();
const MainTab = createBottomTabNavigator<MainTabParams>();
const RootStack = createNativeStackNavigator<RootStackParams>();

export const navigationRef = createNavigationContainerRef<RootStackParams>();

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
    <AuthStack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
    <AuthStack.Screen name="Otp" component={OtpScreen} />
    <AuthStack.Screen name="SmsPermission" component={SmsPermissionScreen} />
    <AuthStack.Screen name="Syncing" component={SyncingScreen} />
  </AuthStack.Navigator>
);

const MainNavigator = () => (
  <MainTab.Navigator
    screenOptions={{ headerShown: false }}
    tabBar={props => <TabBar {...props} />}
  >
    <MainTab.Screen name="Home" component={HomeScreen} />
    <MainTab.Screen name="Transactions" component={TransactionsScreen} />
    <MainTab.Screen name="Budgets" component={BudgetsScreen} />
    <MainTab.Screen name="Savings" component={SavingsScreen} />
    <MainTab.Screen name="Profile" component={ProfileScreen} />
  </MainTab.Navigator>
);

const RootNavigator = () => {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <RootStack.Screen name="Main" component={MainNavigator} />
          <RootStack.Screen
            name="TransactionDetail"
            component={require('../screens/modals/TransactionDetailModal').default}
            options={{ presentation: 'modal' }}
          />
          <RootStack.Screen
            name="Recategorize"
            component={require('../screens/modals/RecategorizeModal').default}
            options={{ presentation: 'modal' }}
          />
          <RootStack.Screen
            name="CreateBudget"
            component={require('../screens/modals/CreateBudgetModal').default}
            options={{ presentation: 'modal' }}
          />
          <RootStack.Screen
            name="CreateSavingsGoal"
            component={require('../screens/modals/CreateSavingsGoalModal').default}
            options={{ presentation: 'modal' }}
          />
          <RootStack.Screen
            name="OwnAccountPrompt"
            component={require('../screens/modals/OwnAccountPromptModal').default}
            options={{ presentation: 'modal' }}
          />
          <RootStack.Screen
            name="MonthlyReport"
            component={require('../screens/modals/MonthlyReportModal').default}
            options={{ presentation: 'modal' }}
          />
          <RootStack.Screen
            name="Premium"
            component={require('../screens/modals/PremiumModal').default}
            options={{ presentation: 'modal' }}
          />
        </>
      ) : (
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
};

export default function Navigation() {
  return (
    <NavigationContainer ref={navigationRef}>
      <RootNavigator />
    </NavigationContainer>
  );
}
