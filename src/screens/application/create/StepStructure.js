// src/screens/application/create/StepStructure.js
// Step 7.4: Structure & Pre-Suggested Statutory Permissions
// Theme: Warm Ivory & Sand

import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { Building2, Layers, Ruler, CheckSquare, Square, ShieldAlert, Flame, TreePine, Factory, Plane } from 'lucide-react-native';
import { THEME } from '../../../constants/theme';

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

function Field({ label, Icon, value, onChangeText, placeholder, keyboardType, suffix }) {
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
    </View>
  );
}

export default function StepStructure({ form, updateForm }) {
  const permissions = form.suggestedPermissions || {
    bpms: true,
    fire: Number(form.heightM || 0) > 15,
    tree: true,
    mpcb: form.projectType === 'Industrial',
    aai: false,
  };

  const togglePermission = (key) => {
    updateForm({
      suggestedPermissions: {
        ...permissions,
        [key]: !permissions[key],
      },
    });
  };

  return (
    <View>
      {/* 1. Structural Parameters */}
      <Section title="Building & Wings" subtitle="Physical dimensions & configuration">
        <Field
          label="Building / Wing Name"
          Icon={Building2}
          value={form.buildingName}
          onChangeText={(v) => updateForm({ buildingName: v })}
          placeholder="e.g. Main Building - Wing A & B"
        />

        <Field
          label="Number of Floors"
          Icon={Layers}
          value={form.floors}
          onChangeText={(v) => updateForm({ floors: v })}
          placeholder="e.g. 7 (G+6)"
          keyboardType="numeric"
        />

        <Field
          label="Total Height"
          Icon={Ruler}
          value={form.heightM}
          onChangeText={(v) => {
            updateForm({
              heightM: v,
              suggestedPermissions: {
                ...permissions,
                fire: Number(v || 0) > 15,
              },
            });
          }}
          placeholder="e.g. 24"
          keyboardType="numeric"
          suffix="meters"
        />

        <Field
          label="Proposed Built-up Area"
          Icon={Ruler}
          value={form.builtUpArea}
          onChangeText={(v) => updateForm({ builtUpArea: v })}
          placeholder="e.g. 9800"
          keyboardType="numeric"
          suffix="sq.m"
        />
      </Section>

      {/* 2. Statutory Permissions List (Pre-suggested based on rules) */}
      <Section
        title="Suggested Statutory Permissions"
        subtitle="Auto-configured by rule engine (can be adjusted)"
      >
        {/* Building Permission + CC */}
        <Pressable
          onPress={() => togglePermission('bpms')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: '#F1F5F9',
          }}
        >
          {permissions.bpms ? (
            <CheckSquare size={20} color={THEME.blue} />
          ) : (
            <Square size={20} color={THEME.textMuted} />
          )}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
              Building Permission + Commencement Certificate (CC)
            </Text>
            <Text style={{ fontSize: 11, color: THEME.textMuted }}>
              Mandatory via BPMS (Planning Authority)
            </Text>
          </View>
        </Pressable>

        {/* Fire NOC */}
        <Pressable
          onPress={() => togglePermission('fire')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: '#F1F5F9',
          }}
        >
          {permissions.fire ? (
            <CheckSquare size={20} color={THEME.blue} />
          ) : (
            <Square size={20} color={THEME.textMuted} />
          )}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Flame size={14} color="#EA580C" />
              <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                Fire Department NOC (Provisional)
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: THEME.textMuted }}>
              {Number(form.heightM || 0) > 15
                ? 'Height > 15m (Statutory fire requirement)'
                : 'Fire authority clearance'}
            </Text>
          </View>
        </Pressable>

        {/* Tree NOC */}
        <Pressable
          onPress={() => togglePermission('tree')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: '#F1F5F9',
          }}
        >
          {permissions.tree ? (
            <CheckSquare size={20} color={THEME.blue} />
          ) : (
            <Square size={20} color={THEME.textMuted} />
          )}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <TreePine size={14} color={THEME.green} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                Tree Authority Permission
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: THEME.textMuted }}>
              Plot clearance and tree preservation certificate
            </Text>
          </View>
        </Pressable>

        {/* MPCB Consent */}
        <Pressable
          onPress={() => togglePermission('mpcb')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: '#F1F5F9',
          }}
        >
          {permissions.mpcb ? (
            <CheckSquare size={20} color={THEME.blue} />
          ) : (
            <Square size={20} color={THEME.textMuted} />
          )}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Factory size={14} color={THEME.amberDark} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                Consent to Establish (MPCB)
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: THEME.textMuted }}>
              {form.projectType === 'Industrial'
                ? 'Auto-selected for Industrial projects'
                : 'Pollution Control Board Clearance'}
            </Text>
          </View>
        </Pressable>

        {/* AAI Height NOC */}
        <Pressable
          onPress={() => togglePermission('aai')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 10,
          }}
        >
          {permissions.aai ? (
            <CheckSquare size={20} color={THEME.blue} />
          ) : (
            <Square size={20} color={THEME.textMuted} />
          )}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Plane size={14} color={THEME.blue} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                Height Clearance NOC (AAI - NOCAS)
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: THEME.textMuted }}>
              Only required if within airport funnel zone
            </Text>
          </View>
        </Pressable>
      </Section>
    </View>
  );
}
