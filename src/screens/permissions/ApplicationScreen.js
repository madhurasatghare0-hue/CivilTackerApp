// src/screens/permissions/ApplicationScreen.js
// STEP 12: Application Scrutiny & Evidence Rule Screen (SRS 10 & 16.6)
// Warm ivory (#FAF7F0), crisp white cards, sand inputs, navy and honey-amber accents.
//
// Key Features:
// 1. Header: Back button, Application Permission Name, Authority Badge (VVCMC, Fire, etc.),
//    Status Chip, and 7-Day Unverified Warning Banner.
// 2. 11-Stage Scrutiny Lifecycle Stepper (Draft -> ... -> Approved / Rejected).
// 3. Evidence Rule Modal:
//    - Cannot transition to "Submitted" without Acknowledgement No + Attachment file.
//    - Cannot transition to "Approved" without Sanction Order No + Date + File + Lead Architect sign-off.
// 4. Scrutiny Desk Movements Tracker:
//    - Visual chain: JE → ATP → ADTP → DDTP → Commissioner.
//    - Days file spent at each desk; warning badge if > 10 days.
//    - "Advance Desk" action with officer name and remarks.
// 5. Authority Queries & Response Logger:
//    - Query text, category, due date, owner.
//    - "Submit Response" modal linking revised drawing number (e.g. AR-PL-001 R3).
// 6. Complete Immutable Audit / Status History:
//    - Chronological log of transitions, dates, actors, and verified evidence strings.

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
  ArrowLeft,
  FileCheck2,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Building,
  User,
  ShieldCheck,
  ChevronRight,
  Upload,
  FileText,
  HelpCircle,
  RotateCcw,
  Check,
  X,
  Calendar,
  Lock,
  ArrowRight,
  Send,
  Eye,
} from 'lucide-react-native';

