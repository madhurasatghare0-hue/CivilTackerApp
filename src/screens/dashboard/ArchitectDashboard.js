import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  HelpCircle,
  Send,
  FileCheck2,
  Clock,
  ChevronRight,
  ShieldAlert,
  Building,
  Calendar,
  Layers,
  ArrowRight,
  Plus,
  ArrowUpRight,
  Upload,
  CheckCircle2,
  FileText,
  Activity,
} from 'lucide-react-native';

import LanguageToggle from '../../components/LanguageToggle';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';
import {
  PROJECTS,
  APPLICATIONS,
  LAND_DOCUMENTS,
  NOTIFICATIONS,
  TIMELINE,
  DESK_CHAIN,
  DESK_NAMES,
  PROJECT_STAGES,
  ROLES,
  daysAtDesk,
  daysUntil,
  isUnverified,
  fmtDate,
  fmtDateTime,
  getProject,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';

export default function ArchitectDashboard({ navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);
  const sessionRole = useSession((s) => s.role);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const user = sessionUser ?? {
    name: 'Ar. Pritesh Jain',
    designation: 'Lead Architect',
    role: ROLES.LEAD_ARCHITECT,
  };

  const isLead = (sessionRole || user.role) === ROLES.LEAD_ARCHITECT;
  const unreadAlerts = NOTIFICATIONS.filter((n) => !n.read).length;

  // 1. TOP ACTION TILES
  const openQueries = [];
  APPLICATIONS.forEach((app) => {
    (app.queries || []).forEach((q) => {
      if (q.outcome === 'Open') {
        openQueries.push({ ...q, app, project: getProject(app.projectId) });
      }
    });
  });
  openQueries.sort((a, b) => (daysUntil(a.dueOn) ?? 999) - (daysUntil(b.dueOn) ?? 999));
  const queriesDueCount = openQueries.length;
  const nearestQueryDays = queriesDueCount > 0 ? daysUntil(openQueries[0].dueOn) : null;

  const readyToFileApps = APPLICATIONS.filter((a) => a.status === 'Ready for Submission');
  const readyToFileCount = readyToFileApps.length;

  const docsToVerify = LAND_DOCUMENTS.filter((d) =>
    ['Received', 'Under Verification'].includes(d.status)
  );
  const docsToVerifyCount = docsToVerify.length;

  const expiringApps = APPLICATIONS.filter((a) => {
    if (!a.validTo) return false;
    const days = daysUntil(a.validTo);
    return days != null && days >= 0 && days <= 30;
  });
  const expiringCount = expiringApps.length;

  // 2. UNVERIFIED NOTICE
  const unverifiedApps = APPLICATIONS.filter((a) => isUnverified(a));

  // 3. AWAITING CONFIRMATION
  const awaitingConfirmation = APPLICATIONS.filter((app) => {
    const hasApprovedStatus = app.status === 'Approved';
    const lastHistory = app.statusHistory?.[app.statusHistory.length - 1];
    return hasApprovedStatus && lastHistory?.to === 'Approved' && !lastHistory?.confirmedBy;
  });

  // 4. SCRUTINY DESK
  const deskCounts = {};
  DESK_CHAIN.forEach((desk) => {
    deskCounts[desk] = { count: 0, maxDays: 0, apps: [] };
  });
  APPLICATIONS.forEach((app) => {
    if (app.status === 'Under Government Scrutiny') {
      const openDesk = (app.desks || []).find((d) => !d.out);
      if (openDesk && deskCounts[openDesk.desk]) {
        deskCounts[openDesk.desk].count += 1;
        const days = daysAtDesk(app) || 0;
        if (days > deskCounts[openDesk.desk].maxDays) {
          deskCounts[openDesk.desk].maxDays = days;
        }
        deskCounts[openDesk.desk].apps.push(app);
      }
    }
  });

  // 5. PROJECTS BY STAGE
  const stageCounts = {};
  PROJECT_STAGES.forEach((stage) => {
    stageCounts[stage] = PROJECTS.filter((p) => p.stage === stage).length;
  });

  // 6. DEADLINES
  const upcomingDeadlines = [];
  openQueries.forEach((q) => {
    const du = daysUntil(q.dueOn);
    upcomingDeadlines.push({
      id: `q-${q.id}`,
      type: 'query',
      title: q.text,
      subtitle: `${q.project?.name ?? ''} (${q.app?.permission ?? ''})`,
      date: q.dueOn,
      days: du,
      isOverdue: du != null && du < 0,
      isToday: du === 0,
    });
  });
  expiringApps.forEach((app) => {
    const du = daysUntil(app.validTo);
    const p = getProject(app.projectId);
    upcomingDeadlines.push({
      id: `exp-${app.id}`,
      type: 'expiry',
      title: `${app.permission} Renewal Due`,
      subtitle: `${p?.name ?? ''} · Order: ${app.orderNo}`,
      date: app.validTo,
      days: du,
      isOverdue: du != null && du < 0,
      isToday: du === 0,
    });
  });
  upcomingDeadlines.sort((a, b) => (a.days ?? 999) - (b.days ?? 999));

  // 7. RECENT TIMELINE
  const recentTimeline = TIMELINE.slice(0, 5);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.bg} />

      {/* HEADER */}
      <View
        style={{
          backgroundColor: THEME.card,
          borderBottomWidth: 1,
          borderBottomColor: THEME.border,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 14,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: THEME.blue,
                  textTransform: 'uppercase',
                  letterSpacing: 0.8,
                }}
              >
                {user.designation || t(`role_${user.role}`)}
              </Text>
              <Text style={{ fontSize: 11, color: THEME.textMuted }}>•</Text>
              <Text style={{ fontSize: 11, color: THEME.textMuted }}>
                {fmtDate('2026-11-27')}
              </Text>
            </View>

            <Text
              style={{
                fontSize: 21,
                fontWeight: '700',
                color: THEME.textDark,
                marginTop: 2,
              }}
              numberOfLines={1}
            >
              {user.name}
            </Text>
          </View>

          {/* Right Controls: Language Switch + Alerts Bell */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <LanguageToggle />

            <Pressable
              onPress={() => navigation.navigate('Alerts')}
              hitSlop={8}
              style={{
                height: 38,
                width: 38,
                borderRadius: 19,
                backgroundColor: THEME.inputBg,
                borderWidth: 1,
                borderColor: THEME.borderInput,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Bell size={18} color={THEME.textDark} />
              {unreadAlerts > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: -1,
                    right: -1,
                    height: 16,
                    minWidth: 16,
                    paddingHorizontal: 4,
                    borderRadius: 8,
                    backgroundColor: THEME.red,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 9, fontWeight: '700', color: THEME.white }}>
                    {unreadAlerts}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.blue} />}
      >
        {/* NEW PROJECT & QUICK ACTIONS AT THE VERY TOP */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
          {/* Action 1: New Project Button */}
          <Pressable
            onPress={() => navigation.navigate('CreateApplication')}
            style={({ pressed }) => ({
              flex: 1.3,
              backgroundColor: THEME.navy,
              borderRadius: 20,
              paddingVertical: 14,
              paddingHorizontal: 14,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 8,
              elevation: 4,
              shadowColor: THEME.navy,
              shadowOpacity: 0.25,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 3 },
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <Plus size={18} color={THEME.white} strokeWidth={2.5} />
            <Text style={{ fontSize: 13.5, fontWeight: '700', color: THEME.white }}>
              New Project
            </Text>
          </Pressable>

          {/* Action 2: Record Desk Move / Permissions */}
          <Pressable
            onPress={() => navigation.navigate('Permissions')}
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: THEME.card,
              borderWidth: 1.5,
              borderColor: THEME.border,
              borderRadius: 20,
              paddingVertical: 14,
              paddingHorizontal: 12,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 6,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <ArrowUpRight size={16} color={THEME.textDark} strokeWidth={2} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
              Desk Move
            </Text>
          </Pressable>
        </View>

        {/* UNVERIFIED WARNING BANNER */}
        {unverifiedApps.length > 0 && (
          <Pressable
            onPress={() => navigation.navigate('Permissions', { filter: 'unverified' })}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: THEME.amberLight,
              borderWidth: 1.5,
              borderColor: THEME.amber,
              borderRadius: 18,
              padding: 13,
              marginBottom: 14,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 }}>
              <View
                style={{
                  height: 32,
                  width: 32,
                  borderRadius: 16,
                  backgroundColor: THEME.amber,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 10,
                }}
              >
                <ShieldAlert size={18} color={THEME.textDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.amberDark }}>
                  ⚠ {unverifiedApps.length} applications not checked on the portal for 7+ days
                </Text>
                <Text style={{ fontSize: 11, color: '#B45309', marginTop: 2 }}>
                  {unverifiedApps.map((a) => a.govRefNo || a.permission).join(', ')}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={THEME.amberDark} />
          </Pressable>
        )}

        {/* AWAITING CONFIRMATION (LEAD ONLY) */}
        {isLead && awaitingConfirmation.length > 0 && (
          <View
            style={{
              backgroundColor: THEME.card,
              borderWidth: 1.5,
              borderColor: THEME.blue,
              borderRadius: 20,
              padding: 14,
              marginBottom: 14,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={17} color={THEME.blue} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                  Awaiting your confirmation ({awaitingConfirmation.length})
                </Text>
              </View>
              <Text style={{ fontSize: 11, color: THEME.blue, fontWeight: '600' }}>
                Lead Sign-off
              </Text>
            </View>

            {awaitingConfirmation.map((app) => (
              <Pressable
                key={app.id}
                onPress={() => navigation.navigate('ApplicationDetails', { id: app.id, app })}
                style={{
                  backgroundColor: THEME.inputBg,
                  borderRadius: 14,
                  padding: 11,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                    {app.permission}
                  </Text>
                  <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 1 }}>
                    Project {app.projectId?.toUpperCase()} • Order {app.orderNo || 'Attached'}
                  </Text>
                </View>

                <View
                  style={{
                    backgroundColor: THEME.navy,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 10,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.white }}>
                    Review
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* FOUR ACTION TILES (2x2 Grid) */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 14 }}>
          {/* Queries Due */}
          <Pressable
            onPress={() => navigation.navigate('Permissions', { filter: 'query' })}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
              marginBottom: 11,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View
                style={{
                  height: 36,
                  width: 36,
                  borderRadius: 12,
                  backgroundColor: THEME.redLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <HelpCircle size={19} color={THEME.red} />
              </View>
              <Text style={{ fontSize: 24, fontWeight: '700', color: THEME.red }}>
                {queriesDueCount}
              </Text>
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 10 }}>
              Queries Due
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {queriesDueCount > 0
                ? nearestQueryDays != null
                  ? nearestQueryDays === 0
                    ? 'Due today'
                    : `Nearest in ${nearestQueryDays}d`
                  : 'Needs response'
                : 'All cleared ✓'}
            </Text>
          </Pressable>

          {/* Ready to File */}
          <Pressable
            onPress={() => navigation.navigate('Permissions', { filter: 'ready' })}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
              marginBottom: 11,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View
                style={{
                  height: 36,
                  width: 36,
                  borderRadius: 12,
                  backgroundColor: '#E3EDF9',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Send size={18} color={THEME.blue} />
              </View>
              <Text style={{ fontSize: 24, fontWeight: '700', color: THEME.blue }}>
                {readyToFileCount}
              </Text>
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 10 }}>
              Ready to File
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {readyToFileCount > 0 ? 'Ready for portal' : 'None pending'}
            </Text>
          </Pressable>

          {/* Verify Docs */}
          <Pressable
            onPress={() => navigation.navigate('Projects')}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View
                style={{
                  height: 36,
                  width: 36,
                  borderRadius: 12,
                  backgroundColor: THEME.greenLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FileCheck2 size={19} color={THEME.green} />
              </View>
              <Text style={{ fontSize: 24, fontWeight: '700', color: THEME.green }}>
                {docsToVerifyCount}
              </Text>
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 10 }}>
              Verify Docs
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {docsToVerifyCount > 0 ? 'Received / verifying' : 'All verified ✓'}
            </Text>
          </Pressable>

          {/* Expiring in 30d */}
          <Pressable
            onPress={() => navigation.navigate('Permissions', { filter: 'expiring' })}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View
                style={{
                  height: 36,
                  width: 36,
                  borderRadius: 12,
                  backgroundColor: THEME.amberLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Clock size={18} color={THEME.amberDark} />
              </View>
              <Text style={{ fontSize: 24, fontWeight: '700', color: THEME.amberDark }}>
                {expiringCount}
              </Text>
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 10 }}>
              Expiring in 30d
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {expiringCount > 0 ? 'Permits renewal due' : 'None in 30 days'}
            </Text>
          </Pressable>
        </View>

        {/* SCRUTINY DESK BAR */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 20,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Building size={17} color={THEME.blue} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark }}>
                Scrutiny Desk Tracker
              </Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Permissions')} hitSlop={6}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.blue }}>
                View all
              </Text>
            </Pressable>
          </View>

          {/* Desks Horizontal Scrollable Row for generous spacing */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 4, paddingHorizontal: 2, gap: 10 }}
          >
            {DESK_CHAIN.map((desk, idx) => {
              const info = deskCounts[desk] || { count: 0, maxDays: 0 };
              const hasFiles = info.count > 0;
              const isOverdue = info.maxDays > 10;
              const fullName = DESK_NAMES[desk] || desk;
              const isOutputStage = desk === 'online issue' || desk === 'CC';

              return (
                <View key={desk} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Pressable
                    onPress={() => navigation.navigate('Permissions', { desk })}
                    style={{
                      width: 78,
                      alignItems: 'center',
                      backgroundColor: isOverdue ? THEME.redLight : hasFiles ? '#E3EDF9' : isOutputStage ? THEME.greenLight : THEME.inputBg,
                      borderRadius: 16,
                      paddingVertical: 10,
                      paddingHorizontal: 6,
                      borderWidth: 1.5,
                      borderStyle: isOutputStage ? 'dashed' : 'solid',
                      borderColor: isOverdue ? THEME.red : hasFiles ? THEME.blue : isOutputStage ? THEME.green : THEME.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: '800',
                        color: isOverdue ? THEME.red : hasFiles ? THEME.blue : isOutputStage ? THEME.green : THEME.textDark,
                      }}
                    >
                      {info.count}
                    </Text>

                    {hasFiles && info.maxDays > 0 ? (
                      <View
                        style={{
                          backgroundColor: isOverdue ? THEME.red : THEME.amberLight,
                          paddingHorizontal: 6,
                          paddingVertical: 1,
                          borderRadius: 6,
                          marginTop: 3,
                          marginBottom: 4,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 9.5,
                            fontWeight: '700',
                            color: isOverdue ? THEME.white : THEME.amberDark,
                          }}
                        >
                          {info.maxDays}d
                        </Text>
                      </View>
                    ) : (
                      <Text style={{ fontSize: 9, color: THEME.textMuted, marginVertical: 3 }}>
                        0 files
                      </Text>
                    )}

                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '800',
                        color: THEME.navy,
                        textAlign: 'center',
                      }}
                      numberOfLines={1}
                    >
                      {desk}
                    </Text>

                    <Text
                      style={{
                        fontSize: 9.5,
                        color: THEME.textMuted,
                        textAlign: 'center',
                        marginTop: 1,
                      }}
                      numberOfLines={1}
                    >
                      {fullName.split(' ')[0]}
                    </Text>
                  </Pressable>

                  {/* Direction Arrow Between Desks */}
                  {idx < DESK_CHAIN.length - 1 && (
                    <Text style={{ fontSize: 13, color: THEME.borderDashed, marginHorizontal: 3, fontWeight: '700' }}>
                      →
                    </Text>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>

        {/* PROJECTS BY STAGE */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 20,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Layers size={17} color={THEME.blue} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark }}>
                Projects by Stage
              </Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Projects')} hitSlop={6}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.blue }}>
                {PROJECTS.length} Total
              </Text>
            </Pressable>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {PROJECT_STAGES.slice(0, 4).map((stage) => {
              const count = stageCounts[stage] || 0;

              return (
                <Pressable
                  key={stage}
                  onPress={() => navigation.navigate('Projects', { stage })}
                  style={{
                    width: '48.5%',
                    backgroundColor: THEME.inputBg,
                    borderWidth: 1,
                    borderColor: THEME.borderInput,
                    borderRadius: 14,
                    padding: 11,
                    marginBottom: 8,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 6 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }} numberOfLines={1}>
                      {stage}
                    </Text>
                    <Text style={{ fontSize: 10, color: THEME.textMuted, marginTop: 1 }}>
                      Stage
                    </Text>
                  </View>

                  <View
                    style={{
                      height: 26,
                      width: 26,
                      borderRadius: 13,
                      backgroundColor: THEME.navy,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.white }}>
                      {count}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* DEADLINES IN NEXT 30 DAYS */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 20,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Calendar size={17} color={THEME.blue} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark }}>
                Deadlines in next 30 days
              </Text>
            </View>
            <View
              style={{
                backgroundColor: THEME.inputBg,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 10,
              }}
            >
              <Text style={{ fontSize: 10.5, fontWeight: '700', color: THEME.textMuted }}>
                {upcomingDeadlines.length}
              </Text>
            </View>
          </View>

          {upcomingDeadlines.length === 0 ? (
            <Text style={{ fontSize: 12, color: THEME.green, textAlign: 'center', paddingVertical: 8 }}>
              No deadlines ✓
            </Text>
          ) : (
            upcomingDeadlines.map((item, idx) => (
              <Pressable
                key={item.id}
                onPress={() => navigation.navigate('Permissions')}
                style={{
                  paddingVertical: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottomWidth: idx !== upcomingDeadlines.length - 1 ? 1 : 0,
                  borderBottomColor: '#F1F5F9',
                }}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: THEME.textDark }} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>

                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 8,
                    backgroundColor: item.isOverdue
                      ? THEME.redLight
                      : item.isToday
                        ? THEME.amberLight
                        : THEME.inputBg,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10.5,
                      fontWeight: '700',
                      color: item.isOverdue
                        ? THEME.red
                        : item.isToday
                          ? THEME.amberDark
                          : THEME.blue,
                    }}
                  >
                    {item.isOverdue
                      ? `${Math.abs(item.days)}d Overdue`
                      : item.isToday
                        ? 'Today'
                        : `in ${item.days} days`}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </View>

        {/* RECENT ACTIVITY */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 20,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Activity size={17} color={THEME.blue} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark }}>
                Recent Activity
              </Text>
            </View>
            <Pressable onPress={() => navigation.navigate('AuditLog')} hitSlop={6}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.blue }}>
                View all
              </Text>
            </Pressable>
          </View>

          {recentTimeline.map((item, idx) => (
            <View
              key={item.id}
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                paddingVertical: 8,
                borderBottomWidth: idx !== recentTimeline.length - 1 ? 1 : 0,
                borderBottomColor: '#F1F5F9',
              }}
            >
              <View
                style={{
                  height: 28,
                  width: 28,
                  borderRadius: 14,
                  backgroundColor: THEME.inputBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 10,
                  marginTop: 2,
                }}
              >
                <FileText size={14} color={THEME.blue} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.textDark }}>
                  {item.text}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <Text style={{ fontSize: 10.5, fontWeight: '600', color: THEME.blue }}>
                    {item.by}
                  </Text>
                  <Text style={{ fontSize: 10.5, color: THEME.textMuted }}>•</Text>
                  <Text style={{ fontSize: 10.5, color: THEME.textMuted }}>
                    {fmtDateTime(item.at)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
