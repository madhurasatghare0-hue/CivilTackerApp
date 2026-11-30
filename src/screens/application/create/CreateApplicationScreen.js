// src/screens/application/create/CreateApplicationScreen.js
// STEP 7: Project Registration Wizard (Replaces old application creation)
// 5-Step Stepper: Basics -> Location & Land IDs -> Parties -> Structure -> Review
// Matches the warm ivory theme and design screenshot.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, ArrowRight, Check, Bookmark, CheckCircle2 } from 'lucide-react-native';

import StepProjectDetails from './StepProjectDetails';
import StepLocation from './StepLocation';
import StepParties from './StepParties';
import StepStructure from './StepStructure';
import StepRegisterReview from './StepRegisterReview';
import { THEME } from '../../../constants/theme';
import { PROJECTS } from '../../../data/sampleData';

const STEPS = ['Basics', 'Location & IDs', 'Parties', 'Structure', 'Review'];

const INITIAL_FORM = {
  // Step 1: Basics
  projectName: '',
  projectType: 'Residential',
  planningAuthorityId: 'a1',
  plotArea: '',
  builtUpArea: '',
  leadArchitectId: 'u1',
  teamUserIds: ['u2', 'u3'],

  // Step 2: Location
  district: 'Palghar',
  taluka: 'Vasai',
  village: '',
  pinCode: '',
  gatNo: '',
  surveyNo: '',
  ctsNo: '',
  holderName: '',

  // Step 3: Parties
  owners: [{ partyName: '', sharePct: '100' }],
  developerName: '',
  clientName: '',
  clientMobile: '',
  clientEmail: '',
  lawyerName: 'Adv. S. Kulkarni',
  structuralEngineer: 'Er. Sameer Patil',

  // Step 4: Structure
  buildingName: 'Main Building - Wing A',
  floors: '5',
  heightM: '16.5',
  suggestedPermissions: {
    bpms: true,
    fire: true,
    tree: true,
    mpcb: false,
    aai: false,
  },
};

