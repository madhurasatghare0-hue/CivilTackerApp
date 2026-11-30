// src/screens/client/ClientUploadScreen.js
// STEP 14.1: Client Document Upload Screen (SRS 11 & 16.8)
// Warm ivory (#FAF7F0), crisp white cards, sand inputs, navy buttons.
//
// Key Features:
// 1. Shows checklist of documents requested from the client (e.g. 7/12, Aadhaar/PAN, Ferfar).
// 2. Direct document uploader:
//    - Select file (PDF/Image)
//    - Automatically stamps provenance as 'CLIENT'
//    - Marks document status as 'Received' / 'Under Verification'
// 3. View already uploaded client documents with option to delete/replace.

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  Trash2,
  X,
  Building,
  Check,
  AlertCircle,
} from 'lucide-react-native';

import {
  PROJECTS,
  USERS,
  LAND_DOCUMENTS,
  fmtDate,
  getProject,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';

export default function ClientUploadScreen({ navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);

  // Client user (defaults to Mrs. Kavita Rane)
  const clientUser = useMemo(() => {
    return USERS.find((u) => u.id === sessionUser?.id) || USERS.find((u) => u.id === 'u6');
  }, [sessionUser]);

  const project = useMemo(() => {
    const pId = clientUser?.projectIds?.[0] || 'p2';
    return getProject(pId) || PROJECTS[1];
  }, [clientUser]);

  // Local state for documents
  const [docs, setDocs] = useState(() => {
    return LAND_DOCUMENTS.filter((d) => d.projectId === project.id);
  });

  // Upload handler for a specific document
  const handleSimulateClientUpload = (docId, docTitle) => {
    const newFile = {
      name: `${docTitle.replace(/[^a-zA-Z0-9]/g, '_')}_ClientScan.pdf`,
      version: 1,
      uploadedOn: new Date().toISOString().split('T')[0],
      uploadedBy: clientUser.name,
    };

    setDocs((prev) =>
      prev.map((d) => {
        if (d.id === docId) {
          const files = [...(d.files || []), newFile];
          return {
            ...d,
            files,
            status: 'Received',
            provenance: 'CLIENT',
            receivedOn: new Date().toISOString().split('T')[0],
            setsReceived: Math.max(1, d.setsReceived || 1),
          };
        }
        return d;
      })
    );

    Alert.alert('Upload Successful', `${newFile.name} uploaded and tagged as CLIENT document.`);
  };

  // Remove uploaded file
  const handleRemoveClientFile = (docId, fileIdx) => {
    setDocs((prev) =>
      prev.map((d) => {
        if (d.id === docId) {
          const updatedFiles = (d.files || []).filter((_, i) => i !== fileIdx);
          return {
            ...d,
            files: updatedFiles,
            status: updatedFiles.length === 0 ? 'Pending from Client' : d.status,
          };
        }
        return d;
      })
    );
  };

  const pendingCount = docs.filter((d) => ['Pending from Client', 'Missing'].includes(d.status)).length;
  const uploadedCount = docs.filter((d) => ['Received', 'Under Verification', 'Verified'].includes(d.status)).length;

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
            <Upload size={20} color={THEME.navy} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.amber, textTransform: 'uppercase' }}>
              {project.name}
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}>
              My Document Uploads
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress summary card */}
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
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.textMuted, textTransform: 'uppercase' }}>
                DOCUMENTS STATUS
              </Text>
              <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.navy, marginTop: 2 }}>
                {uploadedCount} Uploaded · {pendingCount} Pending
              </Text>
            </View>

            <View
              style={{
                backgroundColor: pendingCount === 0 ? THEME.greenLight : THEME.amberLight,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 11.5,
                  fontWeight: '700',
                  color: pendingCount === 0 ? THEME.green : THEME.amber,
                }}
              >
                {pendingCount === 0 ? 'All Completed' : `${pendingCount} Remaining`}
              </Text>
            </View>
          </View>
        </View>

        {/* Documents List */}
        <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textMuted, textTransform: 'uppercase', marginBottom: 8, marginLeft: 2 }}>
          Checklist ({docs.length})
        </Text>

        {docs.map((item) => {
          const isUploaded = ['Received', 'Under Verification', 'Verified'].includes(item.status);
          return (
            <View
              key={item.id}
              style={{
                backgroundColor: THEME.card,
                borderRadius: 20,
                padding: 16,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: isUploaded ? THEME.cardBorder : '#FED7AA',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.03,
                shadowRadius: 6,
                elevation: 1,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.textDark }}>
                    {item.title}
                  </Text>
                  {item.marathi && item.marathi !== '–' && (
                    <Text style={{ fontSize: 12, fontWeight: '500', color: THEME.textMuted, marginTop: 1 }}>
                      {item.marathi}
                    </Text>
                  )}
                </View>

                <View
                  style={{
                    backgroundColor: isUploaded ? THEME.greenLight : THEME.redLight,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10.5,
                      fontWeight: '700',
                      color: isUploaded ? THEME.green : THEME.red,
                    }}
                  >
                    {isUploaded ? 'Uploaded ✓' : 'Required'}
                  </Text>
                </View>
              </View>

              <Text style={{ fontSize: 11, color: THEME.textMuted, marginBottom: 10 }}>
                Format: {item.form}
              </Text>

              {/* Uploaded Files Strip */}
              {item.files && item.files.length > 0 && (
                <View style={{ marginBottom: 10, gap: 6 }}>
                  {item.files.map((file, fIdx) => (
                    <View
                      key={fIdx}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: THEME.inputBg,
                        borderRadius: 10,
                        padding: 8,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 6 }}>
                        <FileText size={15} color={THEME.blue} style={{ marginRight: 6 }} />
                        <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.textDark, flex: 1 }} numberOfLines={1}>
                          {file.name}
                        </Text>
                      </View>

                      <Pressable
                        onPress={() => handleRemoveClientFile(item.id, fIdx)}
                        hitSlop={8}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 13,
                          backgroundColor: THEME.redLight,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Trash2 size={12} color={THEME.red} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              {/* Upload Action */}
              <Pressable
                onPress={() => handleSimulateClientUpload(item.id, item.title)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isUploaded ? THEME.inputBg : THEME.navy,
                  borderRadius: 12,
                  paddingVertical: 10,
                  opacity: pressed ? 0.8 : 1,
                  borderWidth: isUploaded ? 1 : 0,
                  borderColor: THEME.inputBorder,
                })}
              >
                <Upload size={14} color={isUploaded ? THEME.navy : THEME.white} style={{ marginRight: 6 }} />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: isUploaded ? THEME.navy : THEME.white,
                  }}
                >
                  {isUploaded ? '+ Upload Another Copy' : 'Upload Document'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
