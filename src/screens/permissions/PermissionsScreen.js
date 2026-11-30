import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  FileCheck2,
  Search,
  Filter,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Plus,
  ChevronRight,
  X,
  Building,
  User,
  ArrowRight,
  ExternalLink,
  RotateCw,
} from 'lucide-react-native';

import {
  PROJECTS,
  APPLICATIONS,
  AUTHORITIES,
  isUnverified,
  daysAtDesk,
  daysUntil,
  fmtDate,
  getUser,
  getAuthority,
  getProject,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';

const STATUS_FILTERS = [
  'All',
  'In Scrutiny',
  'Queries',
  'Approved',
  'Expiring in 30d',
  'Unverified (7d+)',
];

export default function PermissionsScreen({ route, navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);

  // Incoming filters (e.g. from Dashboard quick tiles)
  const initialFilter = route.params?.filter || 'All';
  const initialProjectId = route.params?.projectId || 'all';

  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId);
  const [activeFilter, setActiveFilter] = useState(() => {
    if (initialFilter === 'query') return 'Queries';
    if (initialFilter === 'unverified') return 'Unverified (7d+)';
    if (initialFilter === 'expiring') return 'Expiring in 30d';
    if (initialFilter === 'ready') return 'All';
    return 'All';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAuthorityId, setSelectedAuthorityId] = useState('all');

  // Application state (interactive for desk moves and re-verifications)
  const [applications, setApplications] = useState(APPLICATIONS);

  // Modal states
  const [deskModalVisible, setDeskModalVisible] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [newDesk, setNewDesk] = useState('ADTP');
  const [deskOfficer, setDeskOfficer] = useState('');

  // New Application Modal
  const [newAppModalVisible, setNewAppModalVisible] = useState(false);
  const [newAppPermission, setNewAppPermission] = useState('');
  const [newAppProject, setNewAppProject] = useState('p1');
  const [newAppAuthority, setNewAppAuthority] = useState('a1');
  const [newAppReason, setNewAppReason] = useState('');

  // Filtered applications
  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      // Project filter
      if (selectedProjectId !== 'all' && app.projectId !== selectedProjectId) return false;

      // Authority filter
      if (selectedAuthorityId !== 'all' && app.authorityId !== selectedAuthorityId) return false;

      // Search query
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase();
        const matchesPerm = app.permission.toLowerCase().includes(q);
        const matchesRef = (app.govRefNo || '').toLowerCase().includes(q);
        const proj = getProject(app.projectId);
        const matchesProj = proj && proj.name.toLowerCase().includes(q);
        if (!matchesPerm && !matchesRef && !matchesProj) return false;
      }

      // Status chip filter
      if (activeFilter === 'In Scrutiny') {
        return app.status === 'Under Government Scrutiny';
      }
      if (activeFilter === 'Queries') {
        return (app.queries && app.queries.some((qr) => qr.status === 'Open')) || app.status === 'Query Raised';
      }
      if (activeFilter === 'Approved') {
        return app.status === 'Approved';
      }
      if (activeFilter === 'Expiring in 30d') {
        const d = daysUntil(app.validTo);
        return d !== null && d >= 0 && d <= 30;
      }
      if (activeFilter === 'Unverified (7d+)') {
        return isUnverified(app);
      }

      return true;
    });
  }, [applications, selectedProjectId, selectedAuthorityId, searchQuery, activeFilter]);

  // Open Desk Action Modal
  const handleOpenDeskModal = (app) => {
    setSelectedApp(app);
    setNewDesk(app.desks?.find((d) => !d.out)?.desk || 'ADTP');
    setDeskOfficer('');
    setDeskModalVisible(true);
  };

  // Re-verify Portal check (clears unverified flag)
  const handleReverifyPortal = () => {
    if (!selectedApp) return;
    const todayStr = new Date().toISOString().split('T')[0];
    setApplications((prev) =>
      prev.map((a) =>
        a.id === selectedApp.id
          ? {
            ...a,
            lastVerifiedOn: todayStr,
            lastVerifiedBy: sessionUser?.name || 'Ar. Madhura',
          }
          : a
      )
    );
    setDeskModalVisible(false);
    Alert.alert('Portal Verified', `Status verified on official portal for ${selectedApp.govRefNo || selectedApp.permission}.`);
  };

  // Save Desk Movement
  const handleSaveDeskMove = () => {
    if (!selectedApp) return;
    const todayStr = new Date().toISOString().split('T')[0];
    const newDeskEntry = {
      desk: newDesk,
      officer: deskOfficer.trim() || 'Officer in Charge',
      in: todayStr,
      out: null,
    };

    setApplications((prev) =>
      prev.map((a) => {
        if (a.id === selectedApp.id) {
          const currentDesks = (a.desks || []).map((d) => (d.out ? d : { ...d, out: todayStr }));
          return {
            ...a,
            status: 'Under Government Scrutiny',
            desks: [...currentDesks, newDeskEntry],
            lastVerifiedOn: todayStr,
          };
        }
        return a;
      })
    );
    setDeskModalVisible(false);
    Alert.alert('Desk Move Recorded', `Application file is now at desk: ${newDesk}`);
  };

  // Create New Application (SRS FR-PERM-02)
  const handleCreateNewApp = () => {
    if (!newAppPermission.trim()) {
      Alert.alert('Required', 'Please enter a permission title (e.g. Fire NOC).');
      return;
    }
    if (!newAppReason.trim()) {
      Alert.alert('Justification Required', 'Please provide a valid reason for adding this permission manually (FR-PERM-02).');
      return;
    }

    const newApp = {
      id: `ap_${Date.now()}`,
      projectId: newAppProject,
      permission: newAppPermission.trim(),
      stage: 'Pre',
      authorityId: newAppAuthority,
      status: 'Draft',
      manualReason: newAppReason.trim(),
      responsibleUserId: sessionUser?.id || 'u1',
      govRefNo: `DRAFT-${Date.now().toString().slice(-4)}`,
      submittedOn: null,
      approvedOn: null,
      orderNo: null,
      validTo: null,
      lastVerifiedOn: new Date().toISOString().split('T')[0],
      lastVerifiedBy: sessionUser?.name || 'Ar. Madhura',
      fee: 0,
      statusHistory: [],
      desks: [],
      queries: [],
    };

    setApplications((prev) => [newApp, ...prev]);
    setNewAppModalVisible(false);
    setNewAppPermission('');
    setNewAppReason('');
    Alert.alert('Application Created', `New draft application recorded with manual reason.`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />

      {/* ===================== Header ===================== */}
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
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.cardBorder,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
            }}
          >
            <FileCheck2 size={20} color={THEME.navy} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color: THEME.amber,
                textTransform: 'uppercase',
                letterSpacing: 0.6,
              }}
            >
              Statutory Permissions
            </Text>
            <Text
              style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}
              numberOfLines={1}
            >
              Permission Tracker
            </Text>
          </View>
        </View>

        {/* Action: + New Application */}
        <Pressable
          onPress={() => setNewAppModalVisible(true)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: THEME.navy,
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 20,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Plus size={14} color={THEME.white} style={{ marginRight: 5 }} />
          <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.white }}>
            + Apply
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ===================== Project Picker ===================== */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.textMuted, marginBottom: 6, marginLeft: 2 }}>
            FILTER BY PROJECT
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Pressable
              onPress={() => setSelectedProjectId('all')}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 20,
                backgroundColor: selectedProjectId === 'all' ? THEME.navy : THEME.card,
                borderWidth: 1,
                borderColor: selectedProjectId === 'all' ? THEME.navy : THEME.cardBorder,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: selectedProjectId === 'all' ? '700' : '600',
                  color: selectedProjectId === 'all' ? THEME.white : THEME.textDark,
                }}
              >
                All Projects
              </Text>
            </Pressable>

            {PROJECTS.map((p) => {
              const isSel = selectedProjectId === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setSelectedProjectId(p.id)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 20,
                    backgroundColor: isSel ? THEME.navy : THEME.card,
                    borderWidth: 1,
                    borderColor: isSel ? THEME.navy : THEME.cardBorder,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: isSel ? '700' : '600',
                      color: isSel ? THEME.white : THEME.textDark,
                    }}
                  >
                    {p.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* ===================== Search Bar ===================== */}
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
            placeholder="Search permissions, ref no, project..."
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

        {/* ===================== Status Filter Chips ===================== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 14, gap: 8 }}
        >
          {STATUS_FILTERS.map((f) => {
            const isSel = activeFilter === f;
            const isAlertFilter = f.includes('Unverified');
            return (
              <Pressable
                key={f}
                onPress={() => setActiveFilter(f)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  borderRadius: 20,
                  backgroundColor: isSel ? (isAlertFilter ? THEME.red : THEME.navy) : THEME.card,
                  borderWidth: 1,
                  borderColor: isSel ? (isAlertFilter ? THEME.red : THEME.navy) : THEME.cardBorder,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: isSel ? '700' : '600',
                    color: isSel ? THEME.white : THEME.textDark,
                  }}
                >
                  {f}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ===================== Applications Cards List ===================== */}
        <View style={{ marginBottom: 20 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
              paddingHorizontal: 2,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '700',
                color: THEME.textMuted,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              Applications ({filteredApps.length})
            </Text>
          </View>

          {filteredApps.length === 0 ? (
            <View
              style={{
                backgroundColor: THEME.card,
                borderRadius: 20,
                padding: 30,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: THEME.cardBorder,
              }}
            >
              <FileCheck2 size={36} color={THEME.textMuted} style={{ marginBottom: 8 }} />
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark }}>
                No applications match filter
              </Text>
            </View>
          ) : (
            filteredApps.map((app) => {
              const auth = getAuthority(app.authorityId);
              const proj = getProject(app.projectId);
              const unverified = isUnverified(app);
              const currentDesk = app.desks?.find((d) => !d.out);
              const deskDays = daysAtDesk(app);
              const openQueries = (app.queries || []).filter((q) => q.status === 'Open');
              const isOverdueDesk = deskDays !== null && deskDays >= 10;

              return (
                <View
                  key={app.id}
                  style={{
                    backgroundColor: THEME.card,
                    borderRadius: 22,
                    padding: 16,
                    marginBottom: 12,
                    borderWidth: 1,
                    borderColor: unverified ? THEME.redLight : THEME.cardBorder,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.04,
                    shadowRadius: 6,
                    elevation: 2,
                  }}
                >
                  {/* Top Bar: Authority Tag & Status Badge */}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <View
                        style={{
                          backgroundColor: THEME.blueLight,
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          borderRadius: 8,
                          marginRight: 6,
                        }}
                      >
                        <Text style={{ fontSize: 10.5, fontWeight: '800', color: THEME.blue }}>
                          {auth?.short || 'VVCMC'}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                        {proj?.projectCode}
                      </Text>
                    </View>

                    {/* Status Pill */}
                    <View
                      style={{
                        backgroundColor:
                          app.status === 'Approved'
                            ? THEME.greenLight
                            : app.status === 'Under Government Scrutiny'
                              ? THEME.blueLight
                              : app.status === 'Query Raised'
                                ? THEME.amberLight
                                : THEME.inputBg,
                        paddingHorizontal: 10,
                        paddingVertical: 3,
                        borderRadius: 12,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color:
                            app.status === 'Approved'
                              ? THEME.green
                              : app.status === 'Under Government Scrutiny'
                                ? THEME.blue
                                : app.status === 'Query Raised'
                                  ? THEME.amber
                                  : THEME.textDark,
                        }}
                      >
                        {app.status}
                      </Text>
                    </View>
                  </View>

                  {/* Permission Name */}
                  <Text style={{ fontSize: 15, fontWeight: '800', color: THEME.textDark }}>
                    {app.permission}
                  </Text>
                  <Text style={{ fontSize: 11.5, fontWeight: '500', color: THEME.textMuted, marginTop: 2 }}>
                    {proj?.name}
                  </Text>

                  {/* Ref No & Dates */}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: THEME.inputBg,
                      borderRadius: 12,
                      padding: 10,
                      marginTop: 10,
                    }}
                  >
                    <View>
                      <Text style={{ fontSize: 10, fontWeight: '600', color: THEME.textMuted }}>
                        Govt Ref / File No
                      </Text>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.navy }}>
                        {app.govRefNo || 'Not submitted yet'}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 10, fontWeight: '600', color: THEME.textMuted }}>
                        Submitted On
                      </Text>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.textDark }}>
                        {app.submittedOn ? fmtDate(app.submittedOn) : '—'}
                      </Text>
                    </View>
                  </View>

                  {/* Scrutiny Desk Tracker / Query Row */}
                  {currentDesk && (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 10,
                        paddingVertical: 6,
                        borderTopWidth: 1,
                        borderTopColor: THEME.subtleBg,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontSize: 11.5, fontWeight: '600', color: THEME.textMuted }}>
                          Desk:{' '}
                        </Text>
                        <Text style={{ fontSize: 12, fontWeight: '800', color: THEME.textDark }}>
                          {currentDesk.desk} ({currentDesk.officer})
                        </Text>
                      </View>

                      {deskDays !== null && (
                        <View
                          style={{
                            backgroundColor: isOverdueDesk ? THEME.redLight : THEME.subtleBg,
                            paddingHorizontal: 8,
                            paddingVertical: 2,
                            borderRadius: 8,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 10.5,
                              fontWeight: '700',
                              color: isOverdueDesk ? THEME.red : THEME.textMuted,
                            }}
                          >
                            {deskDays} days at desk {isOverdueDesk ? '⚠' : ''}
                          </Text>
                        </View>
                      )}
                    </View>
                  )}

                  {/* Unverified Warning Strip */}
                  {unverified && (
                    <View
                      style={{
                        backgroundColor: THEME.redLight,
                        borderRadius: 10,
                        padding: 8,
                        marginTop: 8,
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                    >
                      <AlertTriangle size={14} color={THEME.red} style={{ marginRight: 6 }} />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.red, flex: 1 }}>
                        Not verified on portal for 7+ days.
                      </Text>
                    </View>
                  )}

                  {/* Open Queries Strip */}
                  {openQueries.length > 0 && (
                    <View
                      style={{
                        backgroundColor: THEME.amberLight,
                        borderRadius: 10,
                        padding: 8,
                        marginTop: 8,
                      }}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.amber }}>
                        ⚠ {openQueries.length} Open Query: {openQueries[0].text}
                      </Text>
                    </View>
                  )}

                  {/* Actions Bar */}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 12,
                      paddingTop: 10,
                      borderTopWidth: 1,
                      borderTopColor: THEME.subtleBg,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Pressable
                        onPress={() => handleOpenDeskModal(app)}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          backgroundColor: THEME.inputBg,
                          paddingHorizontal: 10,
                          paddingVertical: 6,
                          borderRadius: 12,
                        }}
                      >
                        <RotateCw size={12} color={THEME.navy} style={{ marginRight: 5 }} />
                        <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.navy }}>
                          Desk Move
                        </Text>
                      </Pressable>

                      {/* Not Applicable Action (SRS FR-PERM-02) */}
                      <Pressable
                        onPress={() => {
                          Alert.prompt
                            ? Alert.prompt(
                                'Mark Not Applicable (FR-PERM-02)',
                                `Specify justification for marking "${app.permission}" as Not Applicable.\n\nRequires Lead Architect approval.`,
                                [
                                  { text: 'Cancel', style: 'cancel' },
                                  {
                                    text: 'Submit for Approval',
                                    onPress: (reason) => {
                                      if (!reason?.trim()) {
                                        Alert.alert('Reason Required', 'Exemption reason is mandatory.');
                                        return;
                                      }
                                      Alert.alert(
                                        'Submitted for Lead Approval',
                                        `Request submitted for "${app.permission}".\nStatus: Awaiting Lead Architect Review.\nReason: ${reason}`
                                      );
                                    },
                                  },
                                ]
                              )
                            : Alert.alert(
                                'Mark Not Applicable (FR-PERM-02)',
                                `Marking "${app.permission}" as Not Applicable requires a mandatory justification and Lead Architect approval.\n\nSubmitting exemption proposal for Lead sign-off.`,
                                [
                                  { text: 'Cancel', style: 'cancel' },
                                  {
                                    text: 'Submit to Lead',
                                    onPress: () =>
                                      Alert.alert(
                                        'Submitted for Lead Approval',
                                        `Permission "${app.permission}" queued as "Awaiting Lead Exemption Approval".`
                                      ),
                                  },
                                ]
                              );
                        }}
                        style={{
                          backgroundColor: THEME.subtleBg,
                          paddingHorizontal: 8,
                          paddingVertical: 6,
                          borderRadius: 10,
                        }}
                      >
                        <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                          N.A.
                        </Text>
                      </Pressable>
                    </View>

                    <Text style={{ fontSize: 10.5, fontWeight: '500', color: THEME.textMuted }}>
                      Verified {fmtDate(app.lastVerifiedOn)}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* ===================== Desk Move / Re-verify Modal ===================== */}
      {selectedApp && (
        <Modal
          visible={deskModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setDeskModalVisible(false)}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.5)', justifyContent: 'flex-end' }}>
            <View
              style={{
                backgroundColor: THEME.card,
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                padding: 20,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: THEME.amber }}>
                    SCRUTINY DESK & VERIFICATION
                  </Text>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.textDark }}>
                    {selectedApp.permission}
                  </Text>
                </View>

                <Pressable
                  onPress={() => setDeskModalVisible(false)}
                  hitSlop={8}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: THEME.subtleBg,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={18} color={THEME.textDark} />
                </Pressable>
              </View>

              {/* Action 1: Re-verify portal check */}
              <Pressable
                onPress={handleReverifyPortal}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: THEME.greenLight,
                  borderRadius: 14,
                  paddingVertical: 12,
                  marginBottom: 14,
                }}
              >
                <CheckCircle2 size={16} color={THEME.green} style={{ marginRight: 6 }} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.green }}>
                  Confirm Checked on Official Portal Today
                </Text>
              </Pressable>

              {/* Action 2: Advance Scrutiny Desk */}
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 6 }}>
                Advance File to Scrutiny Desk
              </Text>
              <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12 }}>
                {['JE', 'ATP', 'ADTP', 'DDTP', 'Commissioner'].map((d) => {
                  const isSel = newDesk === d;
                  return (
                    <Pressable
                      key={d}
                      onPress={() => setNewDesk(d)}
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: 10,
                        alignItems: 'center',
                        backgroundColor: isSel ? THEME.navy : THEME.inputBg,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: isSel ? THEME.white : THEME.textDark,
                        }}
                      >
                        {d}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
                Officer Name (Optional)
              </Text>
              <TextInput
                placeholder="e.g. S. G. Kulkarni"
                placeholderTextColor={THEME.textMuted}
                value={deskOfficer}
                onChangeText={setDeskOfficer}
                style={{
                  backgroundColor: THEME.inputBg,
                  borderRadius: 12,
                  padding: 10,
                  fontSize: 12,
                  color: THEME.textDark,
                  borderWidth: 1,
                  borderColor: THEME.inputBorder,
                  marginBottom: 16,
                }}
              />

              <Pressable
                onPress={handleSaveDeskMove}
                style={{
                  backgroundColor: THEME.navy,
                  paddingVertical: 12,
                  borderRadius: 14,
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                  Save Desk Movement
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      {/* ===================== New Application Modal ===================== */}
      <Modal
        visible={newAppModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setNewAppModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.5)', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: THEME.card,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 20,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.textDark }}>
                New Permission Application
              </Text>
              <Pressable
                onPress={() => setNewAppModalVisible(false)}
                hitSlop={8}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: THEME.subtleBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} color={THEME.textDark} />
              </Pressable>
            </View>

            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Permission Title *
            </Text>
            <TextInput
              placeholder="e.g. Height Clearance NOC / MSEDCL Substation NOC"
              placeholderTextColor={THEME.textMuted}
              value={newAppPermission}
              onChangeText={setNewAppPermission}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 12,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                marginBottom: 10,
              }}
            />

            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Reason for Adding Manually (FR-PERM-02) *
            </Text>
            <TextInput
              placeholder="e.g. Client requested early electrical sub-station connection"
              placeholderTextColor={THEME.textMuted}
              value={newAppReason}
              onChangeText={setNewAppReason}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 12,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                marginBottom: 10,
              }}
            />

            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Authority
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {AUTHORITIES.map((a) => {
                const isSel = newAppAuthority === a.id;
                return (
                  <Pressable
                    key={a.id}
                    onPress={() => setNewAppAuthority(a.id)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 10,
                      backgroundColor: isSel ? THEME.navy : THEME.inputBg,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: isSel ? THEME.white : THEME.textDark,
                      }}
                    >
                      {a.short}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={handleCreateNewApp}
              style={{
                backgroundColor: THEME.navy,
                paddingVertical: 12,
                borderRadius: 14,
                alignItems: 'center',
                marginTop: 6,
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                Register Application
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
