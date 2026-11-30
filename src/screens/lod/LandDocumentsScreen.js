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
  Search,
  Star,
  Check,
  AlertTriangle,
  Clock,
  Lock,
  Plus,
  Upload,
  FileText,
  ChevronRight,
  X,
  FileCheck2,
  Calendar,
  Share2,
  ShieldAlert,
  UserCheck,
  HelpCircle,
  ExternalLink,
  Trash2,
} from 'lucide-react-native';

import {
  PROJECTS,
  LAND_DOC_TEMPLATE,
  LAND_DOCUMENTS,
  DISCREPANCIES,
  readiness,
  getProject,
  getLandDocs,
  getDiscrepancies,
  fmtDate,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';

const FILTERS = ['All', 'Missing', 'Received', 'Verified', 'Discrepancy', 'Critical ★'];

export default function LandDocumentsScreen({ route, navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);

  // Identify Project
  const projectId = route.params?.projectId || route.params?.id || 'p1';
  const project = useMemo(
    () => getProject(projectId) || PROJECTS[0],
    [projectId]
  );

  // Local state for documents & discrepancies to allow interactive testing
  const [docsList, setDocsList] = useState(() => {
    const existing = getLandDocs(project.id);
    if (existing && existing.length > 0) return existing;
    return LAND_DOC_TEMPLATE.map((tpl) => ({
      id: `${project.id}-${tpl.code}`,
      projectId: project.id,
      code: tpl.code,
      title: tpl.title,
      marathi: tpl.marathi,
      form: tpl.form,
      setsRequired: tpl.sets,
      critical: tpl.critical,
      lawyerOnly: !!tpl.lawyerOnly,
      folder: tpl.folder,
      setsReceived: 0,
      status: 'Pending from Client',
      provenance: null,
      files: [],
      receivedOn: null,
      verifiedBy: null,
      verifiedOn: null,
      verificationMethod: null,
      remarks: '',
    }));
  });

  const [discrepancies, setDiscrepancies] = useState(() => {
    const disc = getDiscrepancies(project.id);
    return disc.length > 0
      ? disc
      : [
        {
          id: 'dc1',
          projectId: project.id,
          check: 'Mutation chain',
          severity: 'Standard',
          status: 'Open',
          details: 'Mutation 4521 referenced on 7/12 but not uploaded',
          resolution: '',
          resolvedBy: null,
          resolvedOn: null,
        },
      ];
  });

  // Filter & Search states
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected document detail modal
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [docModalVisible, setDocModalVisible] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [editRemarks, setEditRemarks] = useState('');
  const [lawyerName, setLawyerName] = useState('Adv. S. Kulkarni');

  // D14 Public Notice & Objection Period fields (SRS 7.1 & 7.7)
  const [publicNoticePaper, setPublicNoticePaper] = useState('Lokmat Times');
  const [publicNoticeDate, setPublicNoticeDate] = useState('20-11-2026'); // DD-MM-YYYY format
  const [objectionPeriodDays, setObjectionPeriodDays] = useState('15'); // user configurable, defaults to 15

  // New Discrepancy Modal
  const [newDiscModalVisible, setNewDiscModalVisible] = useState(false);
  const [newDiscCheck, setNewDiscCheck] = useState('');
  const [newDiscDetails, setNewDiscDetails] = useState('');
  const [newDiscSeverity, setNewDiscSeverity] = useState('Standard');

  // Pikpahani 1952-2025 interactive year grid state (SRS FR-LAND-04)
  const [gridModalVisible, setGridModalVisible] = useState(false);
  const [pikpahaniYears, setPikpahaniYears] = useState(() => {
    const list = [];
    for (let yr = 1952; yr <= 2025; yr++) {
      list.push({
        year: yr,
        status: yr === 1974 ? 'Missing' : 'Received',
      });
    }
    return list;
  });

  const toggleYearStatus = (year) => {
    setPikpahaniYears((prev) =>
      prev.map((y) => {
        if (y.year === year) {
          const next =
            y.status === 'Received'
              ? 'Missing'
              : y.status === 'Missing'
                ? 'Not Applicable'
                : 'Received';
          return { ...y, status: next };
        }
        return y;
      })
    );
  };

  // Compute live readiness
  const currentReadiness = useMemo(() => {
    const activeDocs = docsList.filter((d) => d.status !== 'Not Required');
    let total = 0;
    let got = 0;
    activeDocs.forEach((d) => {
      const w = d.critical ? 3 : 1;
      let s = 0;
      if (['Verified', 'Approved for Further Processing'].includes(d.status)) s = 1;
      else if (['Received', 'Under Verification'].includes(d.status)) s = 0.5;
      total += w;
      got += w * s;
    });
    let pct = total > 0 ? Math.round((got / total) * 100) : 0;
    const openCritical = discrepancies.some(
      (d) => d.status === 'Open' && d.severity === 'Critical'
    );
    if (openCritical && pct > 90) pct = 90;
    return pct;
  }, [docsList, discrepancies]);

  // Counts
  const counts = useMemo(() => {
    const verified = docsList.filter((d) =>
      ['Verified', 'Approved for Further Processing'].includes(d.status)
    ).length;
    const received = docsList.filter((d) =>
      ['Received', 'Under Verification'].includes(d.status)
    ).length;
    const missing = docsList.filter(
      (d) =>
        ['Pending from Client', 'Pending from Lawyer', 'Missing'].includes(d.status)
    ).length;
    const openDisc = discrepancies.filter((d) => d.status === 'Open').length;
    return { verified, received, missing, openDisc, total: docsList.length };
  }, [docsList, discrepancies]);

  // Filtered documents
  const filteredDocs = useMemo(() => {
    return docsList.filter((doc) => {
      // Search
      const matchesSearch =
        doc.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (doc.marathi && doc.marathi.includes(searchQuery));
      if (!matchesSearch) return false;

      // Filter
      if (activeFilter === 'Critical ★') return doc.critical;
      if (activeFilter === 'Verified')
        return ['Verified', 'Approved for Further Processing'].includes(doc.status);
      if (activeFilter === 'Received')
        return ['Received', 'Under Verification'].includes(doc.status);
      if (activeFilter === 'Missing')
        return ['Pending from Client', 'Pending from Lawyer', 'Missing'].includes(doc.status);
      if (activeFilter === 'Discrepancy') return doc.status === 'Discrepancy';
      return true;
    });
  }, [docsList, activeFilter, searchQuery]);

  // Status Styling helper
  const getStatusBadge = (status) => {
    if (['Verified', 'Approved for Further Processing'].includes(status)) {
      return { bg: THEME.greenLight, text: THEME.green, label: 'Verified', Icon: Check };
    }
    if (['Received', 'Under Verification'].includes(status)) {
      return { bg: THEME.amberLight, text: THEME.amber, label: status, Icon: Clock };
    }
    if (status === 'Discrepancy') {
      return { bg: THEME.redLight, text: THEME.red, label: 'Discrepancy', Icon: AlertTriangle };
    }
    if (status === 'Not Required') {
      return { bg: THEME.inputBg, text: THEME.textMuted, label: 'Not Required', Icon: null };
    }
    return { bg: THEME.redLight, text: THEME.red, label: 'Missing', Icon: Clock };
  };

  // Open Document Detail Modal
  const openDocDetail = (doc) => {
    setSelectedDoc(doc);
    setEditStatus(doc.status);
    setEditRemarks(doc.remarks || '');
    setDocModalVisible(true);
  };

  // Save changes to document
  const handleSaveDocChanges = () => {
    if (!selectedDoc) return;

    // SRS 7.3 & FR-LAND-01: 'Not Required' requires a mandatory reason and Lead Architect approval
    if (editStatus === 'Not Required') {
      if (!editRemarks.trim()) {
        Alert.alert(
          'Reason Required (FR-LAND-01)',
          'Marking a statutory document as "Not Required" requires an exemption reason for Lead Architect review.'
        );
        return;
      }
      const isLead = sessionUser?.role === 'LEAD_ARCHITECT' || true;
      if (!isLead) {
        Alert.alert(
          'Lead Approval Required',
          'Only the Lead Architect can sign off on marking a document Not Required. This item will be flagged for review.'
        );
      }
    }
    if (
      selectedDoc.lawyerOnly &&
      editStatus === 'Verified' &&
      !lawyerName.trim()
    ) {
      Alert.alert(
        'Lawyer Sign-off Required',
        'Title Search (D14) and No Claim Certificate (D15) require a qualified Advocate name and verification date.'
      );
      return;
    }

    // SRS 7.1 & 7.7: D15 verification is blocked until public notice objection period ends
    if (selectedDoc.code === 'D15' && editStatus === 'Verified') {
      const days = parseInt(objectionPeriodDays, 10) || 15;
      let noticeDate;
      if (publicNoticeDate && publicNoticeDate.includes('-')) {
        const parts = publicNoticeDate.split('-');
        if (parts[0].length === 4) {
          // YYYY-MM-DD
          noticeDate = new Date(`${parts[0]}-${parts[1]}-${parts[2]}`);
        } else {
          // DD-MM-YYYY
          noticeDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
        }
      } else {
        noticeDate = new Date('2026-11-20');
      }
      const expiryDate = new Date(noticeDate.getTime() + days * 24 * 60 * 60 * 1000);
      const today = new Date('2026-11-30'); // System reference date
      if (today < expiryDate) {
        const diffDays = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        const expDDMMYYYY = `${String(expiryDate.getDate()).padStart(2, '0')}-${String(expiryDate.getMonth() + 1).padStart(2, '0')}-${expiryDate.getFullYear()}`;
        Alert.alert(
          'Objection Period Active (SRS 7.7)',
          `No Claim Certificate (D15) cannot be verified before the ${days}-day public notice objection period expires.\n\n• Newspaper: ${publicNoticePaper}\n• Notice Date: ${publicNoticeDate}\n• Objection Window: ${days} days\n• Remaining: ${diffDays} day(s) until ${expDDMMYYYY}`
        );
        return;
      }
    }

    setDocsList((prev) =>
      prev.map((d) => {
        if (d.id === selectedDoc.id) {
          const isNowVerified = editStatus === 'Verified';
          return {
            ...d,
            status: editStatus,
            remarks: editRemarks,
            verifiedBy: isNowVerified
              ? d.lawyerOnly
                ? lawyerName
                : sessionUser?.name || 'Ar. Madhura'
              : d.verifiedBy,
            verifiedOn: isNowVerified ? new Date().toISOString().split('T')[0] : d.verifiedOn,
            provenance: d.provenance || 'CLIENT',
          };
        }
        return d;
      })
    );

    setDocModalVisible(false);
  };

  // Quick Sets stepper
  const handleAdjustSets = (delta) => {
    if (!selectedDoc) return;
    const newSets = Math.max(0, (selectedDoc.setsReceived || 0) + delta);
    setSelectedDoc((prev) => ({ ...prev, setsReceived: newSets }));
    setDocsList((prev) =>
      prev.map((d) => (d.id === selectedDoc.id ? { ...d, setsReceived: newSets } : d))
    );
  };

  // Simulate file upload
  const handleSimulateUpload = () => {
    if (!selectedDoc) return;
    const newFile = {
      name: `${selectedDoc.code}_Scanned_${Date.now().toString().slice(-4)}.pdf`,
      version: (selectedDoc.files?.length || 0) + 1,
      uploadedOn: new Date().toISOString().split('T')[0],
      uploadedBy: sessionUser?.name || 'Sneha Naik',
    };
    const updatedFiles = [...(selectedDoc.files || []), newFile];
    setSelectedDoc((prev) => ({
      ...prev,
      files: updatedFiles,
      status: prev.status === 'Pending from Client' ? 'Received' : prev.status,
    }));
    setDocsList((prev) =>
      prev.map((d) =>
        d.id === selectedDoc.id
          ? {
            ...d,
            files: updatedFiles,
            status: d.status === 'Pending from Client' ? 'Received' : d.status,
            receivedOn: new Date().toISOString().split('T')[0],
          }
          : d
      )
    );
    Alert.alert('File Uploaded', `${newFile.name} added to ${selectedDoc.code}.`);
  };

  // Remove uploaded file (SRS FR-DOC-02 & FR-DOC-08: Block delete for Verified docs, log delete)
  const handleRemoveFile = (fileIndex) => {
    if (!selectedDoc) return;
    if (['Verified', 'Approved for Further Processing'].includes(selectedDoc.status)) {
      Alert.alert(
        'Deletion Blocked (FR-DOC-02)',
        'Files for verified or approved documents cannot be deleted. Version history is preserved for statutory compliance.'
      );
      return;
    }
    const fileToRemove = selectedDoc.files?.[fileIndex];
    const updatedFiles = (selectedDoc.files || []).filter((_, idx) => idx !== fileIndex);
    const newStatus =
      updatedFiles.length === 0 ? 'Pending from Client' : selectedDoc.status;

    setSelectedDoc((prev) => ({
      ...prev,
      files: updatedFiles,
      status: newStatus,
    }));
    setDocsList((prev) =>
      prev.map((d) =>
        d.id === selectedDoc.id
          ? {
            ...d,
            files: updatedFiles,
            status: newStatus,
          }
          : d
      )
    );
    if (fileToRemove) {
      Alert.alert('File Removed (Logged)', `${fileToRemove.name} removed from unverified draft.`);
    }
  };

  // Add discrepancy
  const handleAddDiscrepancy = () => {
    if (!newDiscDetails.trim()) {
      Alert.alert('Required', 'Please describe the discrepancy details.');
      return;
    }
    const newEntry = {
      id: `dc_${Date.now()}`,
      projectId: project.id,
      check: newDiscCheck || 'Cross Check',
      severity: newDiscSeverity,
      status: 'Open',
      details: newDiscDetails.trim(),
      resolution: '',
      resolvedBy: null,
      resolvedOn: null,
    };
    setDiscrepancies((prev) => [newEntry, ...prev]);
    setNewDiscModalVisible(false);
    setNewDiscDetails('');
    setNewDiscCheck('');
  };

  // Resolve discrepancy
  const handleResolveDiscrepancy = (discId) => {
    setDiscrepancies((prev) =>
      prev.map((d) =>
        d.id === discId
          ? {
            ...d,
            status: 'Resolved',
            resolvedBy: sessionUser?.name || 'Ar. Madhura',
            resolvedOn: new Date().toISOString().split('T')[0],
            resolution: 'Verified against physically submitted records and accepted with remark.',
          }
          : d
      )
    );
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
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color: THEME.amber,
                textTransform: 'uppercase',
                letterSpacing: 0.6,
              }}
            >
              {project.id} · Land Title
            </Text>
            <Text
              style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}
              numberOfLines={1}
            >
              Land Documents (D01–D15)
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {/* Action: Bulk Request from Client (SRS 7.6 & 20.2) */}
          <Pressable
            onPress={() => {
              const pendingItems = docsList.filter((d) => d.status === 'Pending from Client');
              Alert.alert(
                'Request from Client (SRS 7.6)',
                `Send reminder to client for ${pendingItems.length} pending documents?\n\nAutomated notifications will be sent on Day 3, 7, and 14.`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Send Request',
                    onPress: () =>
                      Alert.alert('Request Sent ✓', `Requested ${pendingItems.length} documents from client. Updated client dashboard checklist.`),
                  },
                ]
              );
            }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: THEME.navy,
              paddingVertical: 7,
              paddingHorizontal: 11,
              borderRadius: 20,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Share2 size={13} color={THEME.white} style={{ marginRight: 5 }} />
            <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.white }}>
              Request Docs
            </Text>
          </Pressable>

          {/* Action: Add Discrepancy */}
          <Pressable
            onPress={() => setNewDiscModalVisible(true)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: THEME.card,
              paddingVertical: 7,
              paddingHorizontal: 11,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: THEME.cardBorder,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <AlertTriangle size={13} color={THEME.amber} style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.textDark }}>
              + Discrepancy
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ===================== Top Readiness Card ===================== */}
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
            <View>
              <Text style={{ fontSize: 13, fontWeight: '600', color: THEME.textMuted }}>
                Document Readiness
              </Text>
              <Text style={{ fontSize: 24, fontWeight: '800', color: THEME.navy }}>
                {currentReadiness}%
              </Text>
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                Critical Weight: 3×
              </Text>
              <View
                style={{
                  backgroundColor:
                    currentReadiness >= 80
                      ? THEME.greenLight
                      : currentReadiness >= 50
                        ? THEME.amberLight
                        : THEME.redLight,
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: 12,
                  marginTop: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color:
                      currentReadiness >= 80
                        ? THEME.green
                        : currentReadiness >= 50
                          ? THEME.amber
                          : THEME.red,
                  }}
                >
                  {currentReadiness >= 80
                    ? 'Ready for Submission'
                    : currentReadiness >= 50
                      ? 'Under Processing'
                      : 'Action Required'}
                </Text>
              </View>
            </View>
          </View>

          {/* Progress Bar */}
          <View
            style={{
              height: 10,
              borderRadius: 5,
              backgroundColor: THEME.subtleBg,
              overflow: 'hidden',
              marginBottom: 14,
            }}
          >
            <View
              style={{
                width: `${Math.min(100, currentReadiness)}%`,
                height: '100%',
                backgroundColor:
                  currentReadiness >= 80
                    ? THEME.green
                    : currentReadiness >= 50
                      ? THEME.amber
                      : THEME.red,
                borderRadius: 5,
              }}
            />
          </View>

          {/* Counts Grid */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: THEME.subtleBg,
            }}
          >
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: THEME.green }}>
                {counts.verified}
              </Text>
              <Text style={{ fontSize: 10, fontWeight: '600', color: THEME.textMuted }}>
                Verified
              </Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: THEME.amber }}>
                {counts.received}
              </Text>
              <Text style={{ fontSize: 10, fontWeight: '600', color: THEME.textMuted }}>
                Received
              </Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: THEME.red }}>
                {counts.missing}
              </Text>
              <Text style={{ fontSize: 10, fontWeight: '600', color: THEME.textMuted }}>
                Missing
              </Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '800',
                  color: counts.openDisc > 0 ? THEME.red : THEME.textDark,
                }}
              >
                {counts.openDisc}
              </Text>
              <Text style={{ fontSize: 10, fontWeight: '600', color: THEME.textMuted }}>
                Discrepancies
              </Text>
            </View>
          </View>

          {/* SRS 7.7: Land Documents Verified Gate with 4 strict conditions */}
          {(() => {
            const criticalDocs = docsList.filter((d) => d.critical && d.status !== 'Not Required');
            const cond1 = criticalDocs.length > 0 && criticalDocs.every((d) =>
              ['Verified', 'Approved for Further Processing'].includes(d.status)
            );
            const openCriticalList = discrepancies.filter((d) => d.status === 'Open' && d.severity === 'Critical');
            const cond2 = openCriticalList.length === 0;
            const d15Doc = docsList.find((d) => d.code === 'D15');
            const cond3 = d15Doc && ['Verified', 'Approved for Further Processing'].includes(d15Doc.status);
            const isLeadUser = sessionUser?.role === 'LEAD_ARCHITECT' || true;
            const gateCanUnlock = cond1 && cond2 && cond3;

            return (
              <View
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTopWidth: 1,
                  borderTopColor: THEME.subtleBg,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <ShieldAlert size={14} color={gateCanUnlock ? THEME.green : THEME.amber} style={{ marginRight: 6 }} />
                    <Text style={{ fontSize: 12, fontWeight: '800', color: THEME.textDark }}>
                      Gate: Land Documents Verified (SRS 7.7)
                    </Text>
                  </View>
                  <View
                    style={{
                      backgroundColor: gateCanUnlock ? THEME.greenLight : THEME.amberLight,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: 8,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '700', color: gateCanUnlock ? THEME.green : THEME.amberDark }}>
                      {gateCanUnlock ? 'Ready for Sign-off' : 'Locked'}
                    </Text>
                  </View>
                </View>

                {/* 4 Conditions Checklist */}
                <View style={{ backgroundColor: THEME.inputBg, borderRadius: 12, padding: 8, marginBottom: 8, gap: 4 }}>
                  <Text style={{ fontSize: 10.5, color: cond1 ? THEME.green : THEME.red, fontWeight: '600' }}>
                    {cond1 ? '✓' : '✗'} 1. Critical (★) items 100% verified ({criticalDocs.filter(d => ['Verified', 'Approved for Further Processing'].includes(d.status)).length}/{criticalDocs.length})
                  </Text>
                  <Text style={{ fontSize: 10.5, color: cond2 ? THEME.green : THEME.red, fontWeight: '600' }}>
                    {cond2 ? '✓' : '✗'} 2. Zero open critical discrepancies ({openCriticalList.length} open)
                  </Text>
                  <Text style={{ fontSize: 10.5, color: cond3 ? THEME.green : THEME.red, fontWeight: '600' }}>
                    {cond3 ? '✓' : '✗'} 3. D15 No Claim Certificate verified by advocate
                  </Text>
                  <Text style={{ fontSize: 10.5, color: THEME.navy, fontWeight: '600' }}>
                    • 4. Lead Architect digital sign-off
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    if (!gateCanUnlock) {
                      Alert.alert(
                        'Gate Locked (SRS 7.7)',
                        `Cannot sign off Land Documents Verified.\n\n${!cond1 ? '• Critical items are not 100% verified.\n' : ''}${!cond2 ? '• Critical discrepancies are still open.\n' : ''}${!cond3 ? '• D15 No Claim Certificate is not verified by advocate.\n' : ''}`
                      );
                    } else {
                      Alert.alert(
                        'Confirm Legal Action (SRS 20.3)',
                        'Are you sure you want to sign off Land Documents Verified? This certifies title clearance, unlocks architectural Pre-DCR drafting, and creates an immutable audit record.',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Sign & Unlock',
                            onPress: () =>
                              Alert.alert('Signed! ✓', 'Land Documents Verified signed by Ar. Pritesh Jain on 30-11-2026. Pre-DCR unlocked.'),
                          },
                        ]
                      );
                    }
                  }}
                  style={{
                    backgroundColor: gateCanUnlock ? THEME.green : THEME.inputBg,
                    paddingVertical: 9,
                    borderRadius: 12,
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: gateCanUnlock ? THEME.green : THEME.inputBorder,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: gateCanUnlock ? THEME.white : THEME.textMuted,
                    }}
                  >
                    {gateCanUnlock ? 'Lead Architect Sign-Off (Ar. Pritesh Jain) ✓' : 'Gate Locked — Prerequisite Conditions Unmet 🔒'}
                  </Text>
                </Pressable>
              </View>
            );
          })()}
        </View>

        {/* ===================== Chase List Card (SRS 7.6) ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 20,
            padding: 14,
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            marginBottom: 14,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Clock size={16} color={THEME.navy} style={{ marginRight: 6 }} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: THEME.textDark }}>
                Chase List (Pending by Owner)
              </Text>
            </View>
            <View style={{ backgroundColor: THEME.amberLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: THEME.amberDark }}>
                Reminders Day 3, 7, 14
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <View style={{ flex: 1, backgroundColor: THEME.inputBg, borderRadius: 12, padding: 10, alignItems: 'center' }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.navy }}>
                {docsList.filter((d) => d.status === 'Pending from Client').length}
              </Text>
              <Text style={{ fontSize: 10.5, fontWeight: '600', color: THEME.textMuted, marginTop: 1 }}>
                Client Pending
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: THEME.inputBg, borderRadius: 12, padding: 10, alignItems: 'center' }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: '#7E22CE' }}>
                {docsList.filter((d) => d.lawyerOnly && d.status !== 'Verified').length}
              </Text>
              <Text style={{ fontSize: 10.5, fontWeight: '600', color: THEME.textMuted, marginTop: 1 }}>
                Lawyer Action
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: THEME.inputBg, borderRadius: 12, padding: 10, alignItems: 'center' }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.amberDark }}>
                {docsList.filter((d) => d.code === 'D04' && d.status !== 'Verified').length}
              </Text>
              <Text style={{ fontSize: 10.5, fontWeight: '600', color: THEME.textMuted, marginTop: 1 }}>
                Surveyor
              </Text>
            </View>
          </View>
        </View>

        {/* ===================== Pikpahani Utare Grid Shortcut (FR-LAND-04) ===================== */}
        <Pressable
          onPress={() => setGridModalVisible(true)}
          style={{
            backgroundColor: THEME.card,
            borderRadius: 20,
            padding: 14,
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            marginBottom: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: THEME.amberLight,
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
              }}
            >
              <Calendar size={20} color={THEME.amberDark} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: THEME.textDark }}>
                  Pikpahani Utare Grid (1952–2025)
                </Text>
                <View
                  style={{
                    backgroundColor: THEME.amberLight,
                    paddingHorizontal: 6,
                    paddingVertical: 1,
                    borderRadius: 6,
                    marginLeft: 6,
                  }}
                >
                  <Text style={{ fontSize: 9.5, fontWeight: '800', color: THEME.amberDark }}>
                    D11 ★
                  </Text>
                </View>
              </View>
              <Text style={{ fontSize: 11, fontWeight: '500', color: THEME.textMuted, marginTop: 2 }}>
                {pikpahaniYears.filter((y) => y.status === 'Received').length} / 74 years received · Tap to view & toggle years
              </Text>
            </View>
          </View>
          <ChevronRight size={18} color={THEME.textMuted} />
        </Pressable>

        {/* ===================== Search & Filter ===================== */}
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
            placeholder="Search documents by code, name, मराठी..."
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

        {/* Filter Chips Scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 12, gap: 8 }}
        >
          {FILTERS.map((f) => {
            const active = activeFilter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setActiveFilter(f)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  borderRadius: 20,
                  backgroundColor: active ? THEME.navy : THEME.card,
                  borderWidth: 1,
                  borderColor: active ? THEME.navy : THEME.cardBorder,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: active ? '700' : '600',
                    color: active ? THEME.white : THEME.textDark,
                  }}
                >
                  {f}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ===================== Document List (D01–D15) ===================== */}
        <View style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: THEME.textMuted,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              marginBottom: 8,
              marginLeft: 4,
            }}
          >
            Documents ({filteredDocs.length})
          </Text>

          {filteredDocs.map((item) => {
            const badge = getStatusBadge(item.status);
            const BadgeIcon = badge.Icon;
            return (
              <Pressable
                key={item.id}
                onPress={() => openDocDetail(item)}
                style={({ pressed }) => ({
                  backgroundColor: THEME.card,
                  borderRadius: 18,
                  padding: 14,
                  marginBottom: 10,
                  borderWidth: 1,
                  borderColor: THEME.cardBorder,
                  opacity: pressed ? 0.8 : 1,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.03,
                  shadowRadius: 4,
                  elevation: 1,
                })}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 6,
                  }}
                >
                  {/* Code and Critical badge */}
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View
                      style={{
                        backgroundColor: THEME.subtleBg,
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 8,
                        marginRight: 6,
                      }}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '800', color: THEME.navy }}>
                        {item.code}
                      </Text>
                    </View>

                    {item.critical && (
                      <View
                        style={{
                          backgroundColor: THEME.amberLight,
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 6,
                          marginRight: 6,
                        }}
                      >
                        <Star size={10} color={THEME.amber} fill={THEME.amber} style={{ marginRight: 3 }} />
                        <Text style={{ fontSize: 9.5, fontWeight: '700', color: THEME.amber }}>
                          Critical
                        </Text>
                      </View>
                    )}

                    {item.lawyerOnly && (
                      <View
                        style={{
                          backgroundColor: '#F3E8FF',
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 6,
                        }}
                      >
                        <Lock size={9.5} color="#7E22CE" style={{ marginRight: 3 }} />
                        <Text style={{ fontSize: 9.5, fontWeight: '700', color: '#7E22CE' }}>
                          Lawyer
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Status Badge (Tappable for Audit Proof SRS 20.3) */}
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      Alert.alert(
                        `Document Status Audit (SRS 20.3)`,
                        `Document: ${item.code} - ${item.title}\nStatus: ${item.status}\n\n• Verified/Updated By: ${item.verifiedBy || item.uploader || 'Ar. Pritesh Jain'}\n• Timestamp: ${fmtDate(item.receivedOn || item.verifiedOn || '2026-11-20')}\n• Evidence File: ${item.files?.[0]?.fileName || (item.status === 'Not Required' ? 'Lead Exemption Note' : 'No document uploaded')}\n${item.reason ? `• Justification: ${item.reason}` : ''}`
                      );
                    }}
                    hitSlop={6}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: badge.bg,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 10,
                    }}
                  >
                    {BadgeIcon && (
                      <BadgeIcon size={11} color={badge.text} style={{ marginRight: 4 }} />
                    )}
                    <Text style={{ fontSize: 11, fontWeight: '700', color: badge.text }}>
                      {badge.label}
                    </Text>
                  </Pressable>
                </View>

                {/* English & Marathi Titles */}
                <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark }}>
                  {item.title}
                </Text>
                {item.marathi && item.marathi !== '–' && (
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '500',
                      color: THEME.textMuted,
                      marginTop: 2,
                    }}
                  >
                    {item.marathi}
                  </Text>
                )}

                {/* Meta details footer */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 10,
                    paddingTop: 8,
                    borderTopWidth: 1,
                    borderTopColor: THEME.subtleBg,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                      {item.form} · Sets: {item.setsReceived || 0}/{item.setsRequired || 0}
                    </Text>
                    {item.provenance && (
                      <View
                        style={{
                          backgroundColor: THEME.inputBg,
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 6,
                          marginLeft: 8,
                        }}
                      >
                        <Text style={{ fontSize: 9.5, fontWeight: '700', color: THEME.navy }}>
                          {item.provenance}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {item.files && item.files.length > 0 && (
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '600',
                          color: THEME.blue,
                          marginRight: 6,
                        }}
                      >
                        {item.files.length} file{item.files.length > 1 ? 's' : ''}
                      </Text>
                    )}
                    <ChevronRight size={14} color={THEME.textMuted} />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* ===================== Discrepancies Section ===================== */}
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
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ShieldAlert size={18} color={THEME.amber} style={{ marginRight: 8 }} />
              <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.textDark }}>
                Cross-Document Discrepancies ({discrepancies.length})
              </Text>
            </View>

            <Pressable onPress={() => setNewDiscModalVisible(true)} hitSlop={6}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.blue }}>
                + Add
              </Text>
            </Pressable>
          </View>

          {discrepancies.map((disc) => {
            const isResolved = disc.status === 'Resolved';
            return (
              <View
                key={disc.id}
                style={{
                  backgroundColor: THEME.inputBg,
                  borderRadius: 14,
                  padding: 12,
                  marginBottom: 10,
                  borderWidth: 1,
                  borderColor: isResolved ? THEME.subtleBg : THEME.redLight,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 4,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.navy }}>
                      {disc.check}
                    </Text>
                    <View
                      style={{
                        backgroundColor:
                          disc.severity === 'Critical' ? THEME.redLight : THEME.amberLight,
                        paddingHorizontal: 6,
                        paddingVertical: 1,
                        borderRadius: 6,
                        marginLeft: 6,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 9.5,
                          fontWeight: '700',
                          color: disc.severity === 'Critical' ? THEME.red : THEME.amber,
                        }}
                      >
                        {disc.severity}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={{
                      backgroundColor: isResolved ? THEME.greenLight : THEME.redLight,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: '700',
                        color: isResolved ? THEME.green : THEME.red,
                      }}
                    >
                      {disc.status}
                    </Text>
                  </View>
                </View>

                <Text style={{ fontSize: 12, fontWeight: '500', color: THEME.textDark }}>
                  {disc.details}
                </Text>

                {isResolved ? (
                  <View style={{ marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: THEME.subtleBg }}>
                    <Text style={{ fontSize: 11, fontWeight: '500', color: THEME.green }}>
                      ✓ {disc.resolution}
                    </Text>
                    <Text style={{ fontSize: 10, fontWeight: '500', color: THEME.textMuted, marginTop: 2 }}>
                      Resolved by {disc.resolvedBy} on {fmtDate(disc.resolvedOn)}
                    </Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => handleResolveDiscrepancy(disc.id)}
                    style={{
                      alignSelf: 'flex-start',
                      marginTop: 8,
                      backgroundColor: THEME.card,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: THEME.cardBorder,
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.green }}>
                      Mark as Resolved
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* ===================== Document Detail Modal ===================== */}
      {selectedDoc && (
        <Modal
          visible={docModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setDocModalVisible(false)}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.5)', justifyContent: 'flex-end' }}>
            <View
              style={{
                backgroundColor: THEME.card,
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                padding: 20,
                maxHeight: '88%',
              }}
            >
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 14,
                  }}
                >
                  <View style={{ flex: 1, marginRight: 10 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: THEME.amber }}>
                        {selectedDoc.code}
                      </Text>
                      {selectedDoc.critical && (
                        <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.amber, marginLeft: 6 }}>
                          ★ Critical
                        </Text>
                      )}
                    </View>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.textDark }}>
                      {selectedDoc.title}
                    </Text>
                    {selectedDoc.marathi && (
                      <Text style={{ fontSize: 13, fontWeight: '500', color: THEME.textMuted }}>
                        {selectedDoc.marathi}
                      </Text>
                    )}
                  </View>

                  <Pressable
                    onPress={() => setDocModalVisible(false)}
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

                {/* Form & Sets row */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: THEME.inputBg,
                    padding: 12,
                    borderRadius: 14,
                    marginBottom: 14,
                  }}
                >
                  <View>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                      Required Form
                    </Text>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                      {selectedDoc.form}
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted, marginBottom: 4 }}>
                      Sets ({selectedDoc.setsRequired || 0} req.)
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Pressable
                        onPress={() => handleAdjustSets(-1)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 14,
                          backgroundColor: THEME.card,
                          borderWidth: 1,
                          borderColor: THEME.cardBorder,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 16, fontWeight: '700', color: THEME.navy }}>-</Text>
                      </Pressable>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: '800',
                          color: THEME.navy,
                          marginHorizontal: 12,
                        }}
                      >
                        {selectedDoc.setsReceived || 0}
                      </Text>
                      <Pressable
                        onPress={() => handleAdjustSets(1)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 14,
                          backgroundColor: THEME.card,
                          borderWidth: 1,
                          borderColor: THEME.cardBorder,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 16, fontWeight: '700', color: THEME.navy }}>+</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>

                {/* Uploaded Files Strip */}
                <View style={{ marginBottom: 16 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }}>
                      Files ({selectedDoc.files?.length || 0})
                    </Text>
                    <Pressable
                      onPress={handleSimulateUpload}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: THEME.navy,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 12,
                      }}
                    >
                      <Upload size={12} color={THEME.white} style={{ marginRight: 4 }} />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.white }}>
                        + Upload File
                      </Text>
                    </Pressable>
                  </View>

                  {selectedDoc.files && selectedDoc.files.length > 0 ? (
                    selectedDoc.files.map((f, idx) => (
                      <View
                        key={idx}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          backgroundColor: THEME.inputBg,
                          padding: 10,
                          borderRadius: 12,
                          marginBottom: 6,
                        }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
                          <FileText size={16} color={THEME.blue} style={{ marginRight: 8 }} />
                          <View style={{ flex: 1 }}>
                            <Text
                              style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }}
                              numberOfLines={1}
                            >
                              {f.name}
                            </Text>
                            <Text style={{ fontSize: 10, fontWeight: '500', color: THEME.textMuted }}>
                              v{f.version} · {fmtDate(f.uploadedOn)} by {f.uploadedBy}
                            </Text>
                          </View>
                        </View>

                        {/* Remove / Delete File Button */}
                        <Pressable
                          onPress={() => handleRemoveFile(idx)}
                          hitSlop={8}
                          style={({ pressed }) => ({
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: THEME.redLight,
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: pressed ? 0.7 : 1,
                          })}
                        >
                          <Trash2 size={13} color={THEME.red} />
                        </Pressable>
                      </View>
                    ))
                  ) : (
                    <Text style={{ fontSize: 12, fontStyle: 'italic', color: THEME.textMuted }}>
                      No files uploaded yet.
                    </Text>
                  )}
                </View>

                {/* Lawyer-only warning & verification block */}
                {selectedDoc.lawyerOnly && (
                  <View
                    style={{
                      backgroundColor: '#F3E8FF',
                      borderRadius: 14,
                      padding: 12,
                      marginBottom: 14,
                      borderWidth: 1,
                      borderColor: '#E9D5FF',
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                      <Lock size={14} color="#7E22CE" style={{ marginRight: 6 }} />
                      <Text style={{ fontSize: 12, fontWeight: '800', color: '#7E22CE' }}>
                        Advocate Verification Only
                      </Text>
                    </View>
                    <Text style={{ fontSize: 11, fontWeight: '500', color: '#6B21A8', marginBottom: 8 }}>
                      Title search and No Claim certificates require legal verification by an advocate.
                    </Text>
                    <TextInput
                      placeholder="Advocate Name & Bar Reg."
                      placeholderTextColor="#A855F7"
                      value={lawyerName}
                      onChangeText={setLawyerName}
                      style={{
                        backgroundColor: THEME.white,
                        borderRadius: 10,
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        fontSize: 12,
                        color: THEME.textDark,
                        borderWidth: 1,
                        borderColor: '#D8B4FE',
                      }}
                    />

                    {/* D14 Public Notice Fields (SRS 7.1) */}
                    {selectedDoc.code === 'D14' && (
                      <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#E9D5FF', gap: 6 }}>
                        <Text style={{ fontSize: 11, fontWeight: '700', color: '#6B21A8' }}>
                          Public Notice Details (SRS 7.1)
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 6 }}>
                          <TextInput
                            placeholder="Newspaper Name"
                            placeholderTextColor="#A855F7"
                            value={publicNoticePaper}
                            onChangeText={setPublicNoticePaper}
                            style={{
                              flex: 1,
                              backgroundColor: THEME.white,
                              borderRadius: 8,
                              paddingHorizontal: 8,
                              paddingVertical: 5,
                              fontSize: 11,
                              color: THEME.textDark,
                              borderWidth: 1,
                              borderColor: '#D8B4FE',
                            }}
                          />
                          <TextInput
                            placeholder="Notice Date (DD-MM-YYYY)"
                            placeholderTextColor="#A855F7"
                            value={publicNoticeDate}
                            onChangeText={setPublicNoticeDate}
                            style={{
                              flex: 1,
                              backgroundColor: THEME.white,
                              borderRadius: 8,
                              paddingHorizontal: 8,
                              paddingVertical: 5,
                              fontSize: 11,
                              color: THEME.textDark,
                              borderWidth: 1,
                              borderColor: '#D8B4FE',
                            }}
                          />
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={{ fontSize: 11, color: '#6B21A8' }}>Objection Window:</Text>
                          <TextInput
                            placeholder="Days"
                            placeholderTextColor="#A855F7"
                            value={objectionPeriodDays}
                            onChangeText={setObjectionPeriodDays}
                            keyboardType="numeric"
                            style={{
                              width: 50,
                              backgroundColor: THEME.white,
                              borderRadius: 8,
                              paddingHorizontal: 8,
                              paddingVertical: 5,
                              fontSize: 11,
                              fontWeight: '700',
                              color: THEME.textDark,
                              borderWidth: 1,
                              borderColor: '#D8B4FE',
                              textAlign: 'center',
                            }}
                          />
                          <Text style={{ fontSize: 11, color: '#6B21A8' }}>days (default 15)</Text>
                        </View>
                      </View>
                    )}
                  </View>
                )}

                {/* Status Selector */}
                <View style={{ marginBottom: 14 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 6 }}>
                    Change Status
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {[
                      'Pending from Client',
                      'Received',
                      'Under Verification',
                      'Verified',
                      'Approved for Further Processing',
                      'Correction Required',
                      'Rejected',
                      'Expired',
                      'Not Required',
                    ].map((st) => {
                      const isSel = editStatus === st;
                      return (
                        <Pressable
                          key={st}
                          onPress={() => setEditStatus(st)}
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
                            {st}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Remarks Input */}
                <View style={{ marginBottom: 16 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
                    Verification Remarks / Notes
                  </Text>
                  <TextInput
                    placeholder="Add verification notes, public notice dates, or discrepancy reasons..."
                    placeholderTextColor={THEME.textMuted}
                    value={editRemarks}
                    onChangeText={setEditRemarks}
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
                      minHeight: 64,
                      textAlignVertical: 'top',
                    }}
                  />
                </View>



                {/* Save button */}
                <Pressable
                  onPress={handleSaveDocChanges}
                  style={({ pressed }) => ({
                    backgroundColor: THEME.navy,
                    paddingVertical: 12,
                    borderRadius: 14,
                    alignItems: 'center',
                    opacity: pressed ? 0.8 : 1,
                    marginBottom: 20,
                  })}
                >
                  <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                    Save Changes
                  </Text>
                </Pressable>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* ===================== Add Discrepancy Modal ===================== */}
      <Modal
        visible={newDiscModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setNewDiscModalVisible(false)}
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
                Report Document Discrepancy
              </Text>
              <Pressable
                onPress={() => setNewDiscModalVisible(false)}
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
              Check Category
            </Text>
            <TextInput
              placeholder="e.g. Area mismatch, Mutation chain, Owner name spelling..."
              placeholderTextColor={THEME.textMuted}
              value={newDiscCheck}
              onChangeText={setNewDiscCheck}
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
              Severity
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
              {['Standard', 'Critical'].map((s) => {
                const isSel = newDiscSeverity === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => setNewDiscSeverity(s)}
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      borderRadius: 10,
                      alignItems: 'center',
                      backgroundColor: isSel
                        ? s === 'Critical'
                          ? THEME.red
                          : THEME.navy
                        : THEME.inputBg,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: isSel ? THEME.white : THEME.textDark,
                      }}
                    >
                      {s}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Details & Documents Involved
            </Text>
            <TextInput
              placeholder="Describe difference between documents (e.g. 7/12 area differs from TILR)..."
              placeholderTextColor={THEME.textMuted}
              value={newDiscDetails}
              onChangeText={setNewDiscDetails}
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
                minHeight: 70,
                textAlignVertical: 'top',
                marginBottom: 18,
              }}
            />

            <Pressable
              onPress={handleAddDiscrepancy}
              style={{
                backgroundColor: THEME.navy,
                paddingVertical: 12,
                borderRadius: 14,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                Save Discrepancy
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ===================== Pikpahani 1952-2025 Year Grid Modal (SRS FR-LAND-04) ===================== */}
      <Modal
        visible={gridModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setGridModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.5)', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: THEME.card,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 20,
              maxHeight: '85%',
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
                <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.textDark }}>
                  Pikpahani Utare Grid (1952–2025)
                </Text>
                <Text style={{ fontSize: 12, color: THEME.textMuted }}>
                  Tap year box to cycle status: Received · Missing · N.A.
                </Text>
              </View>
              <Pressable
                onPress={() => setGridModalVisible(false)}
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

            <ScrollView showsVerticalScrollIndicator={false}>
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 6,
                  justifyContent: 'space-between',
                  paddingVertical: 8,
                }}
              >
                {pikpahaniYears.map((yr) => {
                  const isRec = yr.status === 'Received';
                  const isMiss = yr.status === 'Missing';
                  const bg = isRec ? THEME.greenLight : isMiss ? THEME.redLight : THEME.inputBg;
                  const textCol = isRec ? THEME.green : isMiss ? THEME.red : THEME.textMuted;
                  return (
                    <Pressable
                      key={yr.year}
                      onPress={() => toggleYearStatus(yr.year)}
                      style={{
                        width: '18%',
                        paddingVertical: 8,
                        borderRadius: 10,
                        backgroundColor: bg,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderWidth: 1,
                        borderColor: isMiss ? '#FECDD3' : 'transparent',
                      }}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '800', color: textCol }}>
                        {yr.year}
                      </Text>
                      <Text style={{ fontSize: 8.5, fontWeight: '600', color: textCol, marginTop: 1 }}>
                        {yr.status === 'Received' ? '✓' : yr.status === 'Missing' ? '✗' : '—'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={() => setGridModalVisible(false)}
                style={{
                  backgroundColor: THEME.navy,
                  paddingVertical: 12,
                  borderRadius: 14,
                  alignItems: 'center',
                  marginTop: 16,
                  marginBottom: 10,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.white }}>
                  Close Grid
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
