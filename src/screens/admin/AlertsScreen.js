// src/screens/admin/AlertsScreen.js
// STEP 17: Alerts & Notifications Screen (SRS 14 & 16.11)
// Warm ivory (#FAF7F0), crisp white cards, sand inputs, navy & amber accents.
//
// Key Features:
// 1. In-App Notifications Center: Categorized alerts (Queries, Expiries, Document Requests, Desk Moves).
// 2. Unread indicators with "Mark All as Read" action.
// 3. Direct deep-link navigation buttons on each alert (e.g. Open Application, Send Reminder).
// 4. Filter chips: All · Unread · Queries · Expiries · Desk.

import React, { useState, useMemo } from 'react';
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
  ArrowLeft,
  Bell,
  CheckCheck,
  AlertTriangle,
  Clock,
  FileText,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
} from 'lucide-react-native';

import {
  NOTIFICATIONS,
  fmtDate,
  fmtDateTime,
  getProject,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';

const ALERT_FILTERS = ['ALL', 'UNREAD', 'QUERY', 'EXPIRY', 'DESK'];

export default function AlertsScreen({ navigation }) {
  const t = useT();

  const [alerts, setAlerts] = useState(NOTIFICATIONS);
  const [activeFilter, setActiveFilter] = useState('ALL');

  // Mark single as read
  const handleMarkAsRead = (id) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: true } : a))
    );
  };

  // Mark all read
  const handleMarkAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
    Alert.alert('Done', 'All notifications marked as read.');
  };

  // Filtered alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (activeFilter === 'UNREAD') return !a.read;
      if (activeFilter === 'QUERY') return a.type === 'query';
      if (activeFilter === 'EXPIRY') return a.type === 'expiry';
      if (activeFilter === 'DESK') return a.type === 'desk';
      return true;
    });
  }, [alerts, activeFilter]);

  const unreadCount = alerts.filter((a) => !a.read).length;

  const getAlertIcon = (type) => {
    if (type === 'query') return { Icon: AlertTriangle, color: THEME.red, bg: THEME.redLight };
    if (type === 'expiry') return { Icon: Clock, color: THEME.amber, bg: THEME.amberLight };
    if (type === 'desk') return { Icon: ChevronRight, color: THEME.blue, bg: THEME.blueLight };
    return { Icon: FileText, color: THEME.navy, bg: THEME.inputBg };
  };

  // Navigate from notification
  const handleAlertAction = (alertItem) => {
    handleMarkAsRead(alertItem.id);
    if (alertItem.target?.screen === 'Application') {
      navigation.navigate('Application', { appId: alertItem.target.id });
    } else if (alertItem.target?.screen === 'LandDocuments') {
      navigation.navigate('LandDocuments', { projectId: alertItem.projectId });
    } else {
      navigation.navigate('Permissions');
    }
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
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={10}
            style={({ pressed }) => ({
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.cardBorder,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <ArrowLeft size={20} color={THEME.navy} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.amber, textTransform: 'uppercase' }}>
              UPDATES & DEADLINES
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}>
              Alerts ({unreadCount} Unread)
            </Text>
          </View>
        </View>

        {unreadCount > 0 && (
          <Pressable
            onPress={handleMarkAllRead}
            style={{ flexDirection: 'row', alignItems: 'center' }}
          >
            <CheckCheck size={16} color={THEME.blue} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.blue }}>
              Mark all read
            </Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
          {ALERT_FILTERS.map((f) => {
            const isSel = activeFilter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setActiveFilter(f)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 18,
                  backgroundColor: isSel ? THEME.navy : THEME.card,
                  borderWidth: 1,
                  borderColor: isSel ? THEME.navy : THEME.cardBorder,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: isSel ? '700' : '600',
                    color: isSel ? THEME.white : THEME.textDark,
                  }}
                >
                  {f === 'ALL' ? 'All Alerts' : f}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Alerts List */}
        <View style={{ gap: 10 }}>
          {filteredAlerts.length === 0 ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <Bell size={36} color={THEME.textMuted} style={{ marginBottom: 8 }} />
              <Text style={{ fontSize: 14, fontWeight: '600', color: THEME.textMuted }}>
                No notifications in this filter.
              </Text>
            </View>
          ) : (
            filteredAlerts.map((item) => {
              const meta = getAlertIcon(item.type);
              const IconComp = meta.Icon;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => handleAlertAction(item)}
                  style={({ pressed }) => ({
                    backgroundColor: THEME.card,
                    borderRadius: 20,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: !item.read ? '#FED7AA' : THEME.cardBorder,
                    opacity: pressed ? 0.8 : 1,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.03,
                    shadowRadius: 4,
                    elevation: 1,
                  })}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}>
                    <View
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        backgroundColor: meta.bg,
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 10,
                      }}
                    >
                      <IconComp size={16} color={meta.color} />
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={{ fontSize: 11, fontWeight: '700', color: meta.color, textTransform: 'uppercase' }}>
                          {item.type}
                        </Text>
                        <Text style={{ fontSize: 10.5, color: THEME.textMuted }}>
                          {fmtDateTime(item.at)}
                        </Text>
                      </View>

                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: !item.read ? '700' : '500',
                          color: THEME.textDark,
                          marginTop: 2,
                          lineHeight: 18,
                        }}
                      >
                        {item.text}
                      </Text>
                    </View>
                  </View>

                  {/* Action Link Footer */}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 8,
                      paddingTop: 8,
                      borderTopWidth: 1,
                      borderTopColor: THEME.subtleBg,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.navy }}>
                        {item.action || 'Take Action'}
                      </Text>
                      <ChevronRight size={14} color={THEME.navy} style={{ marginLeft: 2 }} />
                    </View>

                    {!item.read && (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: THEME.amber,
                        }}
                      />
                    )}
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
