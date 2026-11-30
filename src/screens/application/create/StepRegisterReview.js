// src/screens/application/create/StepRegisterReview.js
// Step 7.5: Project Registration Review & Summary
// Theme: Warm Ivory & Sand

import React from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  Building2,
  MapPin,
  Users,
  Layers,
  FolderOpen,
  FileCheck,
  CheckCircle2,
  Pencil,
  Sparkles,
} from 'lucide-react-native';
import { THEME } from '../../../constants/theme';
import { AUTHORITIES, USERS } from '../../../data/sampleData';

function SummaryCard({ title, icon: Icon, onEdit, children }) {
  return (
    <View
      style={{
        marginTop: 14,
        backgroundColor: THEME.card,
        borderWidth: 1,
        borderColor: THEME.border,
        borderRadius: 24,
        padding: 16,
        elevation: 2,
        shadowColor: '#14213D',
        shadowOpacity: 0.04,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
          paddingBottom: 8,
          borderBottomWidth: 1,
          borderBottomColor: '#F1F5F9',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon size={17} color={THEME.blue} />
          <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.textDark }}>
            {title}
          </Text>
        </View>
        <Pressable
          onPress={onEdit}
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
        >
          <Pencil size={13} color={THEME.blue} />
          <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.blue }}>
            Edit
          </Text>
        </Pressable>
      </View>
      <View>{children}</View>
    </View>
  );
}

function Row({ label, value }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
      <Text style={{ fontSize: 12, color: THEME.textMuted }}>{label}</Text>
      <Text style={{ fontSize: 12.5, fontWeight: '600', color: THEME.textDark, textAlign: 'right' }}>
        {value || '—'}
      </Text>
    </View>
  );
}

export default function StepRegisterReview({ form, nextProjectId, onEditStep }) {
  const auth = AUTHORITIES.find((a) => a.id === form.planningAuthorityId) || AUTHORITIES[0];

  return (
    <View>
      {/* Generated Project ID Highlight Card */}
      <View
        style={{
          marginTop: 10,
          backgroundColor: THEME.inputBg,
          borderWidth: 1.5,
          borderColor: THEME.amber,
          borderRadius: 24,
          padding: 18,
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.amberDark, letterSpacing: 1.5, textTransform: 'uppercase' }}>
          GENERATED PROJECT IDENTIFIER
        </Text>
        <Text
          style={{
            fontSize: 26,
            fontWeight: '800',
            color: THEME.navy,
            letterSpacing: 1,
            marginTop: 4,
          }}
        >
          {nextProjectId}
        </Text>
        <Text style={{ fontSize: 11.5, color: THEME.textMuted, marginTop: 4, textAlign: 'center' }}>
          Format: Firm · Year · District · Sequence
        </Text>
      </View>

      {/* Auto Creation Banner */}
      <View
        style={{
          marginTop: 12,
          backgroundColor: THEME.card,
          borderWidth: 1,
          borderColor: THEME.border,
          borderRadius: 20,
          padding: 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <View
          style={{
            height: 38,
            width: 38,
            borderRadius: 19,
            backgroundColor: THEME.blueLight,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FolderOpen size={18} color={THEME.blue} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12.5, fontWeight: '700', color: THEME.textDark }}>
            Automated Project Provisioning
          </Text>
          <Text style={{ fontSize: 11, color: THEME.textMuted, marginTop: 1 }}>
            • 20 Document Vault folders will be generated{'\n'}
            • 15-item Marathi Land Checklist will be assigned
          </Text>
        </View>
      </View>

      {/* 1. Basics Summary */}
      <SummaryCard title="Project Basics" icon={Building2} onEdit={() => onEditStep(0)}>
        <Row label="Name" value={form.projectName} />
        <Row label="Type" value={form.projectType} />
        <Row label="Planning Authority" value={auth.name} />
        <Row label="Plot Area" value={form.plotArea ? `${form.plotArea} sq.m` : ''} />
        <Row label="Proposed Built-up" value={form.builtUpArea ? `${form.builtUpArea} sq.m` : ''} />
      </SummaryCard>

      {/* 2. Location Summary */}
      <SummaryCard title="Location & Land IDs" icon={MapPin} onEdit={() => onEditStep(1)}>
        <Row label="District & Taluka" value={`${form.district || 'Palghar'}, ${form.taluka || 'Vasai'}`} />
        <Row label="Village / Mouje" value={form.village} />
        <Row label="Gat Number" value={form.gatNo} />
        <Row label="Survey / Hissa" value={form.surveyNo} />
        <Row label="7/12 Holder" value={form.holderName} />
      </SummaryCard>

      {/* 3. Parties Summary */}
      <SummaryCard title="Key Parties & Consultants" icon={Users} onEdit={() => onEditStep(2)}>
        <Row label="Client / Owner" value={form.clientName} />
        <Row label="Client Mobile" value={form.clientMobile} />
        <Row label="Developer" value={form.developerName} />
        <Row label="Legal Advisor" value={form.lawyerName} />
        <Row label="Structural Engineer" value={form.structuralEngineer} />
      </SummaryCard>

      {/* 4. Structure Summary */}
      <SummaryCard title="Structure & Clearances" icon={Layers} onEdit={() => onEditStep(3)}>
        <Row label="Floors" value={form.floors} />
        <Row label="Height" value={form.heightM ? `${form.heightM} meters` : ''} />
        <Row label="Building / Wings" value={form.buildingName} />
        <Row
          label="Permissions to Draft"
          value={Object.entries(form.suggestedPermissions || {})
            .filter(([_, v]) => v)
            .map(([k]) => k.toUpperCase())
            .join(', ') || 'BPMS'}
        />
      </SummaryCard>
    </View>
  );
}
