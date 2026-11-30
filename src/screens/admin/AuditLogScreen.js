// src/screens/admin/AuditLogScreen.js
// STEP 16: Audit Log & Activity Timeline Screen (SRS 13 & 16.10)
// Warm ivory (#FAF7F0), crisp white cards, sand inputs, navy & amber accents.
//
// Key Features:
// 1. Immutable Audit Ledger: Comprehensive historical log of all actions.
// 2. Multi-parameter Filters: Filter by Project, Action type (Create, Update, Approve, Download), Actor.
// 3. Search events by entity, user name, or keyword.
// 4. Detailed audit card showing exact timestamp, actor, action tag, entity, and evidence note.

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ScrollText,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  User,
  ShieldAlert,
  Download,
  Upload,
  Plus,
  RefreshCw,
  X,
  Building,
} from 'lucide-react-native';

import {
  AUDIT_LOG,
  TIMELINE,
  PROJECTS,
  fmtDate,
  fmtDateTime,
  getProject,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';

const ACTION_FILTERS = ['ALL', 'CREATE', 'UPDATE', 'APPROVE', 'DOWNLOAD'];

export default function AuditLogScreen({ navigation }) {
  const t = useT();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState('ALL');
  const [selectedProjectId, setSelectedProjectId] = useState('ALL');

  // Combined audit log entries
  const allLogs = useMemo(() => {
    // Map TIMELINE events into audit format as well
    const timelineEntries = TIMELINE.map((tl) => {
      const proj = getProject(tl.projectId);
      return {
        id: tl.id,
        at: tl.at,
        actor: tl.by,
        action: tl.module === 'Registration' ? 'create' : 'update',
        entity: `${proj?.projectCode || ''} · ${tl.module}`,
        detail: tl.text,
        projectId: tl.projectId,
      };
    });

    return [...AUDIT_LOG, ...timelineEntries].sort(
      (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()
    );
  }, []);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return allLogs.filter((log) => {
      if (selectedAction !== 'ALL' && log.action.toUpperCase() !== selectedAction) return false;
      if (selectedProjectId !== 'ALL' && log.projectId && log.projectId !== selectedProjectId) return false;

      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase();
        return (
          log.actor.toLowerCase().includes(q) ||
          log.entity.toLowerCase().includes(q) ||
          (log.detail || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allLogs, selectedAction, selectedProjectId, searchQuery]);

  const getActionBadge = (action) => {
    const act = action.toLowerCase();
    if (act.includes('create')) return { bg: THEME.blueLight, text: THEME.blue, label: 'Create' };
    if (act.includes('approve')) return { bg: THEME.greenLight, text: THEME.green, label: 'Approve' };
    if (act.includes('download')) return { bg: THEME.amberLight, text: THEME.amber, label: 'Download' };
    return { bg: THEME.inputBg, text: THEME.textDark, label: 'Update' };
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
              SECURITY & COMPLIANCE
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}>
              Audit Log & Timeline
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Search */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: THEME.inputBg,
            borderRadius: 14,
            paddingHorizontal: 12,
            borderWidth: 1,
            borderColor: THEME.inputBorder,
            marginBottom: 10,
            height: 42,
          }}
        >
          <Search size={16} color={THEME.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search audit trail by actor, entity, note..."
            placeholderTextColor={THEME.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
              flex: 1,
              fontSize: 13,
              color: THEME.textDark,
              paddingVertical: 0,
            }}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <X size={16} color={THEME.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Action Type Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
          {ACTION_FILTERS.map((af) => {
            const isSel = selectedAction === af;
            return (
              <Pressable
                key={af}
                onPress={() => setSelectedAction(af)}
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
                  {af === 'ALL' ? 'All Actions' : af}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Count summary */}
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.textMuted, textTransform: 'uppercase', marginBottom: 10, marginLeft: 2 }}>
          Ledger Entries ({filteredLogs.length})
        </Text>

        {/* Audit Log Cards */}
        <View style={{ gap: 10 }}>
          {filteredLogs.map((item, idx) => {
            const badge = getActionBadge(item.action);
            return (
              <View
                key={item.id || idx}
                style={{
                  backgroundColor: THEME.card,
                  borderRadius: 20,
                  padding: 14,
                  borderWidth: 1,
                  borderColor: THEME.cardBorder,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.03,
                  shadowRadius: 4,
                  elevation: 1,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <View
                    style={{
                      backgroundColor: badge.bg,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: 6,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '700', color: badge.text }}>
                      {badge.label}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 10.5, fontWeight: '500', color: THEME.textMuted }}>
                    {fmtDateTime(item.at)}
                  </Text>
                </View>

                <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.navy }}>
                  {item.entity}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '500', color: THEME.textDark, marginTop: 2 }}>
                  {item.detail}
                </Text>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: 8,
                    paddingTop: 8,
                    borderTopWidth: 1,
                    borderTopColor: THEME.subtleBg,
                  }}
                >
                  <User size={12} color={THEME.textMuted} style={{ marginRight: 4 }} />
                  <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                    Actor: {item.actor}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