function Stepper({ current, onStepPress }) {
  return (
    <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingTop: 6, paddingBottom: 12 }}>
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;

        return (
          <Pressable
            key={label}
            disabled={!done}
            onPress={() => onStepPress(i)}
            hitSlop={6}
            style={{ flex: 1, alignItems: 'center' }}
          >
            <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  flex: 1,
                  height: 2,
                  backgroundColor: i === 0 ? 'transparent' : i <= current ? THEME.amber : '#E2E8F0',
                }}
              />
              <View
                style={{
                  height: 32,
                  width: 32,
                  borderRadius: 16,
                  backgroundColor: done ? THEME.navy : active ? THEME.amber : THEME.card,
                  borderWidth: done || active ? 0 : 1.5,
                  borderColor: THEME.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {done ? (
                  <Check size={15} color={THEME.white} strokeWidth={3} />
                ) : (
                  <Text
                    style={{
                      fontSize: 12.5,
                      fontWeight: '700',
                      color: active ? THEME.white : THEME.textMuted,
                    }}
                  >
                    {i + 1}
                  </Text>
                )}
              </View>
              <View
                style={{
                  flex: 1,
                  height: 2,
                  backgroundColor:
                    i === STEPS.length - 1 ? 'transparent' : i < current ? THEME.amber : '#E2E8F0',
                }}
              />
            </View>

            <Text
              style={{
                marginTop: 6,
                fontSize: 9.5,
                textAlign: 'center',
                fontWeight: active ? '700' : '500',
                color: active ? THEME.textDark : done ? THEME.navy : THEME.textMuted,
              }}
              numberOfLines={1}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function CreateApplicationScreen({ navigation }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);

  // Compute next sequence project ID: PJA-26-PLG-0048
  const nextProjectId = `PJA-26-PLG-00${44 + PROJECTS.length}`;

  useEffect(() => {
    const onBack = () => {
      if (step > 0) {
        setStep((s) => s - 1);
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [step]);

  const updateForm = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const next = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
  };

  const back = () => {
    if (step > 0) setStep((s) => s - 1);
    else navigation.goBack();
  };

  const handleRegister = () => {
    // 0. Duplicate warning check (TC-REG-03: warn if same Gat/Survey exists in same village)
    const duplicate = PROJECTS.find(
      (p) =>
        p.village?.toLowerCase() === form.village?.toLowerCase() &&
        ((form.gatNo && p.landIds?.gatNo === form.gatNo) ||
          (form.surveyNo && p.landIds?.surveyNo === form.surveyNo))
    );

    const proceedWithCreation = (overrideReason = '') => {
      // 1. Create new project entity
      const newProj = {
        id: `p${PROJECTS.length + 1}`,
        projectCode: nextProjectId,
        name: form.projectName || 'New Project Proposal',
        type: form.projectType,
        stage: 'Documentation',
        status: 'Active',
        address: `${form.gatNo ? `Gat ${form.gatNo}, ` : ''}${form.village}, ${form.taluka}`,
        district: form.district || 'Palghar',
        taluka: form.taluka || 'Vasai',
        village: form.village || 'Vasai',
        planningAuthorityId: form.planningAuthorityId || 'a1',
        landIds: {
          surveyNo: form.surveyNo,
          gatNo: form.gatNo,
          hissaNo: '',
          ctsNo: form.ctsNo,
        },
        plotAreaSqm: Number(form.plotArea) || 1200,
        builtUpSqm: Number(form.builtUpArea) || 2800,
        floors: Number(form.floors) || 5,
        heightM: Number(form.heightM) || 16,
        basements: 0,
        owners: form.owners,
        developer: form.developerName,
        structuralEngineer: form.structuralEngineer,
        buildings: [{ id: 'b_new', name: form.buildingName, wings: ['Wing A'] }],
        clientUserId: null,
        leadArchitectId: form.leadArchitectId || 'u1',
        teamUserIds: form.teamUserIds || ['u2', 'u3'],
        registeredOn: '2026-11-27',
        leadApproval: {
          approved: true,
          approvedBy: 'Ar. Pritesh Jain (Lead Architect)',
          approvedAt: '2026-11-27',
          overrideReason: overrideReason || null,
        },
      };

      // 2. Add to active projects
      PROJECTS.unshift(newProj);

      Alert.alert(
        'Project Registered & Workspace Created! ✓',
        `Assigned Identifier: ${nextProjectId}\nLead Sign-off: Ar. Pritesh Jain\n\n• 20 Vault folders generated\n• 15-item Land Checklist created\n• Statutory permissions initialized`,
        [
          {
            text: 'Open Project',
            onPress: () => {
              navigation.goBack();
              navigation.navigate('ApplicationDetails', { id: newProj.id, project: newProj });
            },
          },
        ]
      );
    };

    if (duplicate) {
      Alert.prompt
        ? Alert.prompt(
            'Duplicate Land ID Warning (TC-REG-03)',
            `Land record ${form.gatNo ? `Gat ${form.gatNo}` : `Survey ${form.surveyNo}`} already exists in village ${form.village} under project ${duplicate.projectCode}. Enter reason to continue:`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Approve & Create', onPress: (reason) => proceedWithCreation(reason || 'Phase-2 Sub-division approved by Lead') },
            ]
          )
        : Alert.alert(
            'Duplicate Land ID Warning (TC-REG-03)',
            `Land record ${form.gatNo ? `Gat ${form.gatNo}` : `Survey ${form.surveyNo}`} already exists in village ${form.village} under project ${duplicate.projectCode}.\n\nLead Architect sign-off required to continue.`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Override & Proceed', onPress: () => proceedWithCreation('Sub-division verified') },
            ]
          );
      return;
    }

    proceedWithCreation();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.bg} />

      {/* Top Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 8,
        }}
      >
        <Pressable
          onPress={back}
          hitSlop={10}
          style={{
            height: 40,
            width: 40,
            borderRadius: 20,
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={20} color={THEME.textDark} />
        </Pressable>

        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              fontSize: 10,
              fontWeight: '700',
              color: THEME.amber,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            STEP {step + 1} OF {STEPS.length}
          </Text>
          <Text
            style={{
              fontSize: 18,
              fontWeight: '700',
              color: THEME.textDark,
              marginTop: 1,
            }}
          >
            Project Registration
          </Text>
        </View>

        <Pressable
          onPress={() => Alert.alert('Draft Saved', 'Project details saved in local drafts.')}
          hitSlop={8}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: THEME.card,
            borderWidth: 1,
            borderColor: THEME.border,
            borderRadius: 18,
            paddingHorizontal: 12,
            paddingVertical: 7,
            gap: 6,
          }}
        >
          <Bookmark size={14} color={THEME.navy} />
          <Text style={{ fontSize: 11.5, fontWeight: '700', color: THEME.navy }}>
            Save Draft
          </Text>
        </Pressable>
      </View>

      {/* 5-Step Stepper */}
      <Stepper current={step} onStepPress={(i) => setStep(i)} />

      {/* Current Step Title */}
      <View style={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 6 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: THEME.textDark }}>
          {STEPS[step]}
        </Text>
      </View>

      {/* Form Step Body */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          {step === 0 && <StepProjectDetails form={form} updateForm={updateForm} />}
          {step === 1 && <StepLocation form={form} updateForm={updateForm} />}
          {step === 2 && <StepParties form={form} updateForm={updateForm} />}
          {step === 3 && <StepStructure form={form} updateForm={updateForm} />}
          {step === 4 && (
            <StepRegisterReview
              form={form}
              nextProjectId={nextProjectId}
              onEditStep={(i) => setStep(i)}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Floating Navigation Button */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 12,
          backgroundColor: THEME.bg,
          borderTopWidth: 1,
          borderTopColor: THEME.border,
        }}
      >
        <Pressable
          onPress={step === STEPS.length - 1 ? handleRegister : next}
          style={({ pressed }) => ({
            height: 56,
            borderRadius: 28,
            backgroundColor: THEME.navy,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            elevation: 4,
            shadowColor: THEME.navy,
            shadowOpacity: 0.25,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 },
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <Text style={{ fontSize: 16.5, fontWeight: '700', color: THEME.white }}>
            {step === STEPS.length - 1 ? 'Register Project' : 'Next'}
          </Text>
          <ArrowRight size={20} color={THEME.amber} strokeWidth={2.5} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
