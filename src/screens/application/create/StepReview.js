import React from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  User, ListChecks, Layers, Pencil, CheckCircle2, AlertTriangle, Check, Send, ArrowRight,
} from 'lucide-react-native';
import tw from 'twrnc';

const card = { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0' };

const FORMAT_LABEL = { PDF: 'PDF', DWG: 'DWG', VIDEO: 'Video' };

// Fields that are needed before submission (used for highlighting)
const REQUIRED_PROJECT_FIELDS = [
  { key: 'clientName', label: 'Client / Owner Name' },
  { key: 'clientMobile', label: 'Mobile Number' },
  { key: 'projectName', label: 'Project / Site Name' },
  { key: 'siteAddress', label: 'Site Address' },
  { key: 'surveyNo', label: 'Survey No.' },
  { key: 'plotArea', label: 'Plot Area' },
  { key: 'projectType', label: 'Building Type' },
];

// ---------- Works out everything that is still missing ----------
// Also used by CreateApplicationScreen before submitting
export function getMissing(form) {
  const project = REQUIRED_PROJECT_FIELDS
    .filter((f) => !String(form[f.key] ?? '').trim())
    .map((f) => f.label);

  const lod = form.lod.filter((i) => !i.notApplicable && !i.provided).map((i) => i.title);

  const drawings = [];
  form.drawings.forEach((d) =>
    d.formats.forEach((f) => {
      if (d.files[f].length === 0) drawings.push(`${d.name} (${FORMAT_LABEL[f]})`);
    }),
  );

  return { project, lod, drawings, total: project.length + lod.length + drawings.length };
}

// ---------- Small pieces ----------
function SectionCard({ Icon, title, summary, ok, onEdit, children }) {
  return (
    <View style={[tw`mt-4 rounded-2xl p-4`, card]}>
      <View style={tw`flex-row items-center`}>
        <View style={[tw`h-10 w-10 rounded-full items-center justify-center`, ok ? tw`bg-[#E4F3E8]` : tw`bg-[#FEF3C7]`]}>
          <Icon size={20} color={ok ? '#2E7D4F' : '#B45309'} />
        </View>
        <View style={tw`flex-1 ml-3`}>
          <Text style={tw`text-[15px] font-semibold text-[#1E293B]`}>{title}</Text>
          <Text style={[tw`text-xs`, ok ? tw`text-[#2E7D4F]` : tw`text-[#92400E]`]}>{summary}</Text>
        </View>
        <Pressable
          onPress={onEdit}
          hitSlop={8}
          style={tw`px-3 h-8 rounded-full flex-row items-center bg-[#E3EDF9]`}
        >
          <Pencil size={13} color="#1F4E79" />
          <Text style={tw`ml-1 text-xs font-semibold text-[#1F4E79]`}>Edit</Text>
        </Pressable>
      </View>
      {children}
    </View>
  );
}

function InfoRow({ label, value, missing, last }) {
  return (
    <View style={[tw`flex-row py-2`, !last && tw`border-b border-[#F1F5F9]`]}>
      <Text style={tw`w-32 text-xs text-gray-500`}>{label}</Text>
      {missing ? (
        <Text style={tw`flex-1 text-[13px] font-semibold text-[#C0392B]`}>Missing</Text>
      ) : (
        <Text style={tw`flex-1 text-[13px] font-medium text-[#1E293B]`}>{value || '—'}</Text>
      )}
    </View>
  );
}

function MissingList({ title, items }) {
  if (items.length === 0) return null;
  return (
    <View style={tw`mt-3 rounded-xl bg-[#FDF3F1] p-3`}>
      <Text style={tw`text-[11px] font-semibold text-[#C0392B]`}>{title}</Text>
      <View style={tw`mt-2 flex-row flex-wrap`}>
        {items.map((m) => (
          <View key={m} style={tw`mr-1.5 mb-1.5 px-2 py-1 rounded-full bg-white border border-[#F3D3CE]`}>
            <Text style={tw`text-[11px] text-[#7A1F14]`}>{m}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function ProgressBar({ percent }) {
  return (
    <View style={tw`mt-3 h-2 rounded-full bg-[#F1F5F9] overflow-hidden`}>
      <View style={[tw`h-2 rounded-full`, percent === 100 ? tw`bg-[#2E7D4F]` : tw`bg-[#F2A900]`, { width: `${percent}%` }]} />
    </View>
  );
}

// ================= Step 4 =================
export default function StepReview({ form, setField, goToStep }) {
  const missing = getMissing(form);
  const isMissing = (key) => !String(form[key] ?? '').trim() && REQUIRED_PROJECT_FIELDS.some((f) => f.key === key);

  // LOD numbers
  const lodApplicable = form.lod.filter((i) => !i.notApplicable);
  const lodReceived = lodApplicable.filter((i) => i.provided).length;
  const lodUploaded = lodApplicable.filter((i) => i.file).length;
  const lodNA = form.lod.length - lodApplicable.length;
  const lodPercent = lodApplicable.length ? Math.round((lodReceived / lodApplicable.length) * 100) : 0;

  // Drawing numbers
  let slotsTotal = 0;
  let slotsDone = 0;
  const byCategory = {};
  form.drawings.forEach((d) =>
    d.formats.forEach((f) => {
      slotsTotal += 1;
      byCategory[d.category] = byCategory[d.category] ?? { done: 0, total: 0 };
      byCategory[d.category].total += 1;
      if (d.files[f].length > 0) {
        slotsDone += 1;
        byCategory[d.category].done += 1;
      }
    }),
  );
  const drawingPercent = slotsTotal ? Math.round((slotsDone / slotsTotal) * 100) : 0;

  const ready = missing.total === 0;

  return (
    <View>
      {/* Overall status */}
      {ready ? (
        <View style={tw`mt-4 rounded-2xl bg-[#E4F3E8] p-4 flex-row items-center`}>
          <CheckCircle2 size={24} color="#2E7D4F" />
          <View style={tw`flex-1 ml-3`}>
            <Text style={tw`text-[15px] font-semibold text-[#1F5E3A]`}>Ready to submit</Text>
            <Text style={tw`text-xs text-[#2E7D4F]`}>All details, LOD items and drawings are complete</Text>
          </View>
        </View>
      ) : (
        <View style={tw`mt-4 rounded-2xl bg-[#FEF3C7] p-4 flex-row items-center`}>
          <AlertTriangle size={24} color="#B45309" />
          <View style={tw`flex-1 ml-3`}>
            <Text style={tw`text-[15px] font-semibold text-[#7A5410]`}>
              {missing.total} {missing.total === 1 ? 'item is' : 'items are'} missing
            </Text>
            <Text style={tw`text-xs text-[#92400E]`}>Tap Edit on a section to complete it, or Save Draft for later</Text>
          </View>
        </View>
      )}

      {/* 1. Project details */}
      <SectionCard
        Icon={User}
        title="Project Details"
        summary={missing.project.length ? `${missing.project.length} required field(s) missing` : 'Complete'}
        ok={missing.project.length === 0}
        onEdit={() => goToStep(0)}
      >
        <View style={tw`mt-3`}>
          <InfoRow label="Client / Owner" value={form.clientName} missing={isMissing('clientName')} />
          <InfoRow label="Mobile" value={form.clientMobile} missing={isMissing('clientMobile')} />
          <InfoRow label="Email" value={form.clientEmail} />
          <InfoRow label="Project / Site" value={form.projectName} missing={isMissing('projectName')} />
          <InfoRow label="UP Number" value={form.upNo || 'Not issued yet'} />
          <InfoRow label="Site Address" value={form.siteAddress} missing={isMissing('siteAddress')} />
          <InfoRow label="Survey No." value={form.surveyNo} missing={isMissing('surveyNo')} />
          <InfoRow label="Plot Area" value={form.plotArea ? `${form.plotArea} sq.m` : ''} missing={isMissing('plotArea')} />
          <InfoRow label="Building Type" value={form.projectType} missing={isMissing('projectType')} />
          <InfoRow label="Floors" value={form.floors} />
          <InfoRow label="Built-up Area" value={form.builtUpArea ? `${form.builtUpArea} sq.m` : ''} />
          <InfoRow label="Construction" value={form.constructionDetails} />
          <InfoRow label="PMC" value={form.pmcName} />
          <InfoRow label="Developer" value={form.developerName} last />
        </View>
      </SectionCard>

      {/* 2. LOD checklist */}
      <SectionCard
        Icon={ListChecks}
        title="LOD Checklist"
        summary={`${lodReceived} of ${lodApplicable.length} received · ${lodUploaded} scanned`}
        ok={missing.lod.length === 0}
        onEdit={() => goToStep(1)}
      >
        <ProgressBar percent={lodPercent} />
        {lodNA > 0 && <Text style={tw`mt-2 text-[11px] text-gray-500`}>{lodNA} item(s) marked not applicable</Text>}
        <MissingList title={`NOT YET RECEIVED (${missing.lod.length})`} items={missing.lod} />
      </SectionCard>

      {/* 3. Drawings */}
      <SectionCard
        Icon={Layers}
        title="Drawings"
        summary={`${slotsDone} of ${slotsTotal} files uploaded`}
        ok={missing.drawings.length === 0}
        onEdit={() => goToStep(2)}
      >
        <ProgressBar percent={drawingPercent} />
        <View style={tw`mt-3 flex-row`}>
          {Object.entries(byCategory).map(([cat, c]) => (
            <View key={cat} style={tw`flex-1 mr-2 rounded-xl bg-[#F5F7FA] p-2.5 items-center`}>
              <Text style={tw`text-[11px] text-gray-500`}>{cat}</Text>
              <Text style={[tw`text-base font-semibold`, c.done === c.total ? tw`text-[#2E7D4F]` : tw`text-[#1E293B]`]}>
                {c.done}/{c.total}
              </Text>
            </View>
          ))}
        </View>
        <MissingList title={`NOT YET UPLOADED (${missing.drawings.length})`} items={missing.drawings} />
      </SectionCard>

      {/* Where it goes after submit */}
      <View style={[tw`mt-4 rounded-2xl p-4`, card]}>
        <View style={tw`flex-row items-center`}>
          <Send size={18} color="#1F4E79" />
          <Text style={tw`ml-2 text-[15px] font-semibold text-[#1E293B]`}>After you submit</Text>
        </View>
        <View style={tw`mt-3 flex-row flex-wrap items-center`}>
          {['JE', 'TP', 'ADTP', 'DDTP', 'Commissioner'].map((s, i, arr) => (
            <View key={s} style={tw`flex-row items-center mb-1`}>
              <View style={[tw`px-2.5 py-1 rounded-full`, i === 0 ? tw`bg-[#F2A900]` : tw`bg-[#EEF0F3]`]}>
                <Text style={[tw`text-[11px] font-semibold`, i === 0 ? tw`text-[#1E293B]` : tw`text-gray-500`]}>{s}</Text>
              </View>
              {i < arr.length - 1 && <ArrowRight size={12} color="#9CA3AF" style={tw`mx-1`} />}
            </View>
          ))}
        </View>
        <Text style={tw`mt-2 text-[12px] leading-4 text-gray-500`}>
          The file goes straight to your assigned Junior Engineer. If no JE is assigned yet, it waits for the Super Admin to assign one.
        </Text>
      </View>

      {/* Declaration */}
      <Pressable
        onPress={() => setField('declared', !form.declared)}
        style={[tw`mt-4 rounded-2xl p-4 flex-row items-start`, card]}
      >
        <View style={[tw`h-6 w-6 rounded-md items-center justify-center mt-0.5`, form.declared ? tw`bg-[#1F4E79]` : tw`border-2 border-gray-300`]}>
          {form.declared && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
        </View>
        <Text style={tw`flex-1 ml-3 text-[13px] leading-5 text-[#1E293B]`}>
          I confirm that the details, LOD documents and drawings in this application are correct to the best of my knowledge.
        </Text>
      </Pressable>
    </View>
  );
}