import {
  PROJECTS,
  APPLICATIONS,
  AUTHORITIES,
  APPLICATION_STATUSES,
  isUnverified,
  daysAtDesk,
  daysUntil,
  fmtDate,
  fmtINR,
  getUser,
  getAuthority,
  getProject,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';

const LIFECYCLE_STEPS = [
  'Draft',
  'Document Collection',
  'Under Preparation',
  'Internal Review',
  'Ready for Submission',
  'Submitted',
  'Under Government Scrutiny',
  'Query Raised',
  'Response Submitted',
  'Inspection Pending',
  'Approved',
];

export default function ApplicationScreen({ route, navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);

  // Application ID passed via route (default to ap2: BP + CC)
  const appId = route.params?.id || route.params?.appId || 'ap2';
  const initialApp = useMemo(() => {
    return APPLICATIONS.find((a) => a.id === appId) || APPLICATIONS[1];
  }, [appId]);

  const [app, setApp] = useState(initialApp);
  const project = useMemo(() => getProject(app.projectId) || PROJECTS[0], [app.projectId]);
  const authority = useMemo(() => getAuthority(app.authorityId) || AUTHORITIES[0], [app.authorityId]);

  // Modals
  const [evidenceModalVisible, setEvidenceModalVisible] = useState(false);
  const [targetStatus, setTargetStatus] = useState('');
  const [evidenceRefNo, setEvidenceRefNo] = useState('');
  const [evidenceFileName, setEvidenceFileName] = useState('');
  const [evidenceDate, setEvidenceDate] = useState(new Date().toISOString().split('T')[0]);

  // Desk Move Modal
  const [deskModalVisible, setDeskModalVisible] = useState(false);
  const [nextDesk, setNextDesk] = useState('DDTP');
  const [nextOfficer, setNextOfficer] = useState('');
  const [deskRemarks, setDeskRemarks] = useState('');
  const [deskSource, setDeskSource] = useState('Portal tracker');

  // Withdraw Modal
  const [withdrawModalVisible, setWithdrawModalVisible] = useState(false);
  const [withdrawReason, setWithdrawReason] = useState('');

  // Query Response Modal
  const [queryModalVisible, setQueryModalVisible] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [linkedDrawing, setLinkedDrawing] = useState('AR-PL-001 R3');

  const unverified = isUnverified(app);
  const currentDesk = (app.desks || []).find((d) => !d.out);
  const deskDays = daysAtDesk(app);
  const isOverdueDesk = deskDays !== null && deskDays >= 10;

  // Open Evidence Transition Modal
  const handleInitiateStatusChange = (status) => {
    setTargetStatus(status);
    setEvidenceRefNo(
      status === 'Submitted'
        ? app.govRefNo || 'BP/2026/1234'
        : status === 'Approved'
        ? 'CC-2026-0412'
        : ''
    );
    setEvidenceFileName(
      status === 'Submitted'
        ? 'BPMS_Ack_BP-2026-1234.pdf'
        : status === 'Approved'
        ? 'Sanction_Order_CC-2026.pdf'
        : ''
    );
    setEvidenceModalVisible(true);
  };

  // Confirm Evidence Rule Transition
  const handleConfirmStatusChange = () => {
    if (!evidenceRefNo.trim()) {
      Alert.alert(
        'Evidence Required (SRS FR-CORE-02)',
        targetStatus === 'Submitted'
          ? 'Acknowledgement Number is strictly required to mark as Submitted.'
          : 'Sanction Order Number is strictly required to mark as Approved.'
      );
      return;
    }

    if (!evidenceFileName.trim()) {
      Alert.alert(
        'Document Proof Required',
        'Please attach or upload the scanned acknowledgement or sanction order file.'
      );
      return;
    }

    // SRS FR-CORE-02 & FR-CORE-04: Approval requires explicit Lead Architect confirmation dialog
    if (targetStatus === 'Approved') {
      Alert.alert(
        'Confirm Statutory Sanction (SRS FR-CORE-04)',
        `Are you sure you want to approve "${app.permission}"?\n\n• Sanction Order No: ${evidenceRefNo.trim()}\n• Evidence File: ${evidenceFileName.trim()}\n• Approver: Ar. Pritesh Jain (Lead Architect)\n\nThis will unlock Construction site execution on the project stepper.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Confirm & Sanction',
            onPress: () => {
              applyStatusChange();
            },
          },
        ]
      );
      return;
    }

    applyStatusChange();
  };

  const applyStatusChange = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newHistoryEntry = {
      to: targetStatus,
      at: todayStr,
      by: sessionUser?.name || 'Rahul Mhatre',
      evidence: `${targetStatus} with Ref ${evidenceRefNo.trim()} (${evidenceFileName.trim()})`,
      confirmedBy: targetStatus === 'Approved' ? 'Ar. Pritesh Jain' : null,
    };

    setApp((prev) => {
      const updated = {
        ...prev,
        status: targetStatus,
        govRefNo: targetStatus === 'Submitted' ? evidenceRefNo.trim() : prev.govRefNo,
        orderNo: targetStatus === 'Approved' ? evidenceRefNo.trim() : prev.orderNo,
        approvedOn: targetStatus === 'Approved' ? todayStr : prev.approvedOn,
        statusHistory: [...(prev.statusHistory || []), newHistoryEntry],
        lastVerifiedOn: todayStr,
      };

      // Sync global APPLICATIONS list so CC lock reflects in ProjectDashboardScreen immediately
      const idx = APPLICATIONS.findIndex((a) => a.id === updated.id);
      if (idx !== -1) {
        APPLICATIONS[idx] = { ...APPLICATIONS[idx], ...updated };
      }

      return updated;
    });

    setEvidenceModalVisible(false);
    Alert.alert('Status Updated', `Application moved to ${targetStatus} with validated evidence.`);
  };

  // Re-verify on Portal
  const handleReverifyToday = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    setApp((prev) => ({
      ...prev,
      lastVerifiedOn: todayStr,
      lastVerifiedBy: sessionUser?.name || 'Rahul Mhatre',
    }));
    Alert.alert('Portal Verified', 'Status confirmed on official government portal. Unverified alert cleared.');
  };

  // Save Desk Move (SRS 9.3: records source, designation and officer)
  const handleSaveDeskMovement = () => {
    if (!deskSource) {
      Alert.alert('Source Required', 'Please select the verification source (Portal tracker, Letter, Visit note, or Phone).');
      return;
    }
    const todayStr = new Date().toISOString().split('T')[0];
    const newDeskEntry = {
      desk: nextDesk,
      officer: nextOfficer.trim() || `${nextDesk} Officer`,
      in: todayStr,
      out: null,
      remarks: deskRemarks.trim(),
      source: deskSource,
    };

    setApp((prev) => {
      const updatedDesks = (prev.desks || []).map((d) => (d.out ? d : { ...d, out: todayStr }));
      return {
        ...prev,
        status: 'Under Government Scrutiny',
        desks: [...updatedDesks, newDeskEntry],
        lastVerifiedOn: todayStr,
      };
    });

    setDeskModalVisible(false);
    setNextOfficer('');
    setDeskRemarks('');
    Alert.alert('Desk Move Recorded', `File moved to ${nextDesk} (Source: ${deskSource}).`);
  };

  // Withdraw Application (SRS 9.3)
  const handleWithdrawApplication = () => {
    if (!withdrawReason.trim()) {
      Alert.alert('Reason Required', 'Please provide a valid justification for withdrawing this application.');
      return;
    }
    const todayStr = new Date().toISOString().split('T')[0];
    setApp((prev) => ({
      ...prev,
      status: 'Withdrawn',
      withdrawnReason: withdrawReason.trim(),
      statusHistory: [
        ...(prev.statusHistory || []),
        {
          to: 'Withdrawn',
          at: todayStr,
          by: sessionUser?.name || 'Ar. Pritesh Jain',
          evidence: `Withdrawn reason: ${withdrawReason.trim()}`,
        },
      ],
    }));
    setWithdrawModalVisible(false);
    setWithdrawReason('');
    Alert.alert('Application Withdrawn', 'Application has been withdrawn. Status recorded as Withdrawn.');
  };

  // Submit Query Response
  const handleSubmitQueryResponse = () => {
    if (!responseText.trim()) {
      Alert.alert('Required', 'Please enter query response justification.');
      return;
    }
    const todayStr = new Date().toISOString().split('T')[0];

    setApp((prev) => {
      const updatedQueries = (prev.queries || []).map((q) =>
        q.id === selectedQuery.id
          ? {
              ...q,
              status: 'Resolved',
              response: responseText.trim(),
              linkedDrawing: linkedDrawing.trim(),
              responseOn: todayStr,
              outcome: 'Accepted',
            }
          : q
      );

      const historyEntry = {
        to: 'Response Submitted',
        at: todayStr,
        by: sessionUser?.name || 'Rahul Mhatre',
        evidence: `Query replied with ${linkedDrawing.trim()}`,
      };

      return {
        ...prev,
        status: 'Response Submitted',
        queries: updatedQueries,
        statusHistory: [...(prev.statusHistory || []), historyEntry],
        lastVerifiedOn: todayStr,
      };
    });

    setQueryModalVisible(false);
    setResponseText('');
    Alert.alert('Query Response Submitted', 'Revised drawing and explanation logged.');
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
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  backgroundColor: THEME.blueLight,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 6,
                  marginRight: 6,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '800', color: THEME.blue }}>
                  {authority?.short}
                </Text>
              </View>
              <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.textMuted }}>
                {project.projectCode}
              </Text>
            </View>
            <Text
              style={{ fontSize: 17, fontWeight: '800', color: THEME.textDark, marginTop: 2 }}
              numberOfLines={1}
            >
              {app.permission}
            </Text>
          </View>
        </View>

        {/* Portal Re-verify Button */}
        <Pressable
          onPress={handleReverifyToday}
          style={({ pressed }) => ({
            backgroundColor: THEME.greenLight,
            paddingVertical: 7,
            paddingHorizontal: 12,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: '#BBF7D0',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.green }}>
            ✓ Verify Today
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ===================== Unverified 7d Alert ===================== */}
        {unverified && (
          <View
            style={{
              backgroundColor: THEME.redLight,
              borderRadius: 18,
              padding: 14,
              marginBottom: 14,
              borderWidth: 1,
              borderColor: '#FECDD3',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 }}>
              <AlertTriangle size={18} color={THEME.red} style={{ marginRight: 8 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12.5, fontWeight: '800', color: THEME.red }}>
                  Portal Unverified ({'>'} 7 Days)
                </Text>
                <Text style={{ fontSize: 11, fontWeight: '500', color: THEME.red, marginTop: 1 }}>
                  Last checked {fmtDate(app.lastVerifiedOn)} by {app.lastVerifiedBy}.
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleReverifyToday}
              style={{
                backgroundColor: THEME.red,
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 10,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.white }}>
                Clear Alert
              </Text>
            </Pressable>
          </View>
        )}

        {/* ===================== Top Meta Card ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 16,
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
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 12,
            }}
          >
            <View>
              <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.textMuted, textTransform: 'uppercase' }}>
                CURRENT STATUS
              </Text>
              <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.navy, marginTop: 2 }}>
                {app.status}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {app.status !== 'Approved' && app.status !== 'Withdrawn' && (
                <Pressable
                  onPress={() => setWithdrawModalVisible(true)}
                  style={{
                    backgroundColor: THEME.subtleBg,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 10,
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: '700', color: THEME.textMuted }}>
                    Withdraw
                  </Text>
                </Pressable>
              )}
              <Pressable
                onPress={() => {
                  const lastHistory = app.statusHistory?.[app.statusHistory.length - 1];
                  Alert.alert(
                    `Status Audit Proof (SRS 20.3)`,
                    `Status: ${app.status}\n\n• Changed By: ${lastHistory?.by || app.lastVerifiedBy || 'Ar. Pritesh Jain'}\n• Date: ${fmtDate(lastHistory?.at || app.lastVerifiedOn)}\n• Evidence: ${lastHistory?.evidence || app.govRefNo || 'Official Portal Entry'}\n${lastHistory?.confirmedBy ? `• Lead Confirmation: ${lastHistory.confirmedBy}` : ''}`
                  );
                }}
                style={{
                  backgroundColor:
                    app.status === 'Approved'
                      ? THEME.greenLight
                      : ['Submitted', 'Under Government Scrutiny', 'Response Submitted', 'Document Collection', 'Under Preparation', 'Internal Review', 'Ready for Submission', 'Inspection Pending'].includes(app.status)
                      ? THEME.blueLight
                      : app.status === 'Withdrawn' || app.status === 'Draft'
                      ? THEME.greyLight
                      : THEME.amberLight,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 12,
                }}
              >
                <Text
                  style={{
                    fontSize: 11.5,
                    fontWeight: '700',
                    color:
                      app.status === 'Approved'
                        ? THEME.green
                        : ['Submitted', 'Under Government Scrutiny', 'Response Submitted', 'Document Collection', 'Under Preparation', 'Internal Review', 'Ready for Submission', 'Inspection Pending'].includes(app.status)
                        ? THEME.blue
                        : app.status === 'Withdrawn' || app.status === 'Draft'
                        ? THEME.grey
                        : THEME.amber,
                  }}
                >
                  {app.status} ℹ️
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Details 2x2 Grid */}
          <View
            style={{
              backgroundColor: THEME.inputBg,
              borderRadius: 14,
              padding: 12,
              gap: 8,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                Government Ref / Ack No.
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '800', color: THEME.navy }}>
                {app.govRefNo || 'Not submitted'}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                Submitted On
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }}>
                {app.submittedOn ? fmtDate(app.submittedOn) : '—'}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                Authority / Portal
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }}>
                {authority?.name} ({authority?.portal})
              </Text>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                Municipal Scrutiny Fee
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '800', color: THEME.green }}>
                {fmtINR(app.fee)}
              </Text>
            </View>
          </View>
        </View>

        {/* ===================== Scrutiny Desk Tracker ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 16,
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
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <View>
              <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.textDark }}>
                Government Scrutiny Chain
              </Text>
              <Text style={{ fontSize: 11, fontWeight: '500', color: THEME.textMuted }}>
                Internal municipal desk movement records
              </Text>
            </View>

            <Pressable
              onPress={() => setDeskModalVisible(true)}
              style={{
                backgroundColor: THEME.navy,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.white }}>
                + Advance Desk
              </Text>
            </Pressable>
          </View>

          {/* Current Active Desk Highlight */}
          {currentDesk ? (
            <View
              style={{
                backgroundColor: isOverdueDesk ? THEME.redLight : THEME.inputBg,
                borderRadius: 14,
                padding: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: isOverdueDesk ? '#FECDD3' : THEME.inputBorder,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: THEME.navy }}>
                  Active Desk: {currentDesk.desk}
                </Text>
                <View
                  style={{
                    backgroundColor: isOverdueDesk ? THEME.red : THEME.navy,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 8,
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: '700', color: THEME.white }}>
                    {deskDays} Days Here {isOverdueDesk ? '⚠ Overdue' : ''}
                  </Text>
                </View>
              </View>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textDark, marginTop: 4 }}>
                Officer: {currentDesk.officer}
              </Text>
              <Text style={{ fontSize: 10.5, fontWeight: '500', color: THEME.textMuted, marginTop: 2 }}>
                Entered desk on {fmtDate(currentDesk.in)} via {currentDesk.source || 'Visit'}
              </Text>
            </View>
          ) : (
            <Text style={{ fontSize: 12, fontStyle: 'italic', color: THEME.textMuted, marginBottom: 10 }}>
              File not currently sitting at a municipal desk.
            </Text>
          )}

          {/* Historical Desks Chain */}
          {(app.desks || []).map((d, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 8,
                borderTopWidth: index === 0 ? 0 : 1,
                borderTopColor: THEME.subtleBg,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: d.out ? THEME.greenLight : THEME.amberLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 10,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: d.out ? THEME.green : THEME.amber,
                  }}
                >
                  {d.desk}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }}>
                  {d.officer}
                </Text>
                <Text style={{ fontSize: 10.5, fontWeight: '500', color: THEME.textMuted }}>
                  {fmtDate(d.in)} → {d.out ? fmtDate(d.out) : 'Present'}
                </Text>
                {d.remarks ? (
                  <Text style={{ fontSize: 10.5, color: THEME.textMuted, marginTop: 2 }}>
                    Note: {d.remarks}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>

        {/* ===================== Authority Queries ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 16,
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
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.textDark }}>
              Authority Queries ({(app.queries || []).length})
            </Text>
          </View>

          {(app.queries || []).length === 0 ? (
            <Text style={{ fontSize: 12, fontStyle: 'italic', color: THEME.textMuted }}>
              No official queries raised for this application.
            </Text>
          ) : (
            app.queries.map((q) => {
              const isOpen = q.status !== 'Resolved';
              return (
                <View
                  key={q.id}
                  style={{
                    backgroundColor: THEME.inputBg,
                    borderRadius: 14,
                    padding: 12,
                    marginBottom: 10,
                    borderWidth: 1,
                    borderColor: isOpen ? '#FED7AA' : THEME.inputBorder,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ fontSize: 11, fontWeight: '800', color: THEME.amber }}>
                        {q.desk} DESK QUERY
                      </Text>
                      <Text style={{ fontSize: 10, color: THEME.textMuted, marginLeft: 6 }}>
                        Due {fmtDate(q.dueOn)}
                      </Text>
                    </View>
                    <View
                      style={{
                        backgroundColor: isOpen ? THEME.redLight : THEME.greenLight,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        borderRadius: 8,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 9.5,
                          fontWeight: '700',
                          color: isOpen ? THEME.red : THEME.green,
                        }}
                      >
                        {isOpen ? 'Open Query' : 'Resolved'}
                      </Text>
                    </View>
                  </View>

                  <Text style={{ fontSize: 12.5, fontWeight: '600', color: THEME.textDark }}>
                    {q.text}
                  </Text>

                  {q.response ? (
                    <View style={{ marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: THEME.subtleBg }}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.green }}>
                        ✓ Response: {q.response}
                      </Text>
                      <Text style={{ fontSize: 10, color: THEME.textMuted, marginTop: 2 }}>
                        Drawing attached: {q.linkedDrawing} ({fmtDate(q.responseOn)})
                      </Text>
                    </View>
                  ) : (
                    <Pressable
                      onPress={() => {
                        setSelectedQuery(q);
                        setQueryModalVisible(true);
                      }}
                      style={{
                        alignSelf: 'flex-start',
                        marginTop: 10,
                        backgroundColor: THEME.navy,
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 10,
                      }}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.white }}>
                        Submit Reply / Revised Drawing
                      </Text>
                    </Pressable>
                  )}
                </View>
              );
            })
          )}
        </View>

        {/* ===================== Evidence Rule Lifecycle Actions ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 16,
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
          <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.textDark, marginBottom: 4 }}>
            Evidence Rule State Actions (SRS FR-CORE-02)
          </Text>
          <Text style={{ fontSize: 11, fontWeight: '500', color: THEME.textMuted, marginBottom: 12 }}>
            Mandatory upload verification before advancing statutory state
          </Text>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            {/* Action 1: Mark as Submitted */}
            <Pressable
              onPress={() => handleInitiateStatusChange('Submitted')}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: THEME.inputBg,
                borderRadius: 14,
                paddingVertical: 12,
                paddingHorizontal: 10,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Upload size={16} color={THEME.navy} style={{ marginBottom: 4 }} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.navy }}>
                Mark Submitted
              </Text>
              <Text style={{ fontSize: 9.5, color: THEME.textMuted, textAlign: 'center', marginTop: 2 }}>
                Requires Ack No.
              </Text>
            </Pressable>

            {/* Action 2: Mark as Approved */}
            <Pressable
              onPress={() => handleInitiateStatusChange('Approved')}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: THEME.greenLight,
                borderRadius: 14,
                paddingVertical: 12,
                paddingHorizontal: 10,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#BBF7D0',
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <ShieldCheck size={16} color={THEME.green} style={{ marginBottom: 4 }} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.green }}>
                Mark Approved
              </Text>
              <Text style={{ fontSize: 9.5, color: THEME.green, textAlign: 'center', marginTop: 2 }}>
                Order No + Lead Sign-off
              </Text>
            </Pressable>
          </View>
        </View>

        {/* ===================== History / Audit Trail ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 16,
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.textDark, marginBottom: 10 }}>
            Immutable Status History
          </Text>

          {(app.statusHistory || []).map((h, i) => (
            <View
              key={i}
              style={{
                paddingVertical: 8,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: THEME.subtleBg,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 12.5, fontWeight: '800', color: THEME.navy }}>
                  → {h.to}
                </Text>
                <Text style={{ fontSize: 10.5, fontWeight: '500', color: THEME.textMuted }}>
                  {fmtDate(h.at)}
                </Text>
              </View>

              <Text style={{ fontSize: 11, fontWeight: '500', color: THEME.textDark, marginTop: 2 }}>
                By {h.by} {h.confirmedBy ? `(Confirmed by ${h.confirmedBy})` : ''}
              </Text>
              {h.evidence && (
                <Text style={{ fontSize: 10.5, color: THEME.green, marginTop: 2 }}>
                  ✓ Evidence: {h.evidence}
                </Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* ===================== Evidence Rule Modal ===================== */}
      <Modal
        visible={evidenceModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setEvidenceModalVisible(false)}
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
              <View>
                <Text style={{ fontSize: 11, fontWeight: '800', color: THEME.amber }}>
                  EVIDENCE VALIDATION (RULE FR-CORE-02)
                </Text>
                <Text style={{ fontSize: 17, fontWeight: '800', color: THEME.textDark }}>
                  Transition to {targetStatus}
                </Text>
              </View>
              <Pressable
                onPress={() => setEvidenceModalVisible(false)}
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

            {/* Input 1: Ref / Order No */}
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              {targetStatus === 'Submitted' ? 'Official Acknowledgement No.' : 'Sanction Order Number'}
            </Text>
            <TextInput
              placeholder="e.g. BP/2026/1234 or CC-2026-0412"
              placeholderTextColor={THEME.textMuted}
              value={evidenceRefNo}
              onChangeText={setEvidenceRefNo}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 13,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                marginBottom: 12,
              }}
            />

            {/* Input 2: File upload simulation */}
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Attached Government Proof Document
            </Text>
            <TextInput
              placeholder="e.g. Sanction_Order_Signed.pdf"
              placeholderTextColor={THEME.textMuted}
              value={evidenceFileName}
              onChangeText={setEvidenceFileName}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 13,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                marginBottom: 18,
              }}
            />

            {targetStatus === 'Approved' && (
              <View
                style={{
                  backgroundColor: THEME.greenLight,
                  borderRadius: 12,
                  padding: 10,
                  marginBottom: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <ShieldCheck size={16} color={THEME.green} style={{ marginRight: 6 }} />
                <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.green, flex: 1 }}>
                  Lead Architect confirmation stamp will be recorded automatically for compliance.
                </Text>
              </View>
            )}

            <Pressable
              onPress={handleConfirmStatusChange}
              style={{
                backgroundColor: THEME.navy,
                paddingVertical: 13,
                borderRadius: 14,
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                Confirm Evidence & Update State
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ===================== Advance Desk Modal ===================== */}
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
              <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.textDark }}>
                Advance File to Next Desk
              </Text>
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

            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 6 }}>
              Select Destination Desk
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12 }}>
              {['JE', 'ATP', 'ADTP', 'DDTP', 'Commissioner'].map((d) => {
                const isSel = nextDesk === d;
                return (
                  <Pressable
                    key={d}
                    onPress={() => setNextDesk(d)}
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
              Receiving Officer Name
            </Text>
            <TextInput
              placeholder="e.g. Er. Sameer Patil / Desk Head"
              placeholderTextColor={THEME.textMuted}
              value={nextOfficer}
              onChangeText={setNextOfficer}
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

            {/* Verification Source (SRS 9.3: Portal tracker / Letter / Visit note / Phone) */}
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Information Source *
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {['Portal tracker', 'Letter', 'Visit note', 'Phone'].map((src) => {
                const isSel = deskSource === src;
                return (
                  <Pressable
                    key={src}
                    onPress={() => setDeskSource(src)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 10,
                      backgroundColor: isSel ? THEME.navy : THEME.inputBg,
                      borderWidth: 1,
                      borderColor: isSel ? THEME.navy : THEME.inputBorder,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: isSel ? '700' : '500',
                        color: isSel ? THEME.white : THEME.textDark,
                      }}
                    >
                      {src === 'Portal tracker' ? '🌐 Portal tracker' : src === 'Letter' ? '📄 Letter' : src === 'Visit note' ? '📋 Visit note' : '📞 Phone'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Movement Remarks
            </Text>
            <TextInput
              placeholder="e.g. Scrutiny completed, forwarded for final order sanction"
              placeholderTextColor={THEME.textMuted}
              value={deskRemarks}
              onChangeText={setDeskRemarks}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 12,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                marginBottom: 18,
              }}
            />

            <Pressable
              onPress={handleSaveDeskMovement}
              style={{
                backgroundColor: THEME.navy,
                paddingVertical: 12,
                borderRadius: 14,
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                Record Movement
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ===================== Query Response Modal ===================== */}
      {selectedQuery && (
        <Modal
          visible={queryModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setQueryModalVisible(false)}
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
                  marginBottom: 12,
                }}
              >
                <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.textDark }}>
                  Respond to Authority Query
                </Text>
                <Pressable
                  onPress={() => setQueryModalVisible(false)}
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

              <Text style={{ fontSize: 12, color: THEME.textMuted, marginBottom: 8 }}>
                Query: {selectedQuery.text}
              </Text>

              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
                Revised Drawing Number (Linked in Drawing Register)
              </Text>
              <TextInput
                placeholder="e.g. AR-PL-001 R3"
                placeholderTextColor={THEME.textMuted}
                value={linkedDrawing}
                onChangeText={setLinkedDrawing}
                style={{
                  backgroundColor: THEME.inputBg,
                  borderRadius: 12,
                  padding: 10,
                  fontSize: 12,
                  color: THEME.textDark,
                  borderWidth: 1,
                  borderColor: THEME.inputBorder,
                  marginBottom: 12,
                }}
              />

              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
                Response Justification
              </Text>
              <TextInput
                placeholder="Describe how the query was addressed in the revised drawings..."
                placeholderTextColor={THEME.textMuted}
                value={responseText}
                onChangeText={setResponseText}
                multiline
                numberOfLines={3}
                style={{
                  backgroundColor: THEME.inputBg,
                  borderRadius: 12,
                  padding: 10,
                  fontSize: 12,
                  color: THEME.textDark,
                  borderWidth: 1,
                  borderColor: THEME.inputBorder,
                  minHeight: 65,
                  textAlignVertical: 'top',
                  marginBottom: 18,
                }}
              />

              <Pressable
                onPress={handleSubmitQueryResponse}
                style={{
                  backgroundColor: THEME.navy,
                  paddingVertical: 12,
                  borderRadius: 14,
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                  Submit Response
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      {/* ===================== Withdraw Application Modal (SRS 9.3) ===================== */}
      <Modal
        visible={withdrawModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setWithdrawModalVisible(false)}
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
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.textDark }}>
                Withdraw Application
              </Text>
              <Pressable
                onPress={() => setWithdrawModalVisible(false)}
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

            <Text style={{ fontSize: 12, color: THEME.textMuted, marginBottom: 8 }}>
              Please state the justification for withdrawing this proposal from the planning authority.
            </Text>

            <TextInput
              placeholder="e.g. Architectural revisions required per client request before final sanction..."
              placeholderTextColor={THEME.textMuted}
              value={withdrawReason}
              onChangeText={setWithdrawReason}
              multiline
              numberOfLines={3}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 12,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                minHeight: 65,
                textAlignVertical: 'top',
                marginBottom: 18,
              }}
            />

            <Pressable
              onPress={handleWithdrawApplication}
              style={{
                backgroundColor: THEME.red,
                paddingVertical: 12,
                borderRadius: 14,
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                Confirm Withdrawal
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
