import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, Alert } from 'react-native';
import {
  FileText, Ruler, Film, Upload, X, ChevronDown, ChevronUp, PenTool, ShieldCheck, Layers, History, Info,
} from 'lucide-react-native';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import dayjs from 'dayjs';
import tw from 'twrnc';

const card = { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0' };

// ================= File formats =================
const FORMAT = {
  PDF: { label: 'PDF', Icon: FileText, color: '#C0392B', bg: '#FBE7E4', pickTypes: [types.pdf], ext: null },
  DWG: { label: 'DWG', Icon: Ruler, color: '#1F4E79', bg: '#E3EDF9', pickTypes: [types.allFiles], ext: '.dwg' },
  VIDEO: { label: 'Video', Icon: Film, color: '#7C3AED', bg: '#EFE7FD', pickTypes: [types.video], ext: null },
};

// ================= Drawing list =================
// Edit this list to change which drawings are asked for.
const BASE_DRAWINGS = [
  { id: 'd1', category: 'Architect', name: 'Floor Plan', formats: ['PDF', 'DWG'] },
  { id: 'd2', category: 'Architect', name: 'Elevation', formats: ['PDF', 'DWG'] },
  { id: 'd3', category: 'Architect', name: 'Layout Plan', formats: ['PDF', 'DWG'] },
  { id: 'd4', category: 'Architect', name: 'Landscaping', formats: ['PDF'] },
  { id: 'd5', category: 'Architect', name: 'Furniture Layout', formats: ['PDF'] },
  { id: 'd6', category: 'Architect', name: '3D Images', formats: ['PDF'] },
  { id: 'd7', category: 'Architect', name: 'Walkthrough Video', formats: ['VIDEO'] },
  { id: 'd8', category: 'RCC', name: 'RCC Drawing', formats: ['PDF'] },
  { id: 'd9', category: 'RCC', name: 'Section Drawing', formats: ['PDF'] },
  { id: 'd10', category: 'MEP', name: 'Mechanical', formats: ['PDF'] },
  { id: 'd11', category: 'MEP', name: 'Electrical', formats: ['PDF'] },
  { id: 'd12', category: 'MEP', name: 'Plumbing', formats: ['PDF'] },
];

// Starting state (used by CreateApplicationScreen)
// files: { PDF: [v1, v2, ...], DWG: [...] } — every upload is kept as a new version
export const DEFAULT_DRAWINGS = BASE_DRAWINGS.map((d) => ({
  ...d,
  drawnBy: '',
  checkedBy: '',
  files: Object.fromEntries(d.formats.map((f) => [f, []])),
}));

const CATEGORIES = [
  { key: 'Architect', label: 'Architect', subtitle: 'Architectural drawings' },
  { key: 'RCC', label: 'RCC', subtitle: 'Structural drawings' },
  { key: 'MEP', label: 'MEP', subtitle: 'Mechanical · Electrical · Plumbing' },
];

const formatSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// Count uploaded file slots (e.g. Floor Plan PDF and Floor Plan DWG = 2 slots)
const countSlots = (list) => {
  let total = 0;
  let done = 0;
  list.forEach((d) => d.formats.forEach((f) => {
    total += 1;
    if (d.files[f].length > 0) done += 1;
  }));
  return { total, done };
};

const drawingStatus = (d) => {
  const uploaded = d.formats.filter((f) => d.files[f].length > 0).length;
  if (uploaded === 0) return { label: 'Missing', bg: '#FBE7E4', text: '#C0392B' };
  if (uploaded < d.formats.length) return { label: 'Partial', bg: '#FEF3C7', text: '#92400E' };
  return { label: 'Uploaded', bg: '#E4F3E8', text: '#2E7D4F' };
};

// ================= One file slot (e.g. Floor Plan → PDF) =================
function FormatSlot({ format, versions, onUpload, onRemoveLatest }) {
  const meta = FORMAT[format];
  const latest = versions[versions.length - 1];
  const [showOld, setShowOld] = useState(false);

  return (
    <View style={tw`mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3`}>
      <View style={tw`flex-row items-center`}>
        <View style={[tw`h-9 w-9 rounded-lg items-center justify-center`, { backgroundColor: meta.bg }]}>
          <meta.Icon size={18} color={meta.color} />
        </View>

        <View style={tw`flex-1 ml-2.5`}>
          <Text style={tw`text-[13px] font-semibold text-[#1E293B]`}>{meta.label} file</Text>
          {latest ? (
            <>
              <Text style={tw`text-[11px] text-gray-600`} numberOfLines={1}>{latest.name}</Text>
              <Text style={tw`text-[11px] text-gray-400`}>
                v{versions.length}
                {latest.size ? ` · ${formatSize(latest.size)}` : ''} · {latest.date}
              </Text>
            </>
          ) : (
            <Text style={tw`text-[11px] font-medium text-[#B45309]`}>Not uploaded</Text>
          )}
        </View>

        {latest && (
          <Pressable onPress={onRemoveLatest} hitSlop={10}>
            <X size={18} color="#9CA3AF" />
          </Pressable>
        )}
      </View>

      {format === 'DWG' && (
        <Text style={tw`mt-1.5 text-[10px] text-gray-400`}>DWG: upload & download only — no in-app preview</Text>
      )}

      <Pressable
        onPress={onUpload}
        style={[tw`mt-2.5 h-10 rounded-lg flex-row items-center justify-center bg-white`, { borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CBD5E1' }]}
      >
        <Upload size={15} color="#1F4E79" />
        <Text style={tw`ml-1.5 text-[12px] font-semibold text-[#1F4E79]`}>
          {latest ? `Upload new version (v${versions.length + 1})` : `Choose ${meta.label} file`}
        </Text>
      </Pressable>

      {/* Previous versions are kept, never replaced */}
      {versions.length > 1 && (
        <View style={tw`mt-2`}>
          <Pressable onPress={() => setShowOld((v) => !v)} hitSlop={8} style={tw`flex-row items-center`}>
            <History size={13} color="#1F4E79" />
            <Text style={tw`ml-1 text-[11px] font-semibold text-[#1F4E79]`}>
              {showOld ? 'Hide' : 'Show'} {versions.length - 1} previous version{versions.length > 2 ? 's' : ''}
            </Text>
          </Pressable>
          {showOld &&
            versions
              .slice(0, -1)
              .map((v, i) => ({ v, n: i + 1 }))
              .reverse()
              .map(({ v, n }) => (
                <View key={n} style={tw`mt-1.5 flex-row items-center`}>
                  <View style={tw`px-1.5 py-0.5 rounded bg-[#EEF0F3]`}>
                    <Text style={tw`text-[10px] font-bold text-gray-500`}>v{n}</Text>
                  </View>
                  <Text style={tw`flex-1 ml-2 text-[11px] text-gray-500`} numberOfLines={1}>
                    {v.name} · {v.date}
                    {v.drawnBy ? ` · ${v.drawnBy}` : ''}
                  </Text>
                </View>
              ))}
        </View>
      )}
    </View>
  );
}

// ================= One drawing =================
function DrawingCard({ item, expanded, onExpand, update }) {
  const status = drawingStatus(item);
  const latestVersion = Math.max(0, ...item.formats.map((f) => item.files[f].length));

  const upload = async (format) => {
    const meta = FORMAT[format];
    try {
      const [res] = await pick({ type: meta.pickTypes });
      const name = res.name ?? 'File';

      if (meta.ext && !name.toLowerCase().endsWith(meta.ext)) {
        Alert.alert('Wrong file type', `Please choose a ${meta.ext} file.`);
        return;
      }

      const version = {
        name,
        uri: res.uri,
        size: res.size,
        mime: res.type,
        date: dayjs().format('DD MMM YYYY'),
        drawnBy: item.drawnBy.trim(),
        checkedBy: item.checkedBy.trim(),
      };
      update({ files: { ...item.files, [format]: [...item.files[format], version] } });
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) return;
      Alert.alert('Could not open file', err?.message ?? 'Please try again.');
    }
  };

  const removeLatest = (format) => {
    Alert.alert('Remove this version?', 'Only the latest version will be removed. Earlier versions stay.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => update({ files: { ...item.files, [format]: item.files[format].slice(0, -1) } }),
      },
    ]);
  };

  return (
    <View style={[tw`mb-2.5 rounded-2xl`, card]}>
      {/* Row */}
      <Pressable onPress={onExpand} style={tw`flex-row items-center p-3.5`}>
        <View style={tw`h-10 w-10 rounded-xl bg-[#E3EDF9] items-center justify-center`}>
          <Layers size={20} color="#1F4E79" />
        </View>

        <View style={tw`flex-1 ml-3 mr-2`}>
          <Text style={tw`text-[14px] font-semibold text-[#1E293B]`}>{item.name}</Text>
          <View style={tw`mt-1 flex-row items-center`}>
            {item.formats.map((f) => (
              <View key={f} style={[tw`mr-1.5 px-1.5 py-0.5 rounded`, { backgroundColor: FORMAT[f].bg }]}>
                <Text style={[tw`text-[10px] font-bold`, { color: FORMAT[f].color }]}>{FORMAT[f].label}</Text>
              </View>
            ))}
            {latestVersion > 0 && <Text style={tw`text-[11px] text-gray-500`}>· latest v{latestVersion}</Text>}
          </View>
        </View>

        <View style={[tw`px-2 py-0.5 rounded-full mr-1.5`, { backgroundColor: status.bg }]}>
          <Text style={[tw`text-[10px] font-semibold`, { color: status.text }]}>{status.label}</Text>
        </View>
        {expanded ? <ChevronUp size={18} color="#9CA3AF" /> : <ChevronDown size={18} color="#9CA3AF" />}
      </Pressable>

      {/* Details */}
      {expanded && (
        <View style={tw`px-3.5 pb-3.5 pt-3 border-t border-[#F1F5F9]`}>
          <Text style={tw`mb-1.5 text-xs text-gray-500`}>Drawn by</Text>
          <View style={tw`flex-row items-center h-11 rounded-xl border border-[#CBD5E1] bg-[#F5F7FA] px-3`}>
            <PenTool size={16} color="#9CA3AF" />
            <TextInput
              value={item.drawnBy}
              onChangeText={(v) => update({ drawnBy: v })}
              placeholder="Name of person who prepared it"
              placeholderTextColor="#9CA3AF"
              style={tw`flex-1 ml-2 text-[14px] text-[#1E293B]`}
            />
          </View>

          <Text style={tw`mt-3 mb-1.5 text-xs text-gray-500`}>Checked / signed off by</Text>
          <View style={tw`flex-row items-center h-11 rounded-xl border border-[#CBD5E1] bg-[#F5F7FA] px-3`}>
            <ShieldCheck size={16} color="#9CA3AF" />
            <TextInput
              value={item.checkedBy}
              onChangeText={(v) => update({ checkedBy: v })}
              placeholder="Internal sign-off (e.g. Ar. Madhura)"
              placeholderTextColor="#9CA3AF"
              style={tw`flex-1 ml-2 text-[14px] text-[#1E293B]`}
            />
          </View>
          <Text style={tw`mt-1 text-[10px] text-gray-400`}>Internal sign-off only — this is not municipal approval</Text>

          {item.formats.map((f) => (
            <FormatSlot
              key={f}
              format={f}
              versions={item.files[f]}
              onUpload={() => upload(f)}
              onRemoveLatest={() => removeLatest(f)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

// ================= Step 3 =================
export default function StepDrawings({ form, setField }) {
  const drawings = form.drawings;
  const [category, setCategory] = useState('Architect');
  const [expandedId, setExpandedId] = useState(null);

  const updateDrawing = (id, changes) =>
    setField('drawings', drawings.map((d) => (d.id === id ? { ...d, ...changes } : d)));

  const overall = countSlots(drawings);
  const percent = overall.total ? Math.round((overall.done / overall.total) * 100) : 0;
  const visible = drawings.filter((d) => d.category === category);
  const activeCat = CATEGORIES.find((c) => c.key === category);

  return (
    <View>
      {/* Summary */}
      <View style={[tw`mt-4 rounded-2xl p-4`, card]}>
        <View style={tw`flex-row items-center`}>
          <View style={tw`h-10 w-10 rounded-full bg-[#E3EDF9] items-center justify-center`}>
            <Layers size={20} color="#1F4E79" />
          </View>
          <View style={tw`flex-1 ml-3`}>
            <Text style={tw`text-[15px] font-semibold text-[#1E293B]`}>
              {overall.done} of {overall.total} files uploaded
            </Text>
            <Text style={tw`text-xs text-gray-500`}>Architect · RCC · MEP</Text>
          </View>
          <Text style={tw`text-xl font-semibold text-[#1F4E79]`}>{percent}%</Text>
        </View>
        <View style={tw`mt-3 h-2 rounded-full bg-[#F1F5F9] overflow-hidden`}>
          <View style={[tw`h-2 rounded-full bg-[#F2A900]`, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Category tabs */}
      <View style={tw`mt-4 flex-row rounded-2xl bg-[#E2E8F0] p-1`}>
        {CATEGORIES.map((c) => {
          const active = category === c.key;
          const counts = countSlots(drawings.filter((d) => d.category === c.key));
          return (
            <Pressable
              key={c.key}
              onPress={() => { setCategory(c.key); setExpandedId(null); }}
              style={[tw`flex-1 h-10 rounded-xl flex-row items-center justify-center`, active && tw`bg-[#1F4E79]`]}
            >
              <Text style={[tw`text-[13px] font-semibold`, active ? tw`text-white` : tw`text-gray-600`]}>{c.label}</Text>
              <View style={[tw`ml-1.5 px-1.5 rounded-full`, active ? tw`bg-[#F2A900]` : tw`bg-white`]}>
                <Text style={[tw`text-[10px] font-bold`, active ? tw`text-[#1E293B]` : tw`text-gray-500`]}>
                  {counts.done}/{counts.total}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={[tw`mt-4 mb-2 text-[11px] font-semibold text-[#B45309]`, { letterSpacing: 1.5 }]}>
        {activeCat.subtitle.toUpperCase()}
      </Text>

      {visible.map((d) => (
        <DrawingCard
          key={d.id}
          item={d}
          expanded={expandedId === d.id}
          onExpand={() => setExpandedId(expandedId === d.id ? null : d.id)}
          update={(changes) => updateDrawing(d.id, changes)}
        />
      ))}

      <View style={tw`mt-2 flex-row items-start rounded-xl bg-[#F1F5F9] p-3`}>
        <Info size={14} color="#6B7280" style={tw`mt-0.5`} />
        <Text style={tw`flex-1 ml-2 text-[11px] leading-4 text-gray-500`}>
          Uploading a new version keeps all previous versions. Officers can see every version but can never overwrite your files.
        </Text>
      </View>
    </View>
  );
}