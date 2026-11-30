// src/screens/application/create/StepLocation.js
// Step 7.2: Location & Land IDs with Duplicate Warning check
// Theme: Warm Ivory & Sand

import React, { useMemo } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { MapPin, Hash, AlertTriangle, Layers, UserCheck } from 'lucide-react-native';
import { THEME } from '../../../constants/theme';
import { PROJECTS } from '../../../data/sampleData';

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

function Field({ label, Icon, value, onChangeText, placeholder, keyboardType, hint }) {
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
      </View>
      {!!hint && (
        <Text style={{ marginTop: 4, fontSize: 11, color: THEME.textMuted }}>{hint}</Text>
      )}
    </View>
  );
}

export default function StepLocation({ form, updateForm }) {
  // Check duplicate Gat & Village against existing projects
  const duplicateMatch = useMemo(() => {
    if (!form.gatNo?.trim() || !form.village?.trim()) return null;
    const g = form.gatNo.trim().toLowerCase();
    const v = form.village.trim().toLowerCase();

    return PROJECTS.find((p) => {
      const matchGat = p.landIds?.gatNo?.toLowerCase() === g;
      const matchVil = p.village?.toLowerCase() === v;
      return matchGat && matchVil;
    });
  }, [form.gatNo, form.village]);

  return (
    <View>
      {/* Duplicate Gat Warning Banner */}
      {duplicateMatch && (
        <View
          style={{
            marginTop: 10,
            backgroundColor: THEME.amberLight,
            borderWidth: 1.5,
            borderColor: THEME.amber,
            borderRadius: 20,
            padding: 14,
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 10,
          }}
        >
          <AlertTriangle size={22} color={THEME.amberDark} style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.amberDark }}>
              Duplicate Land Record Warning
            </Text>
            <Text style={{ fontSize: 12, color: '#92400E', marginTop: 2, lineHeight: 18 }}>
              Gat {form.gatNo}, {form.village} is already registered under{' '}
              <Text style={{ fontWeight: '700' }}>{duplicateMatch.projectCode}</Text> (
              {duplicateMatch.name}).
            </Text>
            <Text style={{ fontSize: 11, color: THEME.amberDark, marginTop: 4, fontWeight: '600' }}>
              ✓ You can still proceed if this is a separate wing or sub-plot.
            </Text>
          </View>
        </View>
      )}

      {/* Administrative Boundaries */}
      <Section title="Administrative Location" subtitle="District, Taluka and Village">
        <Field
          label="District"
          Icon={MapPin}
          value={form.district}
          onChangeText={(v) => updateForm({ district: v })}
          placeholder="e.g. Palghar"
          hint="Code PLG will be used in Project ID"
        />

        <Field
          label="Taluka"
          Icon={MapPin}
          value={form.taluka}
          onChangeText={(v) => {
            const updates = { taluka: v };
            // Auto-suggest planning authority from taluka (SRS 6.2: Vasai -> VVCMC)
            if (v.toLowerCase().includes('vasai')) updates.planningAuthorityId = 'a1';
            updateForm(updates);
          }}
          placeholder="e.g. Vasai (Auto-suggests VVCMC)"
        />

        <Field
          label="Ward / Prabhag (Optional)"
          Icon={MapPin}
          value={form.ward}
          onChangeText={(v) => updateForm({ ward: v })}
          placeholder="e.g. Prabhag Samiti G (Vasai East)"
        />

        <Field
          label="Village / Mouje"
          Icon={MapPin}
          value={form.village}
          onChangeText={(v) => updateForm({ village: v })}
          placeholder="e.g. Gokhivare or Virar"
          hint="Try 'Gokhivare' with Gat 112/2 to test duplicate warning"
        />

        <Field
          label="Detailed Site Address"
          Icon={MapPin}
          value={form.siteAddress}
          onChangeText={(v) => updateForm({ siteAddress: v })}
          placeholder="e.g. Near Gokhivare Industrial Area, Vasai East"
        />

        <Field
          label="PIN Code"
          Icon={Hash}
          value={form.pinCode}
          onChangeText={(v) => updateForm({ pinCode: v })}
          placeholder="e.g. 401208 (6-digit PIN)"
          keyboardType="numeric"
        />
      </Section>

      {/* Land Survey Identifiers */}
      <Section title="Land Numbers" subtitle="Gat, Survey, Hissa and CTS">
        <Field
          label="Gat Number"
          Icon={Hash}
          value={form.gatNo}
          onChangeText={(v) => updateForm({ gatNo: v })}
          placeholder="e.g. 112/2"
        />

        <Field
          label="Survey / Hissa Number"
          Icon={Layers}
          value={form.surveyNo}
          onChangeText={(v) => updateForm({ surveyNo: v })}
          placeholder="e.g. Survey 45, Hissa 1"
        />

        <Field
          label="CTS Number"
          Icon={Hash}
          value={form.ctsNo}
          onChangeText={(v) => updateForm({ ctsNo: v })}
          placeholder="e.g. CTS 2211 (for City Survey)"
        />

        <Field
          label="7/12 Holder Name"
          Icon={UserCheck}
          value={form.holderName}
          onChangeText={(v) => updateForm({ holderName: v })}
          placeholder="Name exactly as on 7/12 extract"
        />
      </Section>
    </View>
  );
}
