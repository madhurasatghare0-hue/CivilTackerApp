// src/screens/vault/VaultScreen.js
// STEP 10: Document Vault Screen (SRS 8 & 16.4)
// Warm ivory palette (#FAF7F0), crisp white cards, sand pills, deep navy buttons.
//
// Features:
// 1. Project Picker (All projects vs specific project) & Search across all files
// 2. Provenance Filter Chips: All · ENTERED · CLIENT · CERTIFIED · SUBMITTED · ISSUED
// 3. Recent Files Horizontal Carousel (quick preview / access)
// 4. 20-Folder Grid (01 to 20) with live file count badges
// 5. Folder Detail Modal / View:
//    - Lists files inside folder with version badges (v1, v2, v3), file size, uploader, provenance tag
//    - Tapping a file opens File Detail / Versions Sheet
// 6. + Upload Action (pick file, target folder, provenance, version notes)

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
  FolderLock,
  Search,
  Folder,
  FileText,
  Upload,
  ChevronRight,
  X,
  Filter,
  Clock,
  User,
  HardDrive,
  Check,
  Building,
  Plus,
  Eye,
  Download,
  Tag,
  ArrowLeft,
} from 'lucide-react-native';

import {
  PROJECTS,
  VAULT_FOLDERS,
  VAULT_FILES,
  fmtDate,
  getUser,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';

const PROVENANCES = ['ALL', 'ENTERED', 'CLIENT', 'CERTIFIED', 'SUBMITTED', 'ISSUED'];

// Visual color tokens for provenance badges
const PROVENANCE_STYLES = {
  ENTERED: { bg: '#E2E8F0', text: '#475569', label: 'Entered' },
  CLIENT: { bg: '#DBEAFE', text: '#1D4ED8', label: 'Client' },
  CERTIFIED: { bg: '#F3E8FF', text: '#7E22CE', label: 'Certified' },
  SUBMITTED: { bg: THEME.amberLight, text: THEME.amber, label: 'Submitted' },
  ISSUED: { bg: THEME.greenLight, text: THEME.green, label: 'Issued' },
};

export default function VaultScreen({ route, navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);

  // Active Project Filter (All vs specific project)
  const initialProjectId = route.params?.projectId || 'all';
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId);

  // Search & Provenance filters
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProvenance, setActiveProvenance] = useState('ALL');

  // Vault Files State (editable for file uploads)
  const [vaultFiles, setVaultFiles] = useState(VAULT_FILES);

  // Selected folder for modal viewing
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [folderModalVisible, setFolderModalVisible] = useState(false);

  // File detail & version modal
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileDetailVisible, setFileDetailVisible] = useState(false);

  // Upload modal
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploadTargetFolder, setUploadTargetFolder] = useState('05');
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadProvenance, setUploadProvenance] = useState('ENTERED');
  const [uploadTargetProject, setUploadTargetProject] = useState(
    selectedProjectId === 'all' ? 'p1' : selectedProjectId
  );

  // Filter files by Project, Search query, and Provenance
  const filteredFiles = useMemo(() => {
    return vaultFiles.filter((f) => {
      if (selectedProjectId !== 'all' && f.projectId !== selectedProjectId) return false;
      if (activeProvenance !== 'ALL' && f.provenance !== activeProvenance) return false;
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase();
        const matchesName = f.name.toLowerCase().includes(q);
        const folder = VAULT_FOLDERS.find((vf) => vf.no === f.folder);
        const matchesFolder = folder && folder.name.toLowerCase().includes(q);
        return matchesName || matchesFolder;
      }
      return true;
    });
  }, [vaultFiles, selectedProjectId, activeProvenance, searchQuery]);

  // Counts per folder
  const folderCounts = useMemo(() => {
    const counts = {};
    VAULT_FOLDERS.forEach((f) => {
      counts[f.no] = vaultFiles.filter((vf) => {
        const matchesProj = selectedProjectId === 'all' || vf.projectId === selectedProjectId;
        return matchesProj && vf.folder === f.no;
      }).length;
    });
    return counts;
  }, [vaultFiles, selectedProjectId]);

  // Total storage estimate
  const totalKb = useMemo(() => {
    return filteredFiles.reduce((acc, f) => acc + (f.sizeKb || 200), 0);
  }, [filteredFiles]);

  // Recent files (latest 5)
  const recentFiles = useMemo(() => {
    return [...vaultFiles]
      .filter((f) => selectedProjectId === 'all' || f.projectId === selectedProjectId)
      .sort((a, b) => new Date(b.uploadedOn) - new Date(a.uploadedOn))
      .slice(0, 6);
  }, [vaultFiles, selectedProjectId]);

  // Open folder modal
  const handleOpenFolder = (folder) => {
    setSelectedFolder(folder);
    setFolderModalVisible(true);
  };

  // Open file details modal
  const handleOpenFileDetail = (file) => {
    setSelectedFile(file);
    setFileDetailVisible(true);
  };

  // Upload handler
  const handleSaveUpload = () => {
    if (!uploadFileName.trim()) {
      Alert.alert('Required', 'Please enter a valid file name.');
      return;
    }

    const newFile = {
      id: `vf_${Date.now()}`,
      projectId: uploadTargetProject,
      folder: uploadTargetFolder,
      name: uploadFileName.trim().endsWith('.pdf')
        ? uploadFileName.trim()
        : `${uploadFileName.trim()}.pdf`,
      version: 1,
      provenance: uploadProvenance,
      uploadedBy: sessionUser?.name || 'Ar. Madhura',
      uploadedOn: new Date().toISOString().split('T')[0],
      sizeKb: Math.floor(Math.random() * 2500) + 300,
    };

    setVaultFiles((prev) => [newFile, ...prev]);
    setUploadModalVisible(false);
    setUploadFileName('');
    Alert.alert('Success', `Uploaded ${newFile.name} to Folder ${uploadTargetFolder}.`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />

      {/* ===================== Top Header ===================== */}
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
            <FolderLock size={20} color={THEME.navy} />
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
              Document Vault (SRS 8)
            </Text>
            <Text
              style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}
              numberOfLines={1}
            >
              20 Fixed Standard Folders
            </Text>
          </View>
        </View>

        {/* Upload Action */}
        <Pressable
          onPress={() => setUploadModalVisible(true)}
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
          <Upload size={14} color={THEME.white} style={{ marginRight: 5 }} />
          <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.white }}>
            + Upload
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ===================== Project Picker Strip ===================== */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.textMuted, marginBottom: 6, marginLeft: 2 }}>
            SELECT PROJECT SCOPE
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
                All Projects ({PROJECTS.length})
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

        {/* ===================== Global File Search ===================== */}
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
            placeholder="Search files across all folders..."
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

        {/* ===================== Provenance Filter Chips ===================== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 14, gap: 8 }}
        >
          {PROVENANCES.map((prov) => {
            const isSel = activeProvenance === prov;
            const styleMeta = prov === 'ALL' ? null : PROVENANCE_STYLES[prov];
            return (
              <Pressable
                key={prov}
                onPress={() => setActiveProvenance(prov)}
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
                  {prov === 'ALL' ? 'All Provenance' : styleMeta?.label || prov}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ===================== Recent Files Horizontal Carousel ===================== */}
        {recentFiles.length > 0 && !searchQuery && (
          <View style={{ marginBottom: 18 }}>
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
                Recent Files
              </Text>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.navy }}>
                {(totalKb / 1024).toFixed(1)} MB total
              </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {recentFiles.map((file) => {
                const prov = PROVENANCE_STYLES[file.provenance] || PROVENANCE_STYLES.ENTERED;
                return (
                  <Pressable
                    key={file.id}
                    onPress={() => handleOpenFileDetail(file)}
                    style={({ pressed }) => ({
                      width: 170,
                      backgroundColor: THEME.card,
                      borderRadius: 16,
                      padding: 12,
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
                        alignItems: 'center',
                        marginBottom: 8,
                      }}
                    >
                      <View
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          backgroundColor: THEME.subtleBg,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <FileText size={16} color={THEME.navy} />
                      </View>
                      <View
                        style={{
                          backgroundColor: prov.bg,
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 6,
                        }}
                      >
                        <Text style={{ fontSize: 9, fontWeight: '700', color: prov.text }}>
                          {prov.label}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, height: 32 }}
                      numberOfLines={2}
                    >
                      {file.name}
                    </Text>

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 8,
                        paddingTop: 6,
                        borderTopWidth: 1,
                        borderTopColor: THEME.subtleBg,
                      }}
                    >
                      <Text style={{ fontSize: 10, fontWeight: '600', color: THEME.amber }}>
                        v{file.version}
                      </Text>
                      <Text style={{ fontSize: 9.5, fontWeight: '500', color: THEME.textMuted }}>
                        {fmtDate(file.uploadedOn)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* ===================== Search Results (if search active) ===================== */}
        {searchQuery.trim().length > 0 ? (
          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '700',
                color: THEME.textMuted,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                marginBottom: 8,
              }}
            >
              Search Results ({filteredFiles.length})
            </Text>

            {filteredFiles.map((file) => {
              const prov = PROVENANCE_STYLES[file.provenance] || PROVENANCE_STYLES.ENTERED;
              const fFolder = VAULT_FOLDERS.find((f) => f.no === file.folder);
              return (
                <Pressable
                  key={file.id}
                  onPress={() => handleOpenFileDetail(file)}
                  style={{
                    backgroundColor: THEME.card,
                    borderRadius: 16,
                    padding: 12,
                    marginBottom: 8,
                    borderWidth: 1,
                    borderColor: THEME.cardBorder,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
                    <FileText size={18} color={THEME.navy} style={{ marginRight: 10 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }} numberOfLines={1}>
                        {file.name}
                      </Text>
                      <Text style={{ fontSize: 11, fontWeight: '500', color: THEME.textMuted }}>
                        {file.folder}. {fFolder?.name} · v{file.version} · {fmtDate(file.uploadedOn)}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      Alert.alert(
                        'Document Provenance & Audit (SRS 20.3)',
                        `File: ${file.name}\nProvenance: ${file.provenance}\nVersion: v${file.version}\n\n• Uploaded By: ${file.uploadedBy}\n• Date: ${fmtDate(file.uploadedOn)}\n• Hash check: Available with backend (FR-DOC-01)\n• Folder: ${file.folder}. ${fFolder?.name}`
                      );
                    }}
                    hitSlop={6}
                    style={{
                      backgroundColor: prov.bg,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 8,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '700', color: prov.text }}>
                      {prov.label}
                    </Text>
                  </Pressable>
                </Pressable>
              );
            })}
          </View>
        ) : (
          /* ===================== 20 Folders Grid ===================== */
          <View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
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
                Standard Folders (20)
              </Text>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                {vaultFiles.length} Total Files
              </Text>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {VAULT_FOLDERS.map((folder) => {
                const count = folderCounts[folder.no] || 0;
                return (
                  <Pressable
                    key={folder.no}
                    onPress={() => handleOpenFolder(folder)}
                    style={({ pressed }) => ({
                      width: '48.5%',
                      backgroundColor: THEME.card,
                      borderRadius: 18,
                      padding: 14,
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
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 12,
                          backgroundColor: count > 0 ? THEME.amberLight : THEME.subtleBg,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Folder
                          size={18}
                          color={count > 0 ? THEME.amber : THEME.textMuted}
                          fill={count > 0 ? THEME.amberLight : 'transparent'}
                        />
                      </View>

                      {/* Folder Number */}
                      <Text style={{ fontSize: 13, fontWeight: '800', color: THEME.textMuted }}>
                        {folder.no}
                      </Text>
                    </View>

                    <Text
                      style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark, height: 36 }}
                      numberOfLines={2}
                    >
                      {folder.name}
                    </Text>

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
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: count > 0 ? THEME.navy : THEME.textMuted,
                        }}
                      >
                        {count} file{count === 1 ? '' : 's'}
                      </Text>
                      <ChevronRight size={14} color={THEME.textMuted} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      {/* ===================== Folder Detail Modal ===================== */}
      {selectedFolder && (
        <Modal
          visible={folderModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setFolderModalVisible(false)}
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
              {/* Header */}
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
                    FOLDER {selectedFolder.no}
                  </Text>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}>
                    {selectedFolder.name}
                  </Text>
                </View>

                <Pressable
                  onPress={() => setFolderModalVisible(false)}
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

              {/* Quick Folder Upload Shortcut */}
              <Pressable
                onPress={() => {
                  setUploadTargetFolder(selectedFolder.no);
                  setFolderModalVisible(false);
                  setUploadModalVisible(true);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: THEME.inputBg,
                  borderWidth: 1,
                  borderColor: THEME.inputBorder,
                  borderRadius: 14,
                  paddingVertical: 10,
                  marginBottom: 14,
                }}
              >
                <Upload size={14} color={THEME.navy} style={{ marginRight: 6 }} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.navy }}>
                  Upload to this Folder
                </Text>
              </Pressable>

              {/* Folder Files List */}
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                {vaultFiles.filter(
                  (f) =>
                    f.folder === selectedFolder.no &&
                    (selectedProjectId === 'all' || f.projectId === selectedProjectId)
                ).length === 0 ? (
                  <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                    <Folder size={40} color={THEME.textMuted} style={{ marginBottom: 10 }} />
                    <Text style={{ fontSize: 14, fontWeight: '600', color: THEME.textMuted }}>
                      No files in this folder yet.
                    </Text>
                  </View>
                ) : (
                  vaultFiles
                    .filter(
                      (f) =>
                        f.folder === selectedFolder.no &&
                        (selectedProjectId === 'all' || f.projectId === selectedProjectId)
                    )
                    .map((file) => {
                      const prov = PROVENANCE_STYLES[file.provenance] || PROVENANCE_STYLES.ENTERED;
                      return (
                        <Pressable
                          key={file.id}
                          onPress={() => {
                            setFolderModalVisible(false);
                            handleOpenFileDetail(file);
                          }}
                          style={{
                            backgroundColor: THEME.inputBg,
                            borderRadius: 14,
                            padding: 12,
                            marginBottom: 10,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
                            <FileText size={18} color={THEME.navy} style={{ marginRight: 10 }} />
                            <View style={{ flex: 1 }}>
                              <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }} numberOfLines={1}>
                                {file.name}
                              </Text>
                              <Text style={{ fontSize: 10.5, fontWeight: '500', color: THEME.textMuted }}>
                                v{file.version} · {fmtDate(file.uploadedOn)} by {file.uploadedBy}
                              </Text>
                            </View>
                          </View>

                          <Pressable
                            onPress={(e) => {
                              e.stopPropagation();
                              Alert.alert(
                                'Document Provenance & Audit (SRS 20.3)',
                                `File: ${file.name}\nProvenance: ${file.provenance}\nVersion: v${file.version}\n\n• Uploaded By: ${file.uploadedBy}\n• Date: ${fmtDate(file.uploadedOn)}\n• Hash check: Available with backend (FR-DOC-01)\n• Folder: ${file.folder}. ${selectedFolder?.name}`
                              );
                            }}
                            hitSlop={6}
                            style={{
                              backgroundColor: prov.bg,
                              paddingHorizontal: 8,
                              paddingVertical: 3,
                              borderRadius: 8,
                            }}
                          >
                            <Text style={{ fontSize: 10, fontWeight: '700', color: prov.text }}>
                              {prov.label}
                            </Text>
                          </Pressable>
                        </Pressable>
                      );
                    })
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* ===================== File Detail / Versions Modal ===================== */}
      {selectedFile && (
        <Modal
          visible={fileDetailVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setFileDetailVisible(false)}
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
                    FILE DETAILS
                  </Text>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.textDark }} numberOfLines={2}>
                    {selectedFile.name}
                  </Text>
                </View>

                <Pressable
                  onPress={() => setFileDetailVisible(false)}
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

              {/* Meta Grid */}
              <View
                style={{
                  backgroundColor: THEME.inputBg,
                  borderRadius: 14,
                  padding: 12,
                  marginBottom: 16,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>Version</Text>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: THEME.navy }}>
                    v{selectedFile.version}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>Provenance</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.navy }}>
                    {selectedFile.provenance}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>Uploaded On</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }}>
                    {fmtDate(selectedFile.uploadedOn)}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>Uploaded By</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }}>
                    {selectedFile.uploadedBy}
                  </Text>
                </View>
              </View>

              {/* Actions */}
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
                <Pressable
                  onPress={() => Alert.alert('Preview', `Opening ${selectedFile.name}...`)}
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: THEME.inputBg,
                    paddingVertical: 12,
                    borderRadius: 14,
                  }}
                >
                  <Eye size={16} color={THEME.navy} style={{ marginRight: 6 }} />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.navy }}>Preview</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    // Bump version simulation
                    setVaultFiles((prev) =>
                      prev.map((f) =>
                        f.id === selectedFile.id ? { ...f, version: f.version + 1 } : f
                      )
                    );
                    setSelectedFile((prev) => ({ ...prev, version: prev.version + 1 }));
                    Alert.alert('Version Uploaded', `New version v${selectedFile.version + 1} registered.`);
                  }}
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: THEME.navy,
                    paddingVertical: 12,
                    borderRadius: 14,
                  }}
                >
                  <Upload size={16} color={THEME.white} style={{ marginRight: 6 }} />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.white }}>+ New Version</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ===================== Upload Modal ===================== */}
      <Modal
        visible={uploadModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setUploadModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.5)', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: THEME.card,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 20,
              maxHeight: '90%',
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
              <Text style={{ fontSize: 17, fontWeight: '800', color: THEME.textDark }}>
                Upload File to Vault
              </Text>
              <Pressable
                onPress={() => setUploadModalVisible(false)}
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
              {/* File Name */}
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
                Document Name / Title
              </Text>
              <TextInput
                placeholder="e.g. AR-PL-002 First Floor Plan R1.pdf"
                placeholderTextColor={THEME.textMuted}
                value={uploadFileName}
                onChangeText={setUploadFileName}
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

              {/* Target Folder Selector */}
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
                Target Folder (1 to 20)
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingBottom: 12 }}
              >
                {VAULT_FOLDERS.map((f) => {
                  const isSel = uploadTargetFolder === f.no;
                  return (
                    <Pressable
                      key={f.no}
                      onPress={() => setUploadTargetFolder(f.no)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 7,
                        borderRadius: 12,
                        backgroundColor: isSel ? THEME.navy : THEME.inputBg,
                        borderWidth: 1,
                        borderColor: isSel ? THEME.navy : THEME.inputBorder,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: isSel ? '700' : '600',
                          color: isSel ? THEME.white : THEME.textDark,
                        }}
                      >
                        {f.no}. {f.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Provenance Selector */}
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
                Provenance Tag
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                {['ENTERED', 'CLIENT', 'CERTIFIED', 'SUBMITTED', 'ISSUED'].map((p) => {
                  const isSel = uploadProvenance === p;
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setUploadProvenance(p)}
                      style={{
                        paddingHorizontal: 12,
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
                          fontWeight: isSel ? '700' : '600',
                          color: isSel ? THEME.white : THEME.textDark,
                        }}
                      >
                        {p}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Target Project */}
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
                Target Project
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingBottom: 18 }}
              >
                {PROJECTS.map((p) => {
                  const isSel = uploadTargetProject === p.id;
                  return (
                    <Pressable
                      key={p.id}
                      onPress={() => setUploadTargetProject(p.id)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 7,
                        borderRadius: 12,
                        backgroundColor: isSel ? THEME.navy : THEME.inputBg,
                        borderWidth: 1,
                        borderColor: isSel ? THEME.navy : THEME.inputBorder,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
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

              <Pressable
                onPress={handleSaveUpload}
                style={{
                  backgroundColor: THEME.navy,
                  paddingVertical: 13,
                  borderRadius: 14,
                  alignItems: 'center',
                  marginBottom: 16,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                  Confirm & Upload
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
