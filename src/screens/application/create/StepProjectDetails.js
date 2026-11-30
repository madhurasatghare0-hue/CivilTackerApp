import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import {
  Building2,
  Ruler,
  Landmark,
  User,
  Users,
} from 'lucide-react-native';

import { THEME } from '../../../constants/theme';
import { AUTHORITIES, USERS } from '../../../data/sampleData';

const PROJECT_TYPES = [
  'Residential',
  'Commercial',
  'Industrial',
  'Mixed Use',
  'Institutional',
  'Redevelopment',
  'Layout',
  'Other',
];

function Section({ title, subtitle, children }) {
  return (
    <View
      style={{
        marginTop: 14,
        backgroundColor: THEME.card,
        borderWidth: 1,
        borderColor: THEME.border,
        borderRadius: 24,
        padding: 18,
        elevation: 2,
        shadowColor: '#14213D',
        shadowOpacity: 0.04,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
      }}
    >
      <Text style={{ fontSize: 16, fontWeight: '700', color: THEME.textDark }}>{title}</Text>
      {!!subtitle && (
        <Text style={{ fontSize: 12, color: THEME.textSubtle, marginTop: 2, marginBottom: 4 }}>
          {subtitle}
        </Text>
      )}
      <View style={{ marginTop: 6 }}>{children}</View>
    </View>
  );
}

function Field({ label, Icon, value, onChangeText, placeholder, keyboardType, suffix, hint }) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={{ marginBottom: 6, fontSize: 13, fontWeight: '600', color: THEME.textDark }}>
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          borderRadius: 16,
          borderWidth: 1,
          borderColor: THEME.borderInput,
          backgroundColor: THEME.inputBg,
          paddingHorizontal: 14,
          alignItems: 'center',
          height: 52,
        }}
      >
        <Icon size={18} color={THEME.textMuted} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          keyboardType={keyboardType}
          style={{
            flex: 1,
            marginLeft: 10,
            fontSize: 14,
            color: THEME.textDark,
            paddingVertical: 0,
          }}
        />
        {!!suffix && (
          <Text style={{ marginLeft: 6, fontSize: 12, color: THEME.textMuted }}>{suffix}</Text>
        )}
      </View>
      {!!hint && (
        <Text style={{ marginTop: 4, fontSize: 11, color: THEME.textMuted }}>{hint}</Text>
      )}
    </View>
  );
}

