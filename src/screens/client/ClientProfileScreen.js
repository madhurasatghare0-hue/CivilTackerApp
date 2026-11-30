// src/screens/client/ClientProfileScreen.js
// STEP 14.3: Client Profile & Settings Screen (SRS 11 & 16.8)
// Warm ivory theme (#FAF7F0), white cards, sand inputs, navy buttons.

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  User,
  Building,
  Phone,
  Mail,
  Languages,
  LogOut,
  Shield,
  HelpCircle,
  ChevronRight,
} from 'lucide-react-native';

import { USERS, PROJECTS, getProject } from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';
import LanguageToggle from '../../components/LanguageToggle';

export default function ClientProfileScreen({ navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);

  const clientUser = sessionUser || USERS.find((u) => u.id === 'u6');
  const project = getProject(clientUser?.projectIds?.[0] || 'p2') || PROJECTS[1];

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          signOut();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />

      {/* Header */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottomWidth: 1,
          borderBottomColor: THEME.subtleBg,
          backgroundColor: THEME.background,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}>
          Client Profile
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* User Card */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 20,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            marginBottom: 16,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <View
            style={{
              height: 72,
              width: 72,
              borderRadius: 36,
              backgroundColor: THEME.amberLight,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <User size={36} color={THEME.amberDark} />
          </View>
          <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}>
            {clientUser.name}
          </Text>
          <Text style={{ fontSize: 13, fontWeight: '600', color: THEME.textMuted, marginTop: 2 }}>
            {clientUser.designation} · {clientUser.organization}
          </Text>
          <View
            style={{
              marginTop: 10,
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
              backgroundColor: THEME.greenLight,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.greenDark }}>
              Active Client
            </Text>
          </View>
        </View>

        {/* Contact Info Card */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: THEME.textMuted,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              marginBottom: 12,
            }}
          >
            Contact Details
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}>
            <Phone size={16} color={THEME.navy} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: THEME.textMuted }}>Phone</Text>
              <Text style={{ fontSize: 13, fontWeight: '600', color: THEME.textDark }}>
                {clientUser.phone}
              </Text>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 10,
              borderTopWidth: 1,
              borderTopColor: THEME.subtleBg,
            }}
          >
            <Mail size={16} color={THEME.navy} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: THEME.textMuted }}>Email</Text>
              <Text style={{ fontSize: 13, fontWeight: '600', color: THEME.textDark }}>
                {clientUser.email}
              </Text>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 10,
              borderTopWidth: 1,
              borderTopColor: THEME.subtleBg,
            }}
          >
            <Building size={16} color={THEME.navy} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: THEME.textMuted }}>Assigned Project</Text>
              <Text style={{ fontSize: 13, fontWeight: '600', color: THEME.textDark }}>
                {project.name} ({project.projectCode})
              </Text>
            </View>
          </View>
        </View>

        {/* Preferences & Settings */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 20,
            padding: 16,
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            marginBottom: 20,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: THEME.textMuted,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              marginBottom: 12,
            }}
          >
            Preferences
          </Text>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 8,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Languages size={18} color={THEME.navy} style={{ marginRight: 10 }} />
              <Text style={{ fontSize: 14, fontWeight: '600', color: THEME.textDark }}>
                Language / भाषा
              </Text>
            </View>
            <LanguageToggle />
          </View>
        </View>

        {/* Logout Button */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => ({
            backgroundColor: pressed ? '#FDE8E8' : THEME.card,
            borderRadius: 18,
            paddingVertical: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.5,
            borderColor: '#F8B4B4',
          })}
        >
          <LogOut size={18} color={THEME.red} style={{ marginRight: 8 }} />
          <Text style={{ fontSize: 15, fontWeight: '700', color: THEME.red }}>
            {t('logout')}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
