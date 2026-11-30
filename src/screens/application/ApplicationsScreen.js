// src/screens/application/ApplicationsScreen.js
// STEP 6: Projects List Screen
// Entirely themed with the warm ivory palette (#FAF7F0), crisp white cards,
// sand-tinted inputs, deep navy button, and honey-amber accents.
// Data sourced dynamically from sampleData.js.

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Search,
  Plus,
  X,
  FileText,
  HelpCircle,
  Clock,
  ShieldAlert,
  ArrowUpDown,
  Building,
  MapPin,
  ChevronRight,
  Filter,
} from 'lucide-react-native';

import {
  PROJECTS,
  APPLICATIONS,
  PROJECT_STAGES,
  readiness,
  isUnverified,
  daysUntil,
  getUser,
} from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';

// Stages for horizontal filter chips
const STAGE_FILTERS = ['All', ...PROJECT_STAGES.slice(0, 4), 'Closed'];

const SORTS = [
  { key: 'updated', label: 'Recently updated' },
  { key: 'readiness_asc', label: 'Readiness: Low to High' },
  { key: 'readiness_desc', label: 'Readiness: High to Low' },
  { key: 'deadline', label: 'Nearest deadline' },
];

export default function ApplicationsScreen({ navigation }) {
  const t = useT();

  const [search, setSearch] = useState('');
  const [selectedStage, setSelectedStage] = useState('All');
  const [sortKey, setSortKey] = useState('updated');
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Pre-calculate metadata for each project
  const projectList = useMemo(() => {
    return PROJECTS.map((p) => {
      const pReadiness = readiness(p.id);
      const apps = APPLICATIONS.filter((a) => a.projectId === p.id);
      const openAppsCount = apps.length;

      // Collect queries
      let openQueriesCount = 0;
      let nearestDeadlineDays = null;
      let hasUnverified = false;

      apps.forEach((a) => {
        if (isUnverified(a)) hasUnverified = true;

        (a.queries || []).forEach((q) => {
          if (q.outcome === 'Open') {
            openQueriesCount += 1;
            const du = daysUntil(q.dueOn);
            if (du != null) {
              if (nearestDeadlineDays == null || du < nearestDeadlineDays) {
                nearestDeadlineDays = du;
              }
            }
          }
        });

        if (a.validTo) {
          const du = daysUntil(a.validTo);
          if (du != null && du >= 0 && du <= 30) {
            if (nearestDeadlineDays == null || du < nearestDeadlineDays) {
              nearestDeadlineDays = du;
            }
          }
        }
      });

      // Lead architect initials
      const lead = getUser(p.leadArchitectId);
      const initials = lead
        ? lead.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
        : 'PJ';

      return {
        ...p,
        readinessPct: pReadiness,
        openAppsCount,
        openQueriesCount,
        hasUnverified,
        nearestDeadlineDays,
        leadInitials: initials,
      };
    });
  }, []);

  // Filter & Search Logic
  const filteredProjects = useMemo(() => {
    return projectList
      .filter((p) => {
        // Stage filter
        if (selectedStage !== 'All') {
          if (selectedStage === 'Closed') {
            if (p.stage !== 'Completion' && p.stage !== 'Handover') return false;
          } else if (p.stage !== selectedStage) {
            return false;
          }
        }

        // Search query
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchCode = p.projectCode?.toLowerCase().includes(q);
          const matchName = p.name?.toLowerCase().includes(q);
          const matchGat = p.landIds?.gatNo?.toLowerCase().includes(q);
          const matchSurvey = p.landIds?.surveyNo?.toLowerCase().includes(q);
          const matchVillage = p.village?.toLowerCase().includes(q);
          const matchDeveloper = p.developer?.toLowerCase().includes(q);
          const matchOwner = p.owners?.some((o) => o.partyName?.toLowerCase().includes(q));

          return (
            matchCode ||
            matchName ||
            matchGat ||
            matchSurvey ||
            matchVillage ||
            matchDeveloper ||
            matchOwner
          );
        }

        return true;
      })
      .sort((a, b) => {
        if (sortKey === 'readiness_asc') return a.readinessPct - b.readinessPct;
        if (sortKey === 'readiness_desc') return b.readinessPct - a.readinessPct;
        if (sortKey === 'deadline') {
          return (a.nearestDeadlineDays ?? 999) - (b.nearestDeadlineDays ?? 999);
        }
        // default recently registered/updated
        return b.registeredOn?.localeCompare(a.registeredOn ?? '');
      });
  }, [projectList, selectedStage, search, sortKey]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.bg} />

      {/* 1. HEADER */}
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
          <View>
            <Text style={{ fontSize: 24, fontWeight: '700', color: THEME.textDark }}>
              Projects ({PROJECTS.length})
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 1 }}>
              Active planning & approval register
            </Text>
          </View>

          {/* + New Button */}
          <Pressable
            onPress={() => navigation.navigate('CreateApplication')}
            style={({ pressed }) => ({
              backgroundColor: THEME.navy,
              borderRadius: 20,
              paddingHorizontal: 16,
              paddingVertical: 9,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              elevation: 4,
              shadowColor: THEME.navy,
              shadowOpacity: 0.25,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 3 },
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <Plus size={16} color={THEME.white} strokeWidth={2.5} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.white }}>
              New Project
            </Text>
          </Pressable>
        </View>

        {/* 2. SEARCH BAR */}
        <View
          style={{
            marginTop: 12,
            height: 48,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: THEME.inputBg,
            borderWidth: 1,
            borderColor: THEME.borderInput,
            borderRadius: 16,
            paddingHorizontal: 12,
          }}
        >
          <Search size={18} color={THEME.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search ID, name, Gat / Survey, village..."
            placeholderTextColor="#94A3B8"
            style={{
              flex: 1,
              marginLeft: 8,
              fontSize: 13.5,
              color: THEME.textDark,
              paddingVertical: 0,
            }}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <X size={17} color={THEME.textMuted} />
            </Pressable>
          )}
        </View>

        {/* 3. STAGE FILTERS & SORT */}
        <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center' }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingRight: 8 }}
          >
            {STAGE_FILTERS.map((stg) => {
              const active = selectedStage === stg;
              const count =
                stg === 'All'
                  ? PROJECTS.length
                  : stg === 'Closed'
                  ? PROJECTS.filter((p) => p.stage === 'Completion' || p.stage === 'Handover').length
                  : PROJECTS.filter((p) => p.stage === stg).length;

              return (
                <Pressable
                  key={stg}
                  onPress={() => setSelectedStage(stg)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: active ? THEME.navy : THEME.border,
                    backgroundColor: active ? THEME.navy : THEME.card,
                    gap: 6,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11.5,
                      fontWeight: active ? '700' : '500',
                      color: active ? THEME.white : THEME.textDark,
                    }}
                  >
                    {stg}
                  </Text>
                  <View
                    style={{
                      paddingHorizontal: 6,
                      paddingVertical: 1,
                      borderRadius: 10,
                      backgroundColor: active ? THEME.amber : THEME.inputBg,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9.5,
                        fontWeight: '700',
                        color: active ? THEME.navy : THEME.textMuted,
                      }}
                    >
                      {count}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Sort Button */}
          <Pressable
            onPress={() => setShowSortMenu((v) => !v)}
            hitSlop={6}
            style={{
              height: 32,
              width: 32,
              borderRadius: 16,
              backgroundColor: THEME.inputBg,
              borderWidth: 1,
              borderColor: THEME.borderInput,
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: 4,
            }}
          >
            <ArrowUpDown size={15} color={THEME.navy} />
          </Pressable>
        </View>

        {/* Sort Popup Dropdown */}
        {showSortMenu && (
          <View
            style={{
              marginTop: 10,
              backgroundColor: THEME.card,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: THEME.border,
              padding: 8,
              elevation: 4,
            }}
          >
            {SORTS.map((s) => (
              <Pressable
                key={s.key}
                onPress={() => {
                  setSortKey(s.key);
                  setShowSortMenu(false);
                }}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 10,
                  backgroundColor: sortKey === s.key ? THEME.inputBg : 'transparent',
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: sortKey === s.key ? '700' : '500',
                    color: sortKey === s.key ? THEME.blue : THEME.textDark,
                  }}
                >
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* 4. PROJECTS LIST */}
      <FlatList
        data={filteredProjects}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          // Readiness color: Red below 50, Amber 50-89, Green 90+
          const pct = item.readinessPct;
          const barColor = pct < 50 ? THEME.red : pct < 90 ? THEME.amber : THEME.green;
          const landIdStr = item.landIds?.gatNo
            ? `Gat ${item.landIds.gatNo}`
            : item.landIds?.surveyNo
            ? `Survey ${item.landIds.surveyNo}`
            : item.landIds?.ctsNo
            ? `CTS ${item.landIds.ctsNo}`
            : 'Land record pending';

          return (
            <Pressable
              onPress={() => navigation.navigate('ApplicationDetails', { id: item.id, project: item })}
              style={({ pressed }) => ({
                backgroundColor: THEME.card,
                borderWidth: 1,
                borderColor: THEME.border,
                borderRadius: 22,
                padding: 16,
                marginBottom: 12,
                elevation: 2,
                shadowColor: '#14213D',
                shadowOpacity: 0.05,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 3 },
                opacity: pressed ? 0.92 : 1,
              })}
            >
              {/* Row 1: Project ID & Stage Badge */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text
                  style={{
                    fontSize: 11.5,
                    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
                    fontWeight: '700',
                    color: THEME.blue,
                    letterSpacing: 0.5,
                  }}
                >
                  {item.projectCode}
                </Text>

                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 3,
                    borderRadius: 12,
                    backgroundColor: THEME.inputBg,
                    borderWidth: 1,
                    borderColor: THEME.borderInput,
                  }}
                >
                  <Text style={{ fontSize: 10.5, fontWeight: '700', color: THEME.navy }}>
                    {item.stage}
                  </Text>
                </View>
              </View>

              {/* Row 2: Project Name */}
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  color: THEME.textDark,
                  marginTop: 6,
                  lineHeight: 22,
                }}
              >
                {item.name}
              </Text>

              {/* Row 3: Client, Village & Land Number */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
                <Text style={{ fontSize: 11.5, color: THEME.textMuted }}>
                  {item.developer || item.owners?.[0]?.partyName}
                </Text>
                <Text style={{ fontSize: 11, color: THEME.borderInput, marginHorizontal: 6 }}>•</Text>
                <Text style={{ fontSize: 11.5, color: THEME.textMuted }}>
                  {item.village}, {item.taluka}
                </Text>
                <Text style={{ fontSize: 11, color: THEME.borderInput, marginHorizontal: 6 }}>•</Text>
                <Text style={{ fontSize: 11.5, fontWeight: '600', color: THEME.textDark }}>
                  {landIdStr}
                </Text>
              </View>

              {/* Readiness Progress Bar */}
              <View style={{ marginTop: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.textMuted }}>
                    Land Documents Readiness
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: barColor }}>
                    {pct}%
                  </Text>
                </View>
                <View
                  style={{
                    height: 5,
                    width: '100%',
                    backgroundColor: THEME.inputBg,
                    borderRadius: 3,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      height: '100%',
                      width: `${pct}%`,
                      backgroundColor: barColor,
                      borderRadius: 3,
                    }}
                  />
                </View>
              </View>

              {/* Bottom Row: Badges, Deadlines, Lead Initials */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 14,
                  paddingTop: 10,
                  borderTopWidth: 1,
                  borderTopColor: '#F1F5F9',
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1 }}>
                  {/* Open Apps Count */}
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: THEME.inputBg,
                      paddingHorizontal: 7,
                      paddingVertical: 3,
                      borderRadius: 8,
                      gap: 4,
                    }}
                  >
                    <FileText size={12} color={THEME.blue} />
                    <Text style={{ fontSize: 10.5, fontWeight: '700', color: THEME.navy }}>
                      {item.openAppsCount}
                    </Text>
                  </View>

                  {/* Open Queries Count */}
                  {item.openQueriesCount > 0 && (
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: THEME.redLight,
                        paddingHorizontal: 7,
                        paddingVertical: 3,
                        borderRadius: 8,
                        gap: 3,
                      }}
                    >
                      <HelpCircle size={12} color={THEME.red} />
                      <Text style={{ fontSize: 10.5, fontWeight: '700', color: THEME.red }}>
                        {item.openQueriesCount}
                      </Text>
                    </View>
                  )}

                  {/* Unverified Badge */}
                  {item.hasUnverified && (
                    <View
                      style={{
                        backgroundColor: THEME.amberLight,
                        paddingHorizontal: 7,
                        paddingVertical: 3,
                        borderRadius: 8,
                      }}
                    >
                      <Text style={{ fontSize: 10, fontWeight: '700', color: THEME.amberDark }}>
                        ⚠ Unverified
                      </Text>
                    </View>
                  )}

                  {/* Deadline Info */}
                  {item.nearestDeadlineDays != null && (
                    <Text style={{ fontSize: 10.5, fontWeight: '600', color: THEME.textMuted }}>
                      {item.nearestDeadlineDays === 0
                        ? 'Due today'
                        : `in ${item.nearestDeadlineDays}d`}
                    </Text>
                  )}
                </View>

                {/* Lead Architect Initials Avatar */}
                <View
                  style={{
                    height: 26,
                    width: 26,
                    borderRadius: 13,
                    backgroundColor: THEME.navy,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginLeft: 8,
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: '700', color: THEME.white }}>
                    {item.leadInitials}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 48 }}>
            <Building size={40} color={THEME.border} />
            <Text style={{ fontSize: 15, fontWeight: '600', color: THEME.textDark, marginTop: 12 }}>
              No projects match your search
            </Text>
            <Text style={{ fontSize: 12, color: THEME.textMuted, marginTop: 4, textAlign: 'center' }}>
              Try searching by project ID, Gat number, or village name
            </Text>
            <Pressable
              onPress={() => {
                setSearch('');
                setSelectedStage('All');
              }}
              style={{
                marginTop: 16,
                backgroundColor: THEME.card,
                borderWidth: 1,
                borderColor: THEME.border,
                borderRadius: 16,
                paddingHorizontal: 14,
                paddingVertical: 8,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.blue }}>
                Clear Filters
              </Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}
