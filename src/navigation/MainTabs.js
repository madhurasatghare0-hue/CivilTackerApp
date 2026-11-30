import React, { useState } from 'react';
import { View, Text, Pressable, Modal, ScrollView, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Home,
  Briefcase,
  FileCheck2,
  FolderLock,
  MoreHorizontal,
  FileText,
  Clock,
  User,
  Users,
  ScrollText,
  Bell,
  Languages,
  LogOut,
  X,
  ChevronRight,
} from 'lucide-react-native';

import ArchitectDashboard from '../screens/dashboard/ArchitectDashboard';
import ClientDashboard from '../screens/dashboard/ClientDashboard';
import ClientUploadScreen from '../screens/client/ClientUploadScreen';
import ClientStatusScreen from '../screens/client/ClientStatusScreen';
import ClientProfileScreen from '../screens/client/ClientProfileScreen';
import ApplicationsScreen from '../screens/application/ApplicationsScreen';
import PermissionsScreen from '../screens/permissions/PermissionsScreen';
import PlaceholderScreen from '../components/PlaceholderScreen';
import LanguageToggle from '../components/LanguageToggle';
import { useSession } from '../store/sessionStore';
import { useT } from '../i18n/strings';
import { ROLES, NOTIFICATIONS } from '../data/sampleData';
import { THEME } from '../constants/theme';

const Tab = createBottomTabNavigator();

// More Menu Modal Component
function MoreModal({ visible, onClose, navigation }) {
  const t = useT();
  const signOut = useSession((s) => s.signOut);
  const user = useSession((s) => s.user);
  const unreadAlerts = NOTIFICATIONS.filter((n) => !n.read).length;

  const handleLogout = () => {
    onClose();
    signOut();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.45)', justifyContent: 'flex-end' }}
        onPress={onClose}
      >
        <Pressable
          style={{
            backgroundColor: THEME.card,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            paddingTop: 20,
            paddingBottom: 32,
            paddingHorizontal: 24,
            borderWidth: 1,
            borderColor: THEME.border,
          }}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: THEME.border,
            }}
          >
            <View>
              <Text style={{ fontSize: 18, fontWeight: '700', color: THEME.textDark }}>
                {t('more')}
              </Text>
              <Text style={{ fontSize: 12, color: THEME.textMuted, marginTop: 2 }}>
                {user?.name} · {user?.designation}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={{
                height: 32,
                width: 32,
                borderRadius: 16,
                backgroundColor: THEME.inputBg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} color={THEME.textMuted} />
            </Pressable>
          </View>

          {/* Menu Items */}
          <ScrollView style={{ marginTop: 8 }} bounces={false}>
            {/* Users & Roles (Lead only) */}
            {user?.role === 'LEAD_ARCHITECT' && (
              <Pressable
                onPress={() => {
                  onClose();
                  navigation.navigate('UsersRoles');
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 14,
                  borderBottomWidth: 1,
                  borderBottomColor: THEME.subtleBg,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View
                    style={{
                      height: 36,
                      width: 36,
                      borderRadius: 12,
                      backgroundColor: THEME.blueLight,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                    }}
                  >
                    <Users size={18} color={THEME.blue} />
                  </View>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: THEME.textDark }}>
                    {t('usersRoles')}
                  </Text>
                </View>
                <ChevronRight size={18} color={THEME.textMuted} />
              </Pressable>
            )}

            {/* Document Vault (M10) */}
            <Pressable
              onPress={() => {
                onClose();
                navigation.navigate('Vault');
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: THEME.subtleBg,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    height: 36,
                    width: 36,
                    borderRadius: 12,
                    backgroundColor: THEME.amberLight,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12,
                  }}
                >
                  <FolderLock size={18} color={THEME.amberDark} />
                </View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: THEME.textDark }}>
                  Document Vault (20 Folders)
                </Text>
              </View>
              <ChevronRight size={18} color={THEME.textMuted} />
            </Pressable>

            {/* Audit Log / Timeline */}
            <Pressable
              onPress={() => {
                onClose();
                navigation.navigate('AuditLog');
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: THEME.subtleBg,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    height: 36,
                    width: 36,
                    borderRadius: 12,
                    backgroundColor: THEME.blueLight,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12,
                  }}
                >
                  <ScrollText size={18} color={THEME.blue} />
                </View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: THEME.textDark }}>
                  {t('auditLog')}
                </Text>
              </View>
              <ChevronRight size={18} color={THEME.textMuted} />
            </Pressable>

            {/* Alerts */}
            <Pressable
              onPress={() => {
                onClose();
                navigation.navigate('Alerts');
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: THEME.subtleBg,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    height: 36,
                    width: 36,
                    borderRadius: 12,
                    backgroundColor: THEME.amberLight,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12,
                  }}
                >
                  <Bell size={18} color={THEME.amberDark} />
                </View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: THEME.textDark }}>
                  {t('alerts')}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {unreadAlerts > 0 && (
                  <View
                    style={{
                      marginRight: 8,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: 10,
                      backgroundColor: THEME.red,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '700', color: THEME.white }}>
                      {unreadAlerts}
                    </Text>
                  </View>
                )}
                <ChevronRight size={18} color={THEME.textMuted} />
              </View>
            </Pressable>

            {/* Language Switch */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: THEME.subtleBg,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    height: 36,
                    width: 36,
                    borderRadius: 12,
                    backgroundColor: THEME.inputBg,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12,
                  }}
                >
                  <Languages size={18} color={THEME.textDark} />
                </View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: THEME.textDark }}>
                  {t('language')}
                </Text>
              </View>
              <LanguageToggle />
            </View>

            {/* Logout */}
            <Pressable
              onPress={handleLogout}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 16,
                marginTop: 6,
              }}
            >
              <View
                style={{
                  height: 36,
                  width: 36,
                  borderRadius: 12,
                  backgroundColor: THEME.redLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12,
                }}
              >
                <LogOut size={18} color={THEME.red} />
              </View>
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.red }}>
                {t('logout')}
              </Text>
            </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// Long Floating Capsule Tab Bar
