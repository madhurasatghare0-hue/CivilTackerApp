// src/screens/application/create/StepParties.js
// Step 7.3: Parties (Owner, Developer, POA, Client Login, Lawyer, Surveyor)
// Theme: Warm Ivory & Sand

import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { User, Phone, Mail, Plus, Trash2, Shield, Scale, HardHat, Building2 } from 'lucide-react-native';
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

function InputBox({ Icon, value, onChangeText, placeholder, keyboardType }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: THEME.borderInput,
        backgroundColor: THEME.inputBg,
        paddingHorizontal: 14,
        alignItems: 'center',
        height: 50,
        marginBottom: 8,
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
  );
}

export default function StepParties({ form, updateForm }) {
  const owners = form.owners || [{ partyName: '', sharePct: '100' }];

  const updateOwner = (index, patch) => {
    const next = [...owners];
    next[index] = { ...next[index], ...patch };
    updateForm({ owners: next });
  };

  const addOwner = () => {
    updateForm({ owners: [...owners, { partyName: '', sharePct: '' }] });
  };

  const removeOwner = (index) => {
    if (owners.length <= 1) return;
    updateForm({ owners: owners.filter((_, i) => i !== index) });
  };

  return (
    <View>
      {/* 1. Owners */}
      <Section title="Land Owners" subtitle="Owners listed on 7/12 extract">
        {owners.map((owner, idx) => (
          <View
            key={idx}
            style={{
              backgroundColor: THEME.inputBg,
              borderRadius: 18,
              padding: 12,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: THEME.borderInput,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.navy }}>
                Owner #{idx + 1}
              </Text>
              {owners.length > 1 && (
                <Pressable onPress={() => removeOwner(idx)} hitSlop={8}>
                  <Trash2 size={16} color={THEME.red} />
                </Pressable>
              )}
            </View>

            <InputBox
              Icon={User}
              value={owner.partyName}
              onChangeText={(v) => updateOwner(idx, { partyName: v })}
              placeholder="Owner Full Name"
            />
            <InputBox
              Icon={Scale}
              value={owner.sharePct}
              onChangeText={(v) => updateOwner(idx, { sharePct: v })}
              placeholder="Share % (e.g. 100)"
              keyboardType="numeric"
            />
          </View>
        ))}

        <Pressable
          onPress={addOwner}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 10,
            borderRadius: 14,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: THEME.blue,
            backgroundColor: THEME.card,
            gap: 6,
          }}
        >
          <Plus size={16} color={THEME.blue} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.blue }}>
            Add Co-Owner
          </Text>
        </Pressable>
      </Section>

      {/* 2. Developer & Client Contact */}
      <Section title="Developer & Client Contact" subtitle="Contact receiving client portal access">
        <InputBox
          Icon={Building2}
          value={form.developerName}
          onChangeText={(v) => updateForm({ developerName: v })}
          placeholder="Developer / Firm Name"
        />
        <InputBox
          Icon={User}
          value={form.clientName}
          onChangeText={(v) => updateForm({ clientName: v })}
          placeholder="Contact Person Name"
        />
        <InputBox
          Icon={Phone}
          value={form.clientMobile}
          onChangeText={(v) => updateForm({ clientMobile: v })}
          placeholder="10-digit Mobile Number"
          keyboardType="phone-pad"
        />
        <InputBox
          Icon={Mail}
          value={form.clientEmail}
          onChangeText={(v) => updateForm({ clientEmail: v })}
          placeholder="Email address"
          keyboardType="email-address"
        />
      </Section>

      {/* 3. Consultants */}
      <Section title="Legal & Technical Consultants" subtitle="Outside professionals on record">
        <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.textDark, marginBottom: 6 }}>
          Advocate / Legal Advisor
        </Text>
        <InputBox
          Icon={Scale}
          value={form.lawyerName}
          onChangeText={(v) => updateForm({ lawyerName: v })}
          placeholder="e.g. Adv. S. Kulkarni"
        />

        <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.textDark, marginTop: 4, marginBottom: 6 }}>
          Power of Attorney (POA) Holder
        </Text>
        <InputBox
          Icon={Shield}
          value={form.poaHolder}
          onChangeText={(v) => updateForm({ poaHolder: v })}
          placeholder="POA Holder Name & Mobile"
        />

        <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.textDark, marginTop: 4, marginBottom: 6 }}>
          Main Contractor
        </Text>
        <InputBox
          Icon={HardHat}
          value={form.mainContractor}
          onChangeText={(v) => updateForm({ mainContractor: v })}
          placeholder="Contractor Firm & Mobile (optional)"
        />

        <Text style={{ fontSize: 12, fontWeight: '600', color: THEME.textDark, marginTop: 4, marginBottom: 6 }}>
          Structural Engineer
        </Text>
        <InputBox
          Icon={HardHat}
          value={form.structuralEngineer}
          onChangeText={(v) => updateForm({ structuralEngineer: v })}
          placeholder="e.g. Er. Sameer Patil"
        />
      </Section>
    </View>
  );
}
