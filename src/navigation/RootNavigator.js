import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/auth/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import MainTabs from './MainTabs';
import ProjectDashboardScreen from '../screens/project/ProjectDashboardScreen';
import LandDocumentsScreen from '../screens/lod/LandDocumentsScreen';
import PermissionsScreen from '../screens/permissions/PermissionsScreen';
import ApplicationScreen from '../screens/permissions/ApplicationScreen';
import UsersScreen from '../screens/admin/UsersScreen';
import AuditLogScreen from '../screens/admin/AuditLogScreen';
import AlertsScreen from '../screens/admin/AlertsScreen';
import VaultScreen from '../screens/vault/VaultScreen';
import CreateApplicationScreen from '../screens/application/create/CreateApplicationScreen';
import PlaceholderScreen from '../components/PlaceholderScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Otp" component={OtpScreen} />
        <Stack.Screen name="Main" component={MainTabs} />

        <Stack.Screen
          name="ApplicationDetails"
          component={ProjectDashboardScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="ProjectDashboard"
          component={ProjectDashboardScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="LandDocuments"
          component={LandDocumentsScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Permissions"
          component={PermissionsScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Application"
          component={ApplicationScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Vault"
          component={VaultScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="CreateApplication"
          component={CreateApplicationScreen}
          options={{ animation: 'slide_from_bottom' }}
        />

        {/* More Sub-Screens */}
        <Stack.Screen
          name="UsersRoles"
          component={UsersScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="AuditLog"
          component={AuditLogScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Alerts"
          component={AlertsScreen}
          options={{ animation: 'slide_from_right' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
