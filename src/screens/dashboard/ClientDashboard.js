import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Linking,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Building2,
  FileText,
  Upload,
  Phone,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Languages,
} from 'lucide-react-native';

import {
  PROJECTS,
  USERS,
  LAND_DOCUMENTS,
  APPLICATIONS,
  TIMELINE,
  fmtDate,
  readiness,
  getProject,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';
import LanguageToggle from '../../components/LanguageToggle';

export default function ClientDashboard({ navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);

  // Default to Mrs. Kavita Rane (u6) and her project Rane Residency (p2)
  const clientUser = useMemo(() => {
    return USERS.find((u) => u.id === sessionUser?.id) || USERS.find((u) => u.id === 'u6');
  }, [sessionUser]);

  const project = useMemo(() => {
    const pId = clientUser?.projectIds?.[0] || 'p2';
    return getProject(pId) || PROJECTS[1];
  }, [clientUser]);

  const leadArchitect = useMemo(() => {
    return USERS.find((u) => u.id === project.leadArchitectId) || USERS[0];
  }, [project]);

  // Documents for this client project
  const clientDocs = useMemo(() => {
    return LAND_DOCUMENTS.filter((d) => d.projectId === project.id);
  }, [project.id]);

  const pendingDocs = useMemo(() => {
    return clientDocs.filter((d) =>
      ['Pending from Client', 'Missing'].includes(d.status)
    );
  }, [clientDocs]);

  const receivedDocs = useMemo(() => {
    return clientDocs.filter((d) =>
      ['Received', 'Under Verification', 'Verified'].includes(d.status)
    );
  }, [clientDocs]);

  // Active Applications for this project
  const projectApps = useMemo(() => {
    return APPLICATIONS.filter((a) => a.projectId === project.id);
  }, [project.id]);

  // Project Timeline
  const recentTimeline = useMemo(() => {
    return TIMELINE.filter((t) => t.projectId === project.id).slice(0, 4);
  }, [project.id]);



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
            Client Portal · {project.projectCode}
          </Text>
          <Text style={{ fontSize: 19, fontWeight: '800', color: THEME.textDark }}>
            {clientUser.name}
          </Text>
        </View>

        <LanguageToggle />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ===================== Project Card ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 16,
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            marginBottom: 14,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Building2 size={16} color={THEME.navy} style={{ marginRight: 6 }} />
            <Text style={{ fontSize: 15, fontWeight: '800', color: THEME.navy }}>
              {project.name}
            </Text>
          </View>
          <Text style={{ fontSize: 12, fontWeight: '500', color: THEME.textMuted }}>
            {project.address}
          </Text>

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
            <View>
              <Text style={{ fontSize: 10.5, fontWeight: '600', color: THEME.textMuted }}>
                Lead Architect
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark }}>
                {leadArchitect.name}
              </Text>
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 10.5, fontWeight: '600', color: THEME.textMuted }}>
                Project Stage
              </Text>
              <View
                style={{
                  backgroundColor: THEME.blueLight,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 8,
                  marginTop: 2,
                }}
              >
                <Text style={{ fontSize: 10.5, fontWeight: '700', color: THEME.blue }}>
                  {project.stage}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ===================== Documents We Need Card ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 16,
            borderWidth: 1,
            borderColor: pendingDocs.length > 0 ? THEME.amberLight : THEME.cardBorder,
            marginBottom: 14,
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
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <AlertCircle
                size={18}
                color={pendingDocs.length > 0 ? THEME.amber : THEME.green}
                style={{ marginRight: 8 }}
              />
              <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.textDark }}>
                Documents Needed From You
              </Text>
            </View>

            <View
              style={{
                backgroundColor: pendingDocs.length > 0 ? THEME.amberLight : THEME.greenLight,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: pendingDocs.length > 0 ? THEME.amber : THEME.green,
                }}
              >
                {pendingDocs.length} Pending
              </Text>
            </View>
          </View>

          {pendingDocs.length === 0 ? (
            <Text style={{ fontSize: 12, color: THEME.green, fontWeight: '600' }}>
              ✓ All requested client documents have been submitted!
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {pendingDocs.slice(0, 4).map((doc) => (
                <View
                  key={doc.id}
                  style={{
                    backgroundColor: THEME.inputBg,
                    borderRadius: 12,
                    padding: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={{ fontSize: 12.5, fontWeight: '700', color: THEME.textDark }}>
                      {doc.title}
                    </Text>
                    {doc.marathi && (
                      <Text style={{ fontSize: 11, color: THEME.textMuted }}>
                        {doc.marathi}
                      </Text>
                    )}
                  </View>
                  <View
                    style={{
                      backgroundColor: THEME.redLight,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 6,
                    }}
                  >
                    <Text style={{ fontSize: 9.5, fontWeight: '700', color: THEME.red }}>
                      Pending
                    </Text>
                  </View>
                </View>
              ))}

              <Pressable
                onPress={() => navigation.navigate('ClientDocs')}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: THEME.navy,
                  borderRadius: 12,
                  paddingVertical: 10,
                  marginTop: 6,
                }}
              >
                <Upload size={14} color={THEME.white} style={{ marginRight: 6 }} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.white }}>
                  Upload Documents Now
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* ===================== Plain-Language Progress Card ===================== */}
        <View
          style={{
            backgroundColor: THEME.card,
            borderRadius: 22,
            padding: 16,
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            marginBottom: 14,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Clock size={16} color={THEME.blue} style={{ marginRight: 6 }} />
            <Text style={{ fontSize: 14, fontWeight: '800', color: THEME.textDark }}>
              Approval Status
            </Text>
          </View>

          <View
            style={{
              backgroundColor: THEME.inputBg,
              borderRadius: 14,
              padding: 12,
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.navy }}>
              Municipal Scrutiny in Progress
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '500', color: THEME.textDark, marginTop: 4, lineHeight: 18 }}>
              Your building plan proposal is currently under technical scrutiny at Vasai-Virar Municipal Corporation. All submissions are actively tracked by our team.
            </Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('ClientStatus')}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.blue }}>
              View full application timeline
            </Text>
            <ChevronRight size={14} color={THEME.blue} />
          </Pressable>
        </View>



        {/* ===================== Recent Project Milestones ===================== */}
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
            Recent Milestones
          </Text>

          {recentTimeline.map((item, index) => (
            <View
              key={item.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 8,
                borderTopWidth: index === 0 ? 0 : 1,
                borderTopColor: THEME.subtleBg,
              }}
            >
              <CheckCircle2 size={16} color={THEME.green} style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.textDark }}>
                  {item.text}
                </Text>
                <Text style={{ fontSize: 10, color: THEME.textMuted, marginTop: 1 }}>
                  {fmtDate(item.at)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
