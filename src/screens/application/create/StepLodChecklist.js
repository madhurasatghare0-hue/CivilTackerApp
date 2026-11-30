import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, Alert } from 'react-native';
import { Check, Upload, FileText, X, Plus, ChevronDown, ChevronUp, Trash2, ListChecks, User, RefreshCw, Image as ImageIcon } from 'lucide-react-native';
import {
  pick,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import dayjs from 'dayjs';
import tw from 'twrnc';

const card = { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0' };

// ================= Official LOD list =================
// Edit this list to change the checklist. Later it can come from the backend.
const BASE_LOD = [
  { id: 'lod1', title: 'Aadhaar Card and PAN Card', note: 'Xerox copies with signature' },
  { id: 'lod2', title: 'Stamp Papers', note: '₹500 stamp papers (14 nos.)' },
  { id: 'lod3', title: 'Site Photographs', note: 'Photographs of the plot' },
  { id: 'lod4', title: 'Physical and Level Survey', note: 'At the same scale as the TILR' },
  { id: 'lod5', title: '7/12 Extract (Satbara Utara)', note: 'Original' },
  { id: 'lod6', title: '8-A Extract (Aath-A)', note: 'Original' },
  { id: 'lod7', title: 'Ferfar Extract (Mutation Entry 6/12)', note: 'Original' },
  { id: 'lod8', title: 'Akarband / Akarphod', note: 'If required', optional: true },
  { id: 'lod9', title: 'TILR Document', note: 'Taluka Inspector of Land Records · Original' },
  { id: 'lod10', title: 'Gatbook', note: '' },
  { id: 'lod11', title: 'Pikpahani Utara (Crop Inspection Extract)', note: 'Original · covering 1952 to 2025' },
  { id: 'lod12', title: 'Pikpahani Utara – Ferfar', note: 'Crop Inspection Mutation Record' },
  { id: 'lod13', title: 'N.A. Order / Land Conversion Order', note: 'Original with receipt' },
  {
    id: 'lod14', title: 'Title Search Report',
    note: "Original · covering 1952 to 2025 · with search-fee receipt and the lawyer's public notice in a national newspaper",
  },
  { id: 'lod15', title: 'No Claim Certificate', note: 'Issued by a lawyer' },
];

// Starting state for every item (used by CreateApplicationScreen)
export const DEFAULT_LOD = BASE_LOD.map((item) => ({
  header: 'Standard Documents',
  optional: false,
  custom: false,
  provided: false,
  submittedBy: '',
  file: null,
  notApplicable: false,
  ...item,
}));

const FILTERS = ['All', 'Missing', 'Received'];

const STATUS_CHIP = {
  Missing: { bg: '#FBE7E4', text: '#C0392B' },
  Received: { bg: '#E4F3E8', text: '#2E7D4F' },
  Uploaded: { bg: '#E3EDF9', text: '#1F4E79' },
  'N/A': { bg: '#EEF0F3', text: '#6B7280' },
};

const getStatus = (i) => (i.notApplicable ? 'N/A' : i.file ? 'Uploaded' : i.provided ? 'Received' : 'Missing');

const formatSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ================= One checklist item =================
function LodItem({ item, number, expanded, onExpand, update, onRemove }) {
  const status = getStatus(item);
  const chip = STATUS_CHIP[status];

  const toggleProvided = () => {
    if (item.notApplicable) return;
    if (item.provided) update({ provided: false, submittedBy: '', file: null });
    else {
      update({ provided: true });
      if (!expanded) onExpand();
    }
  };

  // Opens the phone's file picker (PDF or image)
  const pickFile = async () => {
  try {
    const [res] = await pick({
      type: [types.pdf, types.images],
      allowMultiSelection: false,
    });

    if (!res) return;

    update({
      provided: true,
      file: {
        name: res.name ?? 'Document',
        uri: res.uri,
        size: res.size,
        mime: res.type,
        date: dayjs().format('DD MMM YYYY'),
      },
    });
  } catch (err) {
    if (
      isErrorWithCode(err) &&
      err.code === errorCodes.OPERATION_CANCELED
    ) {
      return;
    }

    Alert.alert(
      'Could not open file',
      err instanceof Error ? err.message : 'Please try again.'
    );
  }
};

  const isImage = item.file?.mime?.startsWith('image/');

  return (
    <View style={[tw`mb-2.5 rounded-2xl`, card, item.notApplicable && { opacity: 0.6 }]}>
      {/* Row */}
      <Pressable onPress={onExpand} style={tw`flex-row items-center p-3.5`}>
        <Pressable
          onPress={toggleProvided}
          hitSlop={8}
          style={[
            tw`h-7 w-7 rounded-lg items-center justify-center`,
            item.provided ? tw`bg-[#1F4E79]` : tw`bg-white border-2 border-[#CBD5E1]`,
          ]}
        >
          {item.provided ? (
            <Check size={16} color="#FFFFFF" strokeWidth={3} />
          ) : (
            <Text style={tw`text-[11px] font-bold text-gray-400`}>{number}</Text>
          )}
        </Pressable>

        <View style={tw`flex-1 ml-3 mr-2`}>
          <Text style={[tw`text-[14px] font-semibold text-[#1E293B]`, item.notApplicable && tw`line-through`]}>
            {item.title}
          </Text>
          {!!item.note && (
            <Text style={tw`mt-0.5 text-[11px] text-gray-500`} numberOfLines={expanded ? undefined : 1}>
              {item.note}
            </Text>
          )}
          {item.provided && !!item.submittedBy.trim() && (
            <Text style={tw`mt-0.5 text-[11px] font-medium text-[#B45309]`} numberOfLines={1}>
              Submitted by {item.submittedBy}
            </Text>
          )}
        </View>

        <View style={[tw`px-2 py-0.5 rounded-full mr-1.5`, { backgroundColor: chip.bg }]}>
          <Text style={[tw`text-[10px] font-semibold`, { color: chip.text }]}>{status}</Text>
        </View>
        {expanded ? <ChevronUp size={18} color="#9CA3AF" /> : <ChevronDown size={18} color="#9CA3AF" />}
      </Pressable>

      {/* Details */}
      {expanded && (
        <View style={tw`px-3.5 pb-3.5 pt-3 border-t border-[#F1F5F9]`}>
          {!item.notApplicable && (
            <>
              {/* Submitted by — free text */}
              <Text style={tw`mb-1.5 text-xs text-gray-500`}>Submitted by</Text>
              <View style={tw`flex-row items-center h-11 rounded-xl border border-[#CBD5E1] bg-[#F5F7FA] px-3`}>
                <User size={16} color="#9CA3AF" />
                <TextInput
                  value={item.submittedBy}
                  onChangeText={(v) => update({ submittedBy: v, provided: v.trim() ? true : item.provided })}
                  placeholder="Enter name, e.g. Mr. Rakesh Mehta (Client)"
                  placeholderTextColor="#9CA3AF"
                  style={tw`flex-1 ml-2 text-[14px] text-[#1E293B]`}
                />
                {!!item.submittedBy && (
                  <Pressable onPress={() => update({ submittedBy: '' })} hitSlop={10}>
                    <X size={16} color="#9CA3AF" />
                  </Pressable>
                )}
              </View>

              {/* Scanned copy — real file picker */}
              <Text style={tw`mt-3 mb-1.5 text-xs text-gray-500`}>Scanned copy (PDF or image)</Text>
              {item.file ? (
                <View style={tw`flex-row items-center rounded-xl bg-[#E3EDF9] px-3 py-2.5`}>
                  {isImage ? <ImageIcon size={18} color="#1F4E79" /> : <FileText size={18} color="#1F4E79" />}
                  <View style={tw`flex-1 ml-2`}>
                    <Text style={tw`text-[13px] font-medium text-[#1E293B]`} numberOfLines={1}>{item.file.name}</Text>
                    <Text style={tw`text-[11px] text-gray-500`}>
                      {formatSize(item.file.size)}{item.file.size ? ' · ' : ''}Added {item.file.date}
                    </Text>
                  </View>
                  <Pressable onPress={pickFile} hitSlop={10} style={tw`mr-3`}>
                    <RefreshCw size={16} color="#1F4E79" />
                  </Pressable>
                  <Pressable onPress={() => update({ file: null })} hitSlop={10}>
                    <X size={18} color="#6B7280" />
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={pickFile}
                  style={[tw`h-11 rounded-xl flex-row items-center justify-center bg-[#F5F7FA]`, { borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CBD5E1' }]}
                >
                  <Upload size={16} color="#1F4E79" />
                  <Text style={tw`ml-2 text-[13px] font-semibold text-[#1F4E79]`}>Choose file from phone</Text>
                </Pressable>
              )}
            </>
          )}

          {/* Footer actions */}
          {(item.optional || item.custom) && (
            <View style={tw`mt-3 flex-row`}>
              {item.optional && (
                <Pressable
                  onPress={() => update({ notApplicable: !item.notApplicable, provided: false, submittedBy: '', file: null })}
                  hitSlop={8}
                >
                  <Text style={tw`text-xs font-semibold text-[#B45309]`}>
                    {item.notApplicable ? 'Mark as applicable' : 'Mark not applicable'}
                  </Text>
                </Pressable>
              )}
              {item.custom && (
                <Pressable onPress={onRemove} hitSlop={8} style={tw`flex-row items-center`}>
                  <Trash2 size={14} color="#C0392B" />
                  <Text style={tw`ml-1 text-xs font-semibold text-[#C0392B]`}>Remove item</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ================= Step 2 =================
export default function StepLodChecklist({ form, setField }) {
  const items = form.lod;

  const [filter, setFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newHeader, setNewHeader] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');

  const updateItem = (id, changes) =>
    setField('lod', items.map((it) => (it.id === id ? { ...it, ...changes } : it)));

  const removeItem = (id) => setField('lod', items.filter((it) => it.id !== id));

  const addCustom = () => {
    if (!newTitle.trim()) return;
    const item = {
      id: `custom-${Date.now()}`,
      header: newHeader.trim() || 'Additional Documents',
      title: newTitle.trim(),
      note: newNote.trim(),
      optional: false,
      custom: true,
      provided: false,
      submittedBy: '',
      file: null,
      notApplicable: false,
    };
    setField('lod', [...items, item]);
    setNewTitle('');
    setNewNote('');
    setShowAdd(false);
    setExpandedId(item.id);
  };

  // Progress (items marked N/A are not counted)
  const applicable = items.filter((i) => !i.notApplicable);
  const received = applicable.filter((i) => i.provided).length;
  const percent = applicable.length ? Math.round((received / applicable.length) * 100) : 0;
  const missingCount = applicable.length - received;

  // Filter, then group by header (keeps the original order)
  const visible = items.filter((i) => {
    if (filter === 'Missing') return !i.provided && !i.notApplicable;
    if (filter === 'Received') return i.provided;
    return true;
  });
  const groups = [];
  visible.forEach((i) => {
    let g = groups.find((x) => x.header === i.header);
    if (!g) {
      g = { header: i.header, items: [] };
      groups.push(g);
    }
    g.items.push(i);
  });

  const existingHeaders = [...new Set(items.filter((i) => i.custom).map((i) => i.header))];

  return (
    <View>
      {/* Summary */}
      <View style={[tw`mt-4 rounded-2xl p-4`, card]}>
        <View style={tw`flex-row items-center`}>
          <View style={tw`h-10 w-10 rounded-full bg-[#FEF3C7] items-center justify-center`}>
            <ListChecks size={20} color="#B45309" />
          </View>
          <View style={tw`flex-1 ml-3`}>
            <Text style={tw`text-[15px] font-semibold text-[#1E293B]`}>
              {received} of {applicable.length} received
            </Text>
            <Text style={tw`text-xs text-gray-500`}>
              {missingCount === 0 ? 'All documents received' : `${missingCount} still missing`}
            </Text>
          </View>
          <Text style={tw`text-xl font-semibold text-[#1F4E79]`}>{percent}%</Text>
        </View>
        <View style={tw`mt-3 h-2 rounded-full bg-[#F1F5F9] overflow-hidden`}>
          <View style={[tw`h-2 rounded-full bg-[#F2A900]`, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Filters */}
      <View style={tw`mt-4 flex-row`}>
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[tw`mr-2 px-3.5 h-9 rounded-full justify-center`, active ? tw`bg-[#1F4E79]` : tw`bg-white border border-[#E2E8F0]`]}
            >
              <Text style={[tw`text-[13px] font-medium`, active ? tw`text-white` : tw`text-gray-600`]}>{f}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={tw`mt-3 text-[11px] text-gray-500`}>Tap the box to mark as received · tap the row for details</Text>

      {/* Items grouped by header */}
      {groups.map((g) => (
        <View key={g.header}>
          <Text style={[tw`mt-4 mb-2 text-[11px] font-semibold text-[#B45309]`, { letterSpacing: 1.5 }]}>
            {g.header.toUpperCase()}
          </Text>
          {g.items.map((item) => (
            <LodItem
              key={item.id}
              item={item}
              number={items.indexOf(item) + 1}
              expanded={expandedId === item.id}
              onExpand={() => setExpandedId(expandedId === item.id ? null : item.id)}
              update={(changes) => updateItem(item.id, changes)}
              onRemove={() => removeItem(item.id)}
            />
          ))}
        </View>
      ))}

      {groups.length === 0 && (
        <Text style={tw`mt-6 text-center text-sm text-gray-500`}>No items in this filter</Text>
      )}

      {/* Add custom item */}
      {showAdd ? (
        <View style={[tw`mt-3 rounded-2xl p-4`, card]}>
          <Text style={tw`text-[15px] font-semibold text-[#1E293B]`}>Add custom item</Text>

          <Text style={tw`mt-3 mb-1.5 text-[13px] font-medium text-[#1E293B]`}>Header</Text>
          <TextInput
            value={newHeader}
            onChangeText={setNewHeader}
            placeholder="e.g. Additional Documents"
            placeholderTextColor="#9CA3AF"
            style={tw`h-11 rounded-xl border border-[#CBD5E1] bg-[#F5F7FA] px-3 text-[14px] text-[#1E293B]`}
          />
          {existingHeaders.length > 0 && (
            <View style={tw`mt-2 flex-row flex-wrap`}>
              {existingHeaders.map((h) => (
                <Pressable key={h} onPress={() => setNewHeader(h)} style={tw`mr-2 mb-1 px-2.5 py-1 rounded-full bg-[#F1F5F9]`}>
                  <Text style={tw`text-[11px] text-gray-600`}>{h}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <Text style={tw`mt-3 mb-1.5 text-[13px] font-medium text-[#1E293B]`}>Document name</Text>
          <TextInput
            value={newTitle}
            onChangeText={setNewTitle}
            placeholder="e.g. Society NOC"
            placeholderTextColor="#9CA3AF"
            style={tw`h-11 rounded-xl border border-[#CBD5E1] bg-[#F5F7FA] px-3 text-[14px] text-[#1E293B]`}
          />

          <Text style={tw`mt-3 mb-1.5 text-[13px] font-medium text-[#1E293B]`}>Note (optional)</Text>
          <TextInput
            value={newNote}
            onChangeText={setNewNote}
            placeholder="e.g. Original"
            placeholderTextColor="#9CA3AF"
            style={tw`h-11 rounded-xl border border-[#CBD5E1] bg-[#F5F7FA] px-3 text-[14px] text-[#1E293B]`}
          />

          <View style={tw`mt-4 flex-row`}>
            <Pressable
              onPress={() => setShowAdd(false)}
              style={tw`flex-1 mr-2 h-11 rounded-xl border border-[#1F4E79] items-center justify-center`}
            >
              <Text style={tw`text-sm font-semibold text-[#1F4E79]`}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={addCustom}
              style={[tw`flex-1 h-11 rounded-xl items-center justify-center`, newTitle.trim() ? tw`bg-[#1F4E79]` : tw`bg-gray-300`]}
            >
              <Text style={tw`text-sm font-semibold text-white`}>Add Item</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => setShowAdd(true)}
          style={[tw`mt-3 h-12 rounded-2xl flex-row items-center justify-center bg-white`, { borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#F2A900' }]}
        >
          <Plus size={18} color="#B45309" />
          <Text style={tw`ml-2 text-sm font-semibold text-[#B45309]`}>Add custom item</Text>
        </Pressable>
      )}
    </View>
  );
}