function CustomTabBar({ state, navigation, tabMeta, onMorePress }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingBottom: Math.max(insets.bottom, 12),
        alignItems: 'center',
      }}
    >
      {/* Floating Capsule Bar */}
      <View
        style={{
          width: '100%',
          flexDirection: 'row',
          backgroundColor: THEME.card,
          borderRadius: 36,
          height: 66,
          paddingHorizontal: 10,
          borderWidth: 1.5,
          borderColor: THEME.border,
          shadowColor: '#14213D',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 10,
          alignItems: 'center',
          justifyContent: 'space-around',
        }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = tabMeta[route.name];
          if (!meta) return null;
          const { label, Icon, badge, isAction } = meta;
          const color = focused ? THEME.navy : THEME.textMuted;

          const onPress = () => {
            if (isAction && onMorePress) {
              onMorePress();
              return;
            }
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 4,
              }}
            >
              {/* Active Pill Accent Background */}
              <View
                style={{
                  height: 34,
                  paddingHorizontal: focused ? 14 : 0,
                  borderRadius: 17,
                  backgroundColor: focused ? THEME.inputBg : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                }}
              >
                <Icon size={21} color={color} strokeWidth={focused ? 2.4 : 1.8} />
                {!!badge && (
                  <View
                    style={{
                      position: 'absolute',
                      top: -2,
                      right: -6,
                      height: 15,
                      minWidth: 15,
                      paddingHorizontal: 3,
                      borderRadius: 8,
                      backgroundColor: THEME.red,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 8.5, fontWeight: '700', color: THEME.white }}>
                      {badge}
                    </Text>
                  </View>
                )}
              </View>

              <Text
                style={{
                  marginTop: 2,
                  fontSize: 10,
                  fontWeight: focused ? '700' : '500',
                  color,
                }}
                numberOfLines={1}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function MainTabs({ route, navigation }) {
  const t = useT();
  const sessionRole = useSession((s) => s.role);
  const activeRole = route.params?.role || sessionRole || ROLES.LEAD_ARCHITECT;
  const isClient = activeRole === ROLES.CLIENT;
  const [moreVisible, setMoreVisible] = useState(false);

  // Tabs for Architect and Team: Home · Projects · Permissions · More
  const ARCHITECT_TABS = {
    Home: { label: t('tabHome'), Icon: Home },
    Projects: { label: t('tabProjects'), Icon: Briefcase },
    Permissions: { label: t('tabPermissions'), Icon: FileCheck2 },
    More: { label: t('tabMore'), Icon: MoreHorizontal, isAction: true },
  };

  // Tabs for Client: Home · My Documents · Status · Profile
  const CLIENT_TABS = {
    ClientHome: { label: t('tabHome'), Icon: Home },
    ClientDocs: { label: t('tabMyDocuments'), Icon: FileText },
    ClientStatus: { label: t('tabStatus'), Icon: Clock },
    ClientProfile: { label: t('profile'), Icon: User },
  };

  if (isClient) {
    return (
      <Tab.Navigator
        screenOptions={{ headerShown: false }}
        tabBar={(props) => (
          <CustomTabBar
            {...props}
            tabMeta={CLIENT_TABS}
          />
        )}
      >
        <Tab.Screen
          name="ClientHome"
          component={ClientDashboard}
          initialParams={{ title: t('clientDashboard') }}
        />
        <Tab.Screen
          name="ClientDocs"
          component={ClientUploadScreen}
          initialParams={{ title: t('clientDocs') }}
        />
        <Tab.Screen
          name="ClientStatus"
          component={ClientStatusScreen}
          initialParams={{ title: t('clientStatus') }}
        />
        <Tab.Screen
          name="ClientProfile"
          component={ClientProfileScreen}
          initialParams={{ title: t('profile') }}
        />
      </Tab.Navigator>
    );
  }

  return (
    <>
      <Tab.Navigator
        screenOptions={{ headerShown: false }}
        tabBar={(props) => (
          <CustomTabBar
            {...props}
            tabMeta={ARCHITECT_TABS}
            onMorePress={() => setMoreVisible(true)}
          />
        )}
      >
        <Tab.Screen name="Home" component={ArchitectDashboard} initialParams={{ role: activeRole }} />
        <Tab.Screen name="Projects" component={ApplicationsScreen} initialParams={{ role: activeRole }} />
        <Tab.Screen
          name="Permissions"
          component={PermissionsScreen}
          initialParams={{ role: activeRole }}
        />
        <Tab.Screen
          name="More"
          component={PlaceholderScreen}
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
              setMoreVisible(true);
            },
          }}
        />
      </Tab.Navigator>

      <MoreModal
        visible={moreVisible}
        onClose={() => setMoreVisible(false)}
        navigation={navigation}
      />
    </>
  );
}
