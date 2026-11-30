// src/screens/client/ClientStatusScreen.js
// STEP 14.2: Client Application Status Screen (SRS 11 & 16.8)
// Warm ivory (#FAF7F0), crisp white cards, sand inputs, navy accents.
//
// Key Features:
// 1. Shows plain-language status cards for all statutory applications of the client's project.
// 2. Clear progress steps with explanations (e.g. Scrutiny in progress, Approved, Query answered).
// 3. Official municipal order and acknowledgment details.

import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building,
  FileCheck2,
  Calendar,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react-native';

import {
  PROJECTS,
  USERS,
  APPLICATIONS,
  AUTHORITIES,
  fmtDate,
  getProject,
  getAuthority,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';

export default function ClientStatusScreen({ navigation }) {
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

  const projectApps = useMemo(() => {
    // Show applications of this project or benchmark project
    const apps = APPLICATIONS.filter((a) => a.projectId === project.id);
    return apps.length > 0 ? apps : APPLICATIONS.filter((a) => a.projectId === 'p1');
  }, [project.id]);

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
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.amber, textTransform: 'uppercase' }}>
            {project.projectCode} · STATUS
          </Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}>
            Approval Tracker
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {projectApps.map((app) => {
          const auth = getAuthority(app.authorityId);
          const isApproved = app.status === 'Approved';
          const isScrutiny = app.status === 'Under Government Scrutiny';
          const isQuery = app.status === 'Query Raised';

          return (
            <View
              key={app.id}
              style={{
                backgroundColor: THEME.card,
                borderRadius: 22,
                padding: 16,
                marginBottom: 14,
                borderWidth: 1,
                borderColor: THEME.cardBorder,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.04,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              {/* Top tag & status */}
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
                    backgroundColor: THEME.blueLight,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 8,
                  }}
                >
                  <Text style={{ fontSize: 10.5, fontWeight: '800', color: THEME.blue }}>
                    {auth?.short || 'VVCMC'}
                  </Text>
                </View>

                <View
                  style={{
                    backgroundColor: isApproved
                      ? THEME.greenLight
                      : isScrutiny
                      ? THEME.blueLight
                      : THEME.amberLight,
                    paddingHorizontal: 10,
                    paddingVertical: 3,
                    borderRadius: 12,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: isApproved
                        ? THEME.green
                        : isScrutiny
                        ? THEME.blue
                        : THEME.amber,
                    }}
                  >
                    {isApproved ? 'Approved ✓' : isScrutiny ? 'In Scrutiny' : app.status}
                  </Text>
                </View>
              </View>

              <Text style={{ fontSize: 15, fontWeight: '800', color: THEME.textDark }}>
                {app.permission}
              </Text>

              {/* Explanatory summary */}
              <View
                style={{
                  backgroundColor: THEME.inputBg,
                  borderRadius: 12,
                  padding: 10,
                  marginTop: 10,
                  marginBottom: 10,
                }}
              >
                <Text style={{ fontSize: 11.5, color: THEME.textDark, lineHeight: 17 }}>
                  {isApproved
                    ? `Sanction order ${app.orderNo || ''} issued on ${fmtDate(app.approvedOn)}. Project clear for next stage.`
                    : isScrutiny
                    ? `File reference ${app.govRefNo} is under scrutiny at ${auth?.short}. Our team visited the department on ${fmtDate(app.lastVerifiedOn)}.`
                    : `Application proposal prepared and filed under ref ${app.govRefNo}.`}
                </Text>
              </View>

              {/* History / Key Dates */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 8,
                  borderTopWidth: 1,
                  borderTopColor: THEME.subtleBg,
                }}
              >
                <Text style={{ fontSize: 11, color: THEME.textMuted }}>
                  Submitted: {app.submittedOn ? fmtDate(app.submittedOn) : 'In progress'}
                </Text>
                <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.navy }}>
                  Verified: {fmtDate(app.lastVerifiedOn)}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