export default function StepProjectDetails({ form, updateForm }) {
  const leadArchitects = USERS.filter((u) => u.role === 'LEAD_ARCHITECT');
  const teamMembers = USERS.filter((u) => u.role === 'ARCHITECT_TEAM' && u.active);

  const selectedTeam = form.teamUserIds || [];

  const toggleTeamUser = (id) => {
    if (selectedTeam.includes(id)) {
      updateForm({ teamUserIds: selectedTeam.filter((x) => x !== id) });
    } else {
      updateForm({ teamUserIds: [...selectedTeam, id] });
    }
  };

  return (
    <View>
      {/* 1. Project Identification */}
      <Section title="Project Identification" subtitle="Name, category & planning authority">
        <Field
          label="Project Name"
          Icon={Building2}
          value={form.projectName}
          onChangeText={(v) => updateForm({ projectName: v })}
          placeholder="e.g. Shree Heights G+6"
        />

        {/* Project Type Chips */}
        <Text style={{ marginTop: 14, marginBottom: 8, fontSize: 13, fontWeight: '600', color: THEME.textDark }}>
          Building Type
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {PROJECT_TYPES.map((type) => {
            const active = form.projectType === type;
            return (
              <Pressable
                key={type}
                onPress={() => updateForm({ projectType: type })}
                style={{
                  paddingHorizontal: 13,
                  paddingVertical: 7,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: active ? THEME.navy : THEME.borderInput,
                  backgroundColor: active ? THEME.navy : THEME.inputBg,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: active ? '700' : '500',
                    color: active ? THEME.white : THEME.textDark,
                  }}
                >
                  {type}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Authority Selection */}
        <Text style={{ marginTop: 14, marginBottom: 8, fontSize: 13, fontWeight: '600', color: THEME.textDark }}>
          Planning Authority
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {AUTHORITIES.map((auth) => {
            const active = (form.planningAuthorityId || 'a1') === auth.id;
            return (
              <Pressable
                key={auth.id}
                onPress={() => updateForm({ planningAuthorityId: auth.id })}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: active ? THEME.blue : THEME.borderInput,
                  backgroundColor: active ? '#E3EDF9' : THEME.inputBg,
                }}
              >
                <Text
                  style={{
                    fontSize: 11.5,
                    fontWeight: active ? '700' : '500',
                    color: active ? THEME.navy : THEME.textDark,
                  }}
                >
                  {auth.short} ({auth.name.split(' ')[0]})
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Field
          label="Plot Area (in sq.m)"
          Icon={Ruler}
          value={form.plotArea}
          onChangeText={(v) => updateForm({ plotArea: v })}
          placeholder="e.g. 4050"
          keyboardType="numeric"
          suffix="sq.m"
        />

        {/* Live Area Conversions (SRS 6.2: 1 sq m = 10.7639 sq ft, 1 guntha = 101.17 sq m, 1 ha = 10,000 sq m) */}
        {!!Number(form.plotArea) && (
          <View
            style={{
              backgroundColor: THEME.inputBg,
              borderRadius: 14,
              padding: 10,
              marginTop: 6,
              borderWidth: 1,
              borderColor: THEME.borderInput,
              flexDirection: 'row',
              justifyContent: 'space-around',
            }}
          >
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.navy }}>
                {(Number(form.plotArea) * 10.7639).toLocaleString('en-IN', { maximumFractionDigits: 1 })} sq.ft
              </Text>
              <Text style={{ fontSize: 9.5, color: THEME.textMuted }}>Square Feet</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.navy }}>
                {(Number(form.plotArea) / 101.17).toFixed(2)} guntha
              </Text>
              <Text style={{ fontSize: 9.5, color: THEME.textMuted }}>Guntha</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.navy }}>
                {(Number(form.plotArea) / 10000).toFixed(3)} ha
              </Text>
              <Text style={{ fontSize: 9.5, color: THEME.textMuted }}>Hectare</Text>
            </View>
          </View>
        )}

        <Field
          label="Proposed Built-up Area"
          Icon={Ruler}
          value={form.builtUpArea}
          onChangeText={(v) => updateForm({ builtUpArea: v })}
          placeholder="e.g. 9800"
          keyboardType="numeric"
          suffix="sq.m"
        />

        {/* Commercials & Timeline Fields (SRS 6.2) */}
        <Field
          label="Estimated Project Cost (₹)"
          Icon={Landmark}
          value={form.estimatedCost}
          onChangeText={(v) => updateForm({ estimatedCost: v })}
          placeholder="e.g. 18400000 (₹1.84 Cr)"
          keyboardType="numeric"
        />

        <Field
          label="Architect Fee Basis"
          Icon={Landmark}
          value={form.feeBasis}
          onChangeText={(v) => updateForm({ feeBasis: v })}
          placeholder="e.g. 3.5% of Cost / ₹150 per sq.m"
        />

        <Field
          label="Enquiry & Target Dates"
          Icon={Building2}
          value={form.projectDates}
          onChangeText={(v) => updateForm({ projectDates: v })}
          placeholder="Enquiry: 27-11-2026, Start: 01-01-2027"
        />
      </Section>

      {/* 2. Team Assignment */}
      <Section title="Assigned Team" subtitle="Lead architect and liaison officers">
        <Text style={{ marginBottom: 8, fontSize: 13, fontWeight: '600', color: THEME.textDark }}>
          Lead Architect (Approver)
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {leadArchitects.map((la) => (
            <View
              key={la.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 14,
                backgroundColor: THEME.inputBg,
                borderWidth: 1,
                borderColor: THEME.borderInput,
                gap: 6,
              }}
            >
              <User size={15} color={THEME.blue} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.navy }}>
                {la.name}
              </Text>
            </View>
          ))}
        </View>

        <Text style={{ marginBottom: 8, fontSize: 13, fontWeight: '600', color: THEME.textDark }}>
          Team Members
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {teamMembers.map((tm) => {
            const active = selectedTeam.includes(tm.id);
            return (
              <Pressable
                key={tm.id}
                onPress={() => toggleTeamUser(tm.id)}
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 7,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: active ? THEME.blue : THEME.borderInput,
                  backgroundColor: active ? '#E3EDF9' : THEME.inputBg,
                }}
              >
                <Text
                  style={{
                    fontSize: 11.5,
                    fontWeight: active ? '700' : '500',
                    color: active ? THEME.navy : THEME.textMuted,
                  }}
                >
                  {tm.name} ({tm.designation.split(' ')[0]})
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>
    </View>
  );
}
