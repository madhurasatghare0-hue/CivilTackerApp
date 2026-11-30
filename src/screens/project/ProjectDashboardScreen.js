import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  MoreVertical,
  MapPin,
  Lock,
  Check,
  ChevronRight,
  FolderOpen,
  FileCheck2,
  FileText,
  HelpCircle,
  Users,
  Activity,
  AlertTriangle,
  ArrowRight,
  Building,
  Ruler,
  Clock,
  ShieldAlert,
  X,
  Archive,
  Pencil,
  FileCheck,
} from 'lucide-react-native';

import {
  PROJECTS,
  APPLICATIONS,
  LAND_DOCUMENTS,
  VAULT_FILES,
  TIMELINE,
  DISCREPANCIES,
  readiness,
  isUnverified,
  daysUntil,
  getUser,
  fmtDate,
  fmtDateTime,
  fmtINR,
  getProject,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';

// 6-stage project lifecycle (SRS 20.2: Documentation -> Design -> Permissions -> Construction -> Completion -> Handover)
const STAGES = [
  'Documentation',
  'Design',
  'Permissions',
  'Construction',
  'Completion',
  'Handover',
];

export default function ProjectDashboardScreen({ navigation, route }) {
  const t = useT();

  const [menuVisible, setMenuVisible] = useState(false);

  // Read project from route params or fallback to p1 (Shree Industries)
  const projectId = route.params?.id || route.params?.project?.id || 'p1';
  const project = getProject(projectId) || PROJECTS[0];

  // Live calculations for this specific project
  const pReadiness = readiness(project.id);
  const pDocs = LAND_DOCUMENTS.filter((d) => d.projectId === project.id);
  const pApps = APPLICATIONS.filter((a) => a.projectId === project.id);
  const pVaultFiles = VAULT_FILES.filter((f) => f.projectId === project.id);
  const pTimeline = TIMELINE.filter((t) => t.projectId === project.id);
  const pDiscrepancies = DISCREPANCIES.filter((d) => d.projectId === project.id);

  const receivedDocsCount = pDocs.filter((d) =>
    ['Received', 'Under Verification', 'Verified', 'Approved for Further Processing'].includes(d.status)
  ).length;

  const missingCriticalCount = pDocs.filter(
    (d) => d.critical && (d.status === 'Pending from Client' || d.status === 'Correction Required')
  ).length;

  // Open queries across applications
  const openQueries = [];
  pApps.forEach((app) => {
    (app.queries || []).forEach((q) => {
      if (q.outcome === 'Open') {
        openQueries.push({ ...q, app });
      }
    });
  });

  // Check if CC (Commencement Certificate) is Approved
  const ccApp = pApps.find((a) => a.permission?.includes('Commencement Certificate'));
  const isCcApproved = ccApp?.status === 'Approved';

  // Lead Architect
  const leadUser = getUser(project.leadArchitectId);

  // Next actions auto-generator
  const nextActions = useMemo(() => {
    const list = [];

    // 1. Urgent query
    if (openQueries.length > 0) {
      const q = openQueries[0];
      const du = daysUntil(q.dueOn);
      list.push({
        id: 'act-query',
        title: `Reply to ${q.desk || 'authority'} query`,
        subtitle: `${q.text} (Due: ${fmtDate(q.dueOn)})`,
        urgency: du != null && du <= 0 ? 'high' : 'medium',
        tag: du != null && du <= 0 ? 'Due today' : `in ${du}d`,
        action: () => navigation.navigate('Permissions', { filter: 'query' }),
      });
    }

    // 2. Client document uploaded / pending check
    const underVerifDoc = pDocs.find((d) => d.status === 'Under Verification');
    if (underVerifDoc) {
      list.push({
        id: 'act-verif',
        title: `Verify ${underVerifDoc.title}`,
        subtitle: `Uploaded by ${underVerifDoc.files?.[0]?.uploadedBy || 'client'} on ${fmtDate(underVerifDoc.receivedOn)}`,
        urgency: 'medium',
        tag: 'Verification',
        action: () => navigation.navigate('LandDocuments', { projectId: project.id }),
      });
    }

    // 3. Unverified portal status
    const unverifiedApp = pApps.find((a) => isUnverified(a));
    if (unverifiedApp) {
      list.push({
        id: 'act-unverif',
        title: 'Re-check portal status',
        subtitle: `${unverifiedApp.permission} (${unverifiedApp.govRefNo}) not verified for 7+ days`,
        urgency: 'high',
        tag: 'Unverified',
        action: () => navigation.navigate('Permissions', { filter: 'unverified' }),
      });
    }

    // 4. Missing critical docs
    if (missingCriticalCount > 0) {
      list.push({
        id: 'act-missing',
        title: `${missingCriticalCount} critical land documents missing`,
        subtitle: 'Request 7/12, TILR, or Title report from client',
        urgency: 'low',
        tag: 'Documents',
        action: () => navigation.navigate('LandDocuments', { projectId: project.id }),
      });
    }

    return list;
  }, [openQueries, pDocs, pApps, missingCriticalCount, project.id, navigation]);

  // Current stage index in 6-stage stepper
  // Tile lock helper when project is awaiting Lead approval (SRS 6.2)
  const isPendingApproval = project.status === 'PENDING_APPROVAL';
  const handleLockedTilePress = (moduleName) => {
    Alert.alert(
      'Module Locked 🔒',
      `"${moduleName}" is locked because this project is currently "Awaiting Lead Approval".\n\nThe Lead Architect must approve this project before module records can be modified.`,
      [{ text: 'OK' }]
    );
  };

  const currentStageIndex = useMemo(() => {
    if (project.stage === 'Construction') return 5;
    if (project.stage === 'Permissions') return 3;
    if (project.stage === 'Design') return 2;
    if (project.stage === 'Documentation') return 1;
    return 0;
  }, [project.stage]);

  const handleCcLockPress = () => {
    Alert.alert(
      'Site Work Locked 🔒',
      'Construction unlocks only after the Commencement Certificate (CC) is issued and confirmed by the Lead Architect.\n\nCurrent status: ' +
      (ccApp ? ccApp.status : 'Application not filed'),
      [{ text: 'Understood' }]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.bg} />

      {/* 1. HEADER */}
      <View
        style={{
          backgroundColor: THEME.card,
          borderBottomWidth: 1,
          borderBottomColor: THEME.border,
          paddingHorizontal: 16,
          paddingTop: 10,
          paddingBottom: 12,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 10 }}>
            <Pressable
              onPress={() => navigation.goBack()}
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
                marginRight: 10,
              }}
            >
              <ArrowLeft size={18} color={THEME.textDark} />
            </Pressable>

            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: THEME.blue,
                    fontFamily: 'monospace',
                  }}
                >
                  {project.projectCode}
                </Text>
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 10,
                    backgroundColor: THEME.inputBg,
                  }}
                >
                  <Text style={{ fontSize: 9.5, fontWeight: '700', color: THEME.navy }}>
                    {project.stage}
                  </Text>
                </View>
              </View>

              <Text
                style={{
                  fontSize: 17,
                  fontWeight: '700',
                  color: THEME.textDark,
                  marginTop: 2,
                }}
                numberOfLines={1}
              >
                {project.name}
              </Text>
            </View>
          </View>

          {/* Context Menu Button */}
          <Pressable
            onPress={() => setMenuVisible(true)}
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
            <MoreVertical size={18} color={THEME.textDark} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 110 }}
      >
        {/* PENDING APPROVAL BANNER (SRS 6.2) */}
        {project.status === 'PENDING_APPROVAL' && (
          <View
            style={{
              backgroundColor: '#FEF3C7',
              borderWidth: 1.5,
              borderColor: '#F59E0B',
              borderRadius: 16,
              padding: 14,
              marginBottom: 14,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ShieldAlert size={22} color="#D97706" style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#92400E' }}>
                  Awaiting Lead Architect Approval
                </Text>
                <Text style={{ fontSize: 11, color: '#B45309', marginTop: 2 }}>
                  Registered by Architect Team. Module tiles locked until approved.
                </Text>
              </View>
            </View>

            {/* Lead Architect Approval / Send Back actions */}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#FDE68A' }}>
              <Pressable
                onPress={() => {
                  Alert.alert(
                    'Approve Project & Create Workspace (SRS 6.2)',
                    `Confirm registration for ${project.name}?\n\n• Workspace and 20 Vault folders will be unlocked\n• Client invited automatically\n• Status becomes Active`,
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Approve & Invite Client',
                        onPress: () => {
                          project.status = 'Active';
                          Alert.alert('Project Approved ✓', 'Workspace unlocked · Client invited to portal.');
                        },
                      },
                    ]
                  );
                }}
                style={{
                  flex: 1,
                  backgroundColor: THEME.navy,
                  paddingVertical: 8,
                  borderRadius: 10,
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.white }}>
                  Approve Project
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  Alert.prompt
                    ? Alert.prompt(
                      'Send Back Registration (SRS 6.2)',
                      'Provide feedback / remarks for the Architect Team to revise:',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Send Back',
                          onPress: (remark) => {
                            Alert.alert('Sent Back to Team', `Returned with remark: ${remark || 'Please verify land area and owners'}`);
                          },
                        },
                      ]
                    )
                    : Alert.alert(
                      'Send Back Registration',
                      'Registration proposal returned to Architect Team with revision remarks.'
                    );
                }}
                style={{
                  flex: 1,
                  backgroundColor: THEME.card,
                  borderWidth: 1,
                  borderColor: THEME.border,
                  paddingVertical: 8,
                  borderRadius: 10,
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.red }}>
                  Send Back
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* 2. 6-STAGE STEPPER */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 24,
            paddingVertical: 14,
            paddingHorizontal: 12,
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            {STAGES.map((stg, i) => {
              const isDone = i < currentStageIndex;
              const isCurrent = i === currentStageIndex;
              const isFuture = i > currentStageIndex;
              const isConstruction = stg === 'Construction';
              const isLocked = isConstruction && !isCcApproved;

              return (
                <Pressable
                  key={stg}
                  disabled={!isLocked}
                  onPress={isLocked ? handleCcLockPress : undefined}
                  style={{ flex: 1, alignItems: 'center' }}
                >
                  {/* Connecting Line */}
                  <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center' }}>
                    <View
                      style={{
                        flex: 1,
                        height: 2,
                        backgroundColor: i === 0 ? 'transparent' : isDone || isCurrent ? THEME.navy : '#E2E8F0',
                      }}
                    />
                    <View
                      style={{
                        height: 28,
                        width: 28,
                        borderRadius: 14,
                        backgroundColor: isDone
                          ? THEME.green
                          : isCurrent
                            ? THEME.navy
                            : isLocked
                              ? THEME.inputBg
                              : THEME.card,
                        borderWidth: isDone || isCurrent ? 0 : 1.5,
                        borderColor: isLocked ? THEME.red : THEME.border,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {isDone ? (
                        <Check size={14} color={THEME.white} strokeWidth={3} />
                      ) : isLocked ? (
                        <Lock size={12} color={THEME.red} />
                      ) : (
                        <Text
                          style={{
                            fontSize: 10,
                            fontWeight: '700',
                            color: isCurrent ? THEME.white : THEME.textMuted,
                          }}
                        >
                          {i + 1}
                        </Text>
                      )}
                    </View>
                    <View
                      style={{
                        flex: 1,
                        height: 2,
                        backgroundColor:
                          i === STAGES.length - 1 ? 'transparent' : isDone ? THEME.navy : '#E2E8F0',
                      }}
                    />
                  </View>

                  <Text
                    style={{
                      marginTop: 4,
                      fontSize: 8.5,
                      fontWeight: isCurrent ? '700' : '500',
                      color: isCurrent ? THEME.textDark : isDone ? THEME.green : THEME.textMuted,
                      textAlign: 'center',
                    }}
                    numberOfLines={1}
                  >
                    {isLocked ? `${stg} 🔒` : stg}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 3. INFO STRIP */}
        <View
          style={{
            backgroundColor: THEME.inputBg,
            borderWidth: 1,
            borderColor: THEME.borderInput,
            borderRadius: 20,
            padding: 12,
            marginBottom: 14,
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <View style={{ width: '47%' }}>
            <Text style={{ fontSize: 10, color: THEME.textMuted, textTransform: 'uppercase' }}>
              Village & Land ID
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginTop: 1 }}>
              {project.village} • {project.landIds?.gatNo ? `Gat ${project.landIds.gatNo}` : `Survey ${project.landIds?.surveyNo || '—'}`}
            </Text>
          </View>

          <View style={{ width: '47%' }}>
            <Text style={{ fontSize: 10, color: THEME.textMuted, textTransform: 'uppercase' }}>
              Plot Area
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginTop: 1 }}>
              {project.plotAreaSqm?.toLocaleString('en-IN')} sq.m
            </Text>
          </View>

          <View style={{ width: '47%' }}>
            <Text style={{ fontSize: 10, color: THEME.textMuted, textTransform: 'uppercase' }}>
              Developer / Client
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginTop: 1 }} numberOfLines={1}>
              {project.developer || project.owners?.[0]?.partyName || '—'}
            </Text>
          </View>

          <View style={{ width: '47%' }}>
            <Text style={{ fontSize: 10, color: THEME.textMuted, textTransform: 'uppercase' }}>
              Lead Architect
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.navy, marginTop: 1 }} numberOfLines={1}>
              {leadUser?.name || 'Ar. Pritesh Jain'}
            </Text>
          </View>
        </View>

        {/* 4. READINESS CARD */}
        <Pressable
          onPress={() => navigation.navigate('LandDocuments', { projectId: project.id })}
          style={({ pressed }) => ({
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 24,
            padding: 18,
            marginBottom: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            elevation: 2,
            shadowColor: '#14213D',
            shadowOpacity: 0.04,
            shadowOffset: { width: 0, height: 4 },
            shadowRadius: 10,
            opacity: pressed ? 0.95 : 1,
          })}
        >
          <View style={{ flex: 1, paddingRight: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <FileCheck size={16} color={THEME.blue} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                Land Records Readiness
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: THEME.textMuted, marginTop: 4 }}>
              {receivedDocsCount} of {pDocs.length} received • {missingCriticalCount} critical missing
            </Text>
            <Text style={{ fontSize: 10.5, color: THEME.blue, fontWeight: '600', marginTop: 6 }}>
              Tap to view 15 Marathi land records →
            </Text>
          </View>

          {/* Readiness Circle Badge */}
          <View
            style={{
              height: 56,
              width: 56,
              borderRadius: 28,
              backgroundColor: pReadiness < 50 ? THEME.redLight : pReadiness < 90 ? THEME.amberLight : THEME.greenLight,
              borderWidth: 2,
              borderColor: pReadiness < 50 ? THEME.red : pReadiness < 90 ? THEME.amber : THEME.green,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: '800',
                color: pReadiness < 50 ? THEME.red : pReadiness < 90 ? THEME.amberDark : THEME.green,
              }}
            >
              {pReadiness}%
            </Text>
          </View>
        </Pressable>

        {/* 5. SIX MODULE TILES (2x3 Grid) */}
        <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark, marginBottom: 10 }}>
          Project Modules
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 14 }}>
          {/* Tile 1: Land Documents (Step 9) */}
          <Pressable
            onPress={() => isPendingApproval ? handleLockedTilePress('Land Documents') : navigation.navigate('LandDocuments', { projectId: project.id })}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
              marginBottom: 10,
              opacity: isPendingApproval ? 0.6 : 1,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ height: 34, width: 34, borderRadius: 12, backgroundColor: THEME.greenLight, alignItems: 'center', justifyContent: 'center' }}>
                <FileCheck2 size={18} color={THEME.green} />
              </View>
              {isPendingApproval ? <Lock size={15} color={THEME.amber} /> : <ChevronRight size={16} color={THEME.textMuted} />}
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 8 }}>
              Land Documents
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {isPendingApproval ? 'Locked (Pending)' : `${receivedDocsCount} / ${pDocs.length} items`}
            </Text>
          </Pressable>

          {/* Tile 2: Permissions (Step 11) */}
          <Pressable
            onPress={() => isPendingApproval ? handleLockedTilePress('Permissions') : navigation.navigate('Permissions', { projectId: project.id })}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
              marginBottom: 10,
              opacity: isPendingApproval ? 0.6 : 1,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ height: 34, width: 34, borderRadius: 12, backgroundColor: THEME.blueLight, alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={18} color={THEME.blue} />
              </View>
              {isPendingApproval ? <Lock size={15} color={THEME.amber} /> : <ChevronRight size={16} color={THEME.textMuted} />}
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 8 }}>
              Permissions
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {isPendingApproval ? 'Locked (Pending)' : `${pApps.length} apps • ${pApps.filter((a) => a.status === 'Approved').length} approved`}
            </Text>
          </Pressable>

          {/* Tile 3: Document Vault (M10) */}
          <Pressable
            onPress={() => isPendingApproval ? handleLockedTilePress('Document Vault') : navigation.navigate('Vault', { projectId: project.id })}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
              marginBottom: 10,
              opacity: isPendingApproval ? 0.6 : 1,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ height: 34, width: 34, borderRadius: 12, backgroundColor: THEME.amberLight, alignItems: 'center', justifyContent: 'center' }}>
                <FolderOpen size={18} color={THEME.amber} />
              </View>
              {isPendingApproval ? <Lock size={15} color={THEME.amber} /> : <ChevronRight size={16} color={THEME.textMuted} />}
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 8 }}>
              Document Vault
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {isPendingApproval ? 'Locked (Pending)' : `${pVaultFiles.length} files • 20 folders`}
            </Text>
          </Pressable>

          {/* Tile 4: Queries */}
          <Pressable
            onPress={() => isPendingApproval ? handleLockedTilePress('Authority Queries') : navigation.navigate('Permissions', { projectId: project.id, filter: 'query' })}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
              marginBottom: 10,
              opacity: isPendingApproval ? 0.6 : 1,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ height: 34, width: 34, borderRadius: 12, backgroundColor: openQueries.length > 0 ? THEME.redLight : THEME.inputBg, alignItems: 'center', justifyContent: 'center' }}>
                <HelpCircle size={18} color={openQueries.length > 0 ? THEME.red : THEME.textMuted} />
              </View>
              {isPendingApproval ? <Lock size={15} color={THEME.amber} /> : <ChevronRight size={16} color={THEME.textMuted} />}
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 8 }}>
              Authority Queries
            </Text>
            <Text style={{ fontSize: 11, color: openQueries.length > 0 ? THEME.red : THEME.textMuted, marginTop: 2 }}>
              {isPendingApproval ? 'Locked (Pending)' : `${openQueries.length} open query`}
            </Text>
          </Pressable>

          {/* Tile 5: Parties */}
          <Pressable
            onPress={() => isPendingApproval ? handleLockedTilePress('Parties & Consultants') : Alert.alert('Parties & Consultants', `Owner: ${project.owners?.[0]?.partyName || '—'}\nDeveloper: ${project.developer || '—'}\nStructural Engineer: ${project.structuralEngineer || '—'}`)}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
              opacity: isPendingApproval ? 0.6 : 1,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ height: 34, width: 34, borderRadius: 12, backgroundColor: THEME.inputBg, alignItems: 'center', justifyContent: 'center' }}>
                <Users size={18} color={THEME.navy} />
              </View>
              {isPendingApproval ? <Lock size={15} color={THEME.amber} /> : <ChevronRight size={16} color={THEME.textMuted} />}
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 8 }}>
              Parties
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {isPendingApproval ? 'Locked (Pending)' : `${(project.owners?.length || 1) + 3} entities on record`}
            </Text>
          </Pressable>

          {/* Tile 6: Timeline */}
          <Pressable
            onPress={() => isPendingApproval ? handleLockedTilePress('Timeline & Audit') : navigation.navigate('AuditLog', { projectId: project.id })}
            style={{
              width: '48.5%',
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.border,
              borderRadius: 20,
              padding: 14,
              opacity: isPendingApproval ? 0.6 : 1,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ height: 34, width: 34, borderRadius: 12, backgroundColor: THEME.inputBg, alignItems: 'center', justifyContent: 'center' }}>
                <Activity size={18} color={THEME.blue} />
              </View>
              {isPendingApproval ? <Lock size={15} color={THEME.amber} /> : <ChevronRight size={16} color={THEME.textMuted} />}
            </View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, marginTop: 8 }}>
              Timeline & Audit
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>
              {isPendingApproval ? 'Locked (Pending)' : `${pTimeline.length} events logged`}
            </Text>
          </Pressable>
        </View>

        {/* 6. NEXT ACTIONS */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 24,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark, marginBottom: 10 }}>
            Next Actions
          </Text>

          {nextActions.length === 0 ? (
            <Text style={{ fontSize: 12, color: THEME.green, paddingVertical: 6, textAlign: 'center' }}>
              All current actions up to date ✓
            </Text>
          ) : (
            nextActions.map((act, idx) => (
              <Pressable
                key={act.id}
                onPress={act.action}
                style={{
                  paddingVertical: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottomWidth: idx !== nextActions.length - 1 ? 1 : 0,
                  borderBottomColor: '#F1F5F9',
                }}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                    {act.title}
                  </Text>
                  <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }} numberOfLines={1}>
                    {act.subtitle}
                  </Text>
                </View>

                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 8,
                    backgroundColor:
                      act.urgency === 'high'
                        ? THEME.redLight
                        : act.urgency === 'medium'
                          ? THEME.amberLight
                          : THEME.inputBg,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10.5,
                      fontWeight: '700',
                      color:
                        act.urgency === 'high'
                          ? THEME.red
                          : act.urgency === 'medium'
                            ? THEME.amberDark
                            : THEME.blue,
                    }}
                  >
                    {act.tag}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </View>

        {/* 7. RECENT ACTIVITY (LAST 5 EVENTS) */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 24,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark }}>
              Recent Activity
            </Text>
            <Pressable onPress={() => navigation.navigate('AuditLog', { projectId: project.id })} hitSlop={6}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.blue }}>
                View all
              </Text>
            </Pressable>
          </View>

          {pTimeline.slice(0, 5).map((item, idx) => (
            <View
              key={item.id}
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                paddingVertical: 8,
                borderBottomWidth: idx !== Math.min(pTimeline.length, 5) - 1 ? 1 : 0,
                borderBottomColor: '#F1F5F9',
              }}
            >
              <View
                style={{
                  height: 26,
                  width: 26,
                  borderRadius: 13,
                  backgroundColor: THEME.inputBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 10,
                  marginTop: 2,
                }}
              >
                <Activity size={13} color={THEME.blue} />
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

      {/* ⋮ Context Menu Modal */}
      <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={() => setMenuVisible(false)}>
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.3)', justifyContent: 'center', alignItems: 'center', padding: 20 }}
          onPress={() => setMenuVisible(false)}
        >
          <View
            style={{
              width: '85%',
              backgroundColor: THEME.card,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: THEME.border,
              padding: 18,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: THEME.textDark }}>
                Project Options
              </Text>
              <Pressable onPress={() => setMenuVisible(false)} hitSlop={8}>
                <X size={18} color={THEME.textMuted} />
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                setMenuVisible(false);
                Alert.alert('Edit Project', 'Project details editor will open.');
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: '#F1F5F9',
                gap: 10,
              }}
            >
              <Pencil size={16} color={THEME.blue} />
              <Text style={{ fontSize: 13.5, fontWeight: '600', color: THEME.textDark }}>
                Edit Project Information
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setMenuVisible(false);
                Alert.alert('Archive Project', 'Are you sure you want to archive this project?', [
                  { text: 'Cancel' },
                  { text: 'Archive', style: 'destructive', onPress: () => navigation.goBack() },
                ]);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 12,
                gap: 10,
              }}
            >
              <Archive size={16} color={THEME.red} />
              <Text style={{ fontSize: 13.5, fontWeight: '600', color: THEME.red }}>
                Archive Project
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
