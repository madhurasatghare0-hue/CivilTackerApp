import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StatusBar, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft, MoreVertical, MapPin, CalendarClock, Check, Clock, RotateCcw, Lock, FileText,
  Download, Upload, MessageSquareText, User, GitCompare, Send, Film, Ruler, Plus, ShieldCheck,
  Image as ImageIcon,
} from 'lucide-react-native';
import dayjs from 'dayjs';
import tw from 'twrnc';

// IVORY VERSION — white cards on the ivory background (no navy)
const card = { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0' };

// ================= Sample data (frontend only) =================
// Used when the screen is opened without an application (e.g. from the dashboard)
const DEFAULT_APP = {
  upNo: 'UP-2026-0148', project: 'Shree Heights', client: 'Mr. Rakesh Mehta',
  location: 'Virar (W)', type: 'Residential', stage: 'TP', status: 'Returned',
  updated: '2026-10-24', due: '2026-10-25',
};

const EXTRA_INFO = {
  address: 'Survey No. 112, Virar (W), Palghar',
  submitted: '2026-10-12',
  pmc: 'Mehta Project Consultants',
  developer: 'Shree Developers',
};

const STAGE_NAME = {
  JE: 'Junior Engineer', TP: 'Town Planner', ADTP: 'ADTP', DDTP: 'DDTP',
  Commissioner: 'Commissioner', Completed: 'Completed',
};

const STATUS_STYLE = {
  Draft: { bg: '#EEF0F3', text: '#4B5563' },
  Submitted: { bg: '#FEF3C7', text: '#92400E' },
  'In Review': { bg: '#E3EDF9', text: '#1F4E79' },
  Returned: { bg: '#FBE7E4', text: '#C0392B' },
  Completed: { bg: '#E4F3E8', text: '#2E7D4F' },
};

const TIMELINE = [
  { stage: 'Architect Submission', state: 'approved', date: '12 Oct 2026, 10:30 AM', by: 'Ar. Madhura' },
  { stage: 'Junior Engineer', state: 'approved', date: '16 Oct 2026, 02:15 PM', by: 'Amit Kulkarni', note: 'Documents verified and forwarded.' },
  { stage: 'Town Planner', state: 'returned', date: '24 Oct 2026, 11:45 AM', by: 'Sunita Rao', note: 'Staircase width below 1.2 m. Returned to Architect.' },
  { stage: 'ADTP', state: 'waiting' },
  { stage: 'DDTP', state: 'waiting' },
  { stage: 'Commissioner', state: 'waiting' },
  { stage: 'Completed', state: 'waiting' },
];

const STATE_STYLE = {
  approved: { color: '#2E7D4F', bg: '#E4F3E8', label: 'Approved', Icon: Check },
  returned: { color: '#C0392B', bg: '#FBE7E4', label: 'Returned', Icon: RotateCcw },
  in_progress: { color: '#B45309', bg: '#FEF3C7', label: 'In Progress', Icon: Clock },
  waiting: { color: '#9CA3AF', bg: '#EEF0F3', label: 'Waiting', Icon: null },
};

const DOCUMENTS = [
  {
    category: 'Architectural Drawings',
    items: [
      { name: 'Floor Plan', type: 'PDF', version: 'v2', date: '20 Oct 2026', review: 'Changes Required' },
      { name: 'Floor Plan', type: 'DWG', version: 'v2', date: '20 Oct 2026', review: 'Changes Required' },
      { name: 'Elevation', type: 'PDF', version: 'v1', date: '12 Oct 2026', review: 'Approved' },
      { name: 'Layout Plan', type: 'DWG', version: 'v1', date: '12 Oct 2026', review: 'Approved' },
      { name: 'Landscaping', type: 'PDF', version: 'v1', date: '12 Oct 2026', review: 'Under Review' },
      { name: 'Furniture Layout', type: 'PDF', version: null },
      { name: '3D Images', type: 'IMG', version: 'v1', date: '12 Oct 2026', review: 'Under Review' },
      { name: 'Walkthrough Video', type: 'VIDEO', version: null },
    ],
  },
  {
    category: 'RCC / Structural Drawings',
    items: [
      { name: 'RCC Drawing', type: 'PDF', version: 'v1', date: '11 Oct 2026', review: 'Approved' },
      { name: 'Section Drawing', type: 'PDF', version: 'v1', date: '11 Oct 2026', review: 'Under Review' },
    ],
  },
  {
    category: 'MEP Drawings',
    items: [
      { name: 'Mechanical', type: 'PDF', version: 'v1', date: '10 Oct 2026', review: 'Approved' },
      { name: 'Electrical', type: 'PDF', version: 'v1', date: '10 Oct 2026', review: 'Under Review' },
      { name: 'Plumbing', type: 'PDF', version: null },
    ],
  },
];

const LOD = [
  { name: '7/12 Extract', done: true, by: 'Mr. Rakesh Mehta' },
  { name: 'Property Card', done: true, by: 'Mr. Rakesh Mehta' },
  { name: 'Ownership Documents', done: true, by: 'Shree Developers' },
  { name: 'Site Photographs', done: true, by: 'Ar. Madhura' },
  { name: 'Tax Paid Receipt', done: false, by: null },
  { name: 'NA Order', done: false, by: null },
];

const REMARKS = [
  {
    id: 'r1', by: 'Sunita Rao', role: 'Town Planner', date: '24 Oct 2026', status: 'Open',
    document: 'Floor Plan (v2)',
    text: 'Staircase width on the first floor is below 1.2 m. Please revise the floor plan, update the staircase dimensions and resubmit both PDF and DWG.',
  },
  {
    id: 'r2', by: 'Amit Kulkarni', role: 'Junior Engineer', date: '15 Oct 2026', status: 'Resolved',
    document: 'Property Card',
    text: 'Property card copy is not clear. Please upload a readable copy.',
    response: 'Uploaded a clear scanned copy of the property card (v2).',
  },
];

const HISTORY = [
  { text: 'Returned to Architect by Town Planner', by: 'Sunita Rao', date: '24 Oct 2026, 11:45 AM', tone: 'red' },
  { text: 'Due date changed from 20 Oct to 25 Oct 2026', by: 'Super Admin', date: '18 Oct 2026, 09:10 AM', tone: 'gold' },
  { text: 'Forwarded to Town Planner', by: 'Amit Kulkarni', date: '16 Oct 2026, 02:15 PM', tone: 'navy' },
  { text: 'Property Card v2 uploaded', by: 'Ar. Madhura', date: '15 Oct 2026, 05:40 PM', tone: 'navy' },
  { text: 'Remark added on Property Card', by: 'Amit Kulkarni', date: '15 Oct 2026, 11:20 AM', tone: 'gold' },
  { text: 'Application submitted to Junior Engineer', by: 'Ar. Madhura', date: '12 Oct 2026, 10:30 AM', tone: 'navy' },
];

const REVIEW_STYLE = {
  Approved: { bg: '#E4F3E8', text: '#2E7D4F' },
  'Under Review': { bg: '#E3EDF9', text: '#1F4E79' },
  'Changes Required': { bg: '#FBE7E4', text: '#C0392B' },
};

const FILE_ICON = {
  PDF: { Icon: FileText, color: '#C0392B', bg: '#FBE7E4' },
  DWG: { Icon: Ruler, color: '#1F4E79', bg: '#E3EDF9' },
  IMG: { Icon: ImageIcon, color: '#2E7D4F', bg: '#E4F3E8' },
  VIDEO: { Icon: Film, color: '#7C3AED', bg: '#EFE7FD' },
};

const TABS = ['Overview', 'Documents', 'Remarks', 'History'];

const fmt = (d) => dayjs(d).format('DD MMM YYYY');

// ================= Small pieces =================
function Chip({ label, bg, text }) {
  return (
    <View style={[tw`px-2.5 py-1 rounded-full`, { backgroundColor: bg }]}>
      <Text style={[tw`text-[11px] font-semibold`, { color: text }]}>{label}</Text>
    </View>
  );
}

function SectionTitle({ children, right }) {
  return (
    <View style={tw`mt-5 mb-3 flex-row items-center justify-between`}>
      <Text style={tw`text-lg font-light text-[#1E293B]`}>{children}</Text>
      {right}
    </View>
  );
}

function InfoRow({ label, value, valueStyle, last }) {
  return (
    <View style={[tw`flex-row py-2.5`, !last && tw`border-b border-[#F1F5F9]`]}>
      <Text style={tw`w-32 text-xs text-gray-500`}>{label}</Text>
      <Text style={[tw`flex-1 text-[13px] font-medium text-[#1E293B]`, valueStyle]}>{value}</Text>
    </View>
  );
}

// ---------- Overview tab ----------
function OverviewTab({ app, late }) {
  const completed = app.status === 'Completed';

  return (
    <View>
      <SectionTitle>Project Information</SectionTitle>
      <View style={[tw`rounded-2xl px-4 py-1`, card]}>
        <InfoRow label="Client Name" value={app.client} />
        <InfoRow label="Site / Project" value={app.project} />
        <InfoRow label="UP Number" value={app.upNo} />
        <InfoRow label="Site Address" value={EXTRA_INFO.address} />
        <InfoRow label="Application Type" value={app.type} />
        <InfoRow label="PMC" value={EXTRA_INFO.pmc} />
        <InfoRow label="Developer" value={EXTRA_INFO.developer} />
        <InfoRow label="Submitted On" value={fmt(EXTRA_INFO.submitted)} />
        <InfoRow
          last
          label="Due Date"
          value={late ? `${fmt(app.due)} (overdue)` : fmt(app.due)}
          valueStyle={late ? tw`font-semibold text-[#C0392B]` : null}
        />
      </View>

      <SectionTitle>Approval Timeline</SectionTitle>
      <View style={[tw`rounded-2xl p-4`, card]}>
        {TIMELINE.map((t, i) => {
          const s = STATE_STYLE[t.state];
          const isLast = i === TIMELINE.length - 1;
          return (
            <View key={t.stage} style={tw`flex-row`}>
              <View style={tw`items-center w-8`}>
                <View style={[tw`h-7 w-7 rounded-full items-center justify-center`, { backgroundColor: t.state === 'waiting' ? '#EEF0F3' : s.color }]}>
                  {s.Icon ? <s.Icon size={14} color="#FFFFFF" strokeWidth={3} /> : <View style={tw`h-2 w-2 rounded-full bg-gray-400`} />}
                </View>
                {!isLast && <View style={[tw`w-0.5 flex-1 my-1`, { backgroundColor: t.state === 'approved' ? '#2E7D4F' : '#E5E7EB' }]} />}
              </View>

              <View style={tw`flex-1 ml-3 pb-5`}>
                <View style={tw`flex-row items-center justify-between`}>
                  <Text style={[tw`text-[14px] font-semibold`, { color: t.state === 'waiting' ? '#9CA3AF' : '#1E293B' }]}>{t.stage}</Text>
                  <Chip label={s.label} bg={s.bg} text={s.color} />
                </View>
                {!!t.date && <Text style={tw`mt-0.5 text-xs text-gray-500`}>{t.date} · {t.by}</Text>}
                {!!t.note && (
                  <Text style={[tw`mt-1.5 text-xs leading-4`, { color: t.state === 'returned' ? '#C0392B' : '#4B5563' }]}>{t.note}</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>

      <SectionTitle>Commencement Certificate</SectionTitle>
      <View style={[tw`rounded-2xl p-4`, card]}>
        <View style={tw`flex-row items-center`}>
          <View style={[tw`h-11 w-11 rounded-full items-center justify-center`, completed ? tw`bg-[#E4F3E8]` : tw`bg-[#EEF0F3]`]}>
            <ShieldCheck size={22} color={completed ? '#2E7D4F' : '#9CA3AF'} />
          </View>
          <View style={tw`flex-1 ml-3`}>
            <Text style={tw`text-[14px] font-semibold text-[#1E293B]`}>
              {completed ? 'Ready for upload' : 'Not available yet'}
            </Text>
            <Text style={tw`text-xs text-gray-500`}>
              {completed ? 'Upload the CC as PDF or scan' : 'Upload unlocks after final approval (Completed)'}
            </Text>
          </View>
        </View>

        {completed ? (
          <Pressable style={tw`mt-3 h-11 rounded-xl bg-[#F2A900] flex-row items-center justify-center`}>
            <Upload size={16} color="#1E293B" />
            <Text style={tw`ml-2 text-sm font-semibold text-[#1E293B]`}>Upload CC</Text>
          </Pressable>
        ) : (
          <View style={tw`mt-3 h-11 rounded-xl bg-[#EEF0F3] flex-row items-center justify-center`}>
            <Lock size={16} color="#9CA3AF" />
            <Text style={tw`ml-2 text-sm font-semibold text-gray-400`}>Upload CC</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ---------- Documents tab ----------
function DocumentRow({ doc, last }) {
  const f = FILE_ICON[doc.type] ?? FILE_ICON.PDF;
  const uploaded = !!doc.version;
  const review = REVIEW_STYLE[doc.review];
  const needsUpload = !uploaded || doc.review === 'Changes Required';

  return (
    <View style={[tw`flex-row items-center py-3`, !last && tw`border-b border-[#F1F5F9]`]}>
      <View style={[tw`h-10 w-10 rounded-xl items-center justify-center`, { backgroundColor: f.bg }]}>
        <f.Icon size={18} color={f.color} />
      </View>
      <View style={tw`flex-1 ml-3`}>
        <Text style={tw`text-[14px] font-semibold text-[#1E293B]`}>{doc.name}</Text>
        {uploaded ? (
          <Text style={tw`text-[11px] text-gray-500`}>{doc.version} · {doc.type} · {doc.date}</Text>
        ) : (
          <Text style={tw`text-[11px] font-medium text-[#B45309]`}>Not uploaded · {doc.type}</Text>
        )}
        {review && <View style={tw`mt-1 self-start`}><Chip label={doc.review} bg={review.bg} text={review.text} /></View>}
      </View>
      <Pressable style={[tw`h-9 w-9 rounded-full items-center justify-center`, needsUpload ? tw`bg-[#1F4E79]` : tw`bg-[#E3EDF9]`]}>
        {needsUpload ? <Upload size={16} color="#F2A900" /> : <Download size={16} color="#1F4E79" />}
      </Pressable>
    </View>
  );
}

function DocumentsTab() {
  const lodDone = LOD.filter((l) => l.done).length;

  return (
    <View>
      {DOCUMENTS.map((group) => {
        const uploaded = group.items.filter((d) => d.version).length;
        return (
          <View key={group.category}>
            <SectionTitle right={<Text style={tw`text-xs text-gray-500`}>{uploaded}/{group.items.length} uploaded</Text>}>
              {group.category}
            </SectionTitle>
            <View style={[tw`rounded-2xl px-4`, card]}>
              {group.items.map((d, i) => (
                <DocumentRow key={d.name + d.type} doc={d} last={i === group.items.length - 1} />
              ))}
            </View>
          </View>
        );
      })}

      <SectionTitle right={<Text style={tw`text-xs text-gray-500`}>{lodDone}/{LOD.length} received</Text>}>
        LOD Checklist
      </SectionTitle>
      <View style={[tw`rounded-2xl px-4`, card]}>
        {LOD.map((l) => (
          <View key={l.name} style={tw`flex-row items-center py-3 border-b border-[#F1F5F9]`}>
            <View style={[tw`h-6 w-6 rounded-md items-center justify-center`, l.done ? tw`bg-[#1F4E79]` : tw`border-2 border-gray-300`]}>
              {l.done && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
            </View>
            <View style={tw`flex-1 ml-3`}>
              <Text style={tw`text-[14px] text-[#1E293B]`}>{l.name}</Text>
              <Text style={tw`text-[11px] text-gray-500`}>{l.done ? `Submitted by ${l.by}` : 'Pending'}</Text>
            </View>
          </View>
        ))}
        <Pressable style={tw`flex-row items-center py-3`}>
          <Plus size={16} color="#1F4E79" />
          <Text style={tw`ml-2 text-sm font-semibold text-[#1F4E79]`}>Add item with custom header</Text>
        </Pressable>
      </View>

      <SectionTitle>Certificates</SectionTitle>
      <View style={[tw`rounded-2xl px-4 py-3 flex-row items-center`, card]}>
        <Lock size={18} color="#9CA3AF" />
        <Text style={tw`flex-1 ml-3 text-[13px] text-gray-500`}>Commencement Certificate unlocks after final approval</Text>
      </View>
    </View>
  );
}

// ---------- Remarks tab ----------
function RemarkCard({ r }) {
  const [reply, setReply] = useState('');
  const open = r.status === 'Open';

  return (
    <View style={[tw`mb-3 rounded-2xl p-4`, card, open && tw`border-l-4 border-l-[#C0392B]`]}>
      <View style={tw`flex-row items-center justify-between`}>
        <View style={tw`flex-row items-center flex-1`}>
          <User size={14} color="#6B7280" />
          <Text style={tw`ml-1.5 text-[13px] font-semibold text-[#1E293B]`}>{r.by}</Text>
          <Text style={tw`ml-1 text-xs text-gray-500`}>({r.role})</Text>
        </View>
        <Chip label={r.status} bg={open ? '#FBE7E4' : '#E4F3E8'} text={open ? '#C0392B' : '#2E7D4F'} />
      </View>
      <Text style={tw`mt-0.5 text-[11px] text-gray-400`}>{r.date}</Text>

      <View style={tw`mt-3 rounded-xl bg-[#FDF6EE] p-3 flex-row`}>
        <MessageSquareText size={16} color="#B45309" />
        <Text style={tw`flex-1 ml-2 text-[13px] leading-5 text-[#1E293B]`}>{r.text}</Text>
      </View>

      <View style={tw`mt-2.5 flex-row items-center`}>
        <FileText size={14} color="#B45309" />
        <Text style={tw`ml-1.5 text-xs text-gray-600`}>
          Document: <Text style={tw`font-semibold text-[#B45309]`}>{r.document}</Text>
        </Text>
      </View>

      {open ? (
        <>
          <TextInput
            value={reply}
            onChangeText={setReply}
            placeholder="Write your response to this remark…"
            placeholderTextColor="#9CA3AF"
            multiline
            textAlignVertical="top"
            style={tw`mt-3 min-h-20 rounded-xl border border-[#CBD5E1] bg-[#F5F7FA] p-3 text-[13px] text-[#1E293B]`}
          />
          <View style={tw`mt-3 flex-row`}>
            <Pressable style={tw`flex-1 mr-2 h-10 rounded-xl border border-[#1F4E79] flex-row items-center justify-center`}>
              <GitCompare size={16} color="#1F4E79" />
              <Text style={tw`ml-1.5 text-sm font-semibold text-[#1F4E79]`}>Compare v1/v2</Text>
            </Pressable>
            <Pressable style={tw`flex-1 h-10 rounded-xl bg-[#1F4E79] flex-row items-center justify-center`}>
              <Upload size={16} color="#F2A900" />
              <Text style={tw`ml-1.5 text-sm font-semibold text-white`}>Upload Revised</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <View style={tw`mt-3 rounded-xl bg-[#E4F3E8] p-3`}>
          <Text style={tw`text-[11px] font-semibold text-[#2E7D4F]`}>YOUR RESPONSE</Text>
          <Text style={tw`mt-1 text-[13px] text-[#1E293B]`}>{r.response}</Text>
        </View>
      )}
    </View>
  );
}

function RemarksTab() {
  return (
    <View>
      <SectionTitle>Remarks & Corrections</SectionTitle>
      {REMARKS.map((r) => <RemarkCard key={r.id} r={r} />)}

      <Text style={tw`mt-1 text-[11px] text-gray-500 text-center`}>
        Previous versions are kept. Uploading a revision never replaces the old file.
      </Text>

      <Pressable
        style={({ pressed }) => [
          tw`mt-4 h-14 rounded-2xl bg-[#F2A900] flex-row items-center justify-center shadow-lg elevation-6`,
          pressed && tw`opacity-90`,
        ]}
      >
        <Send size={18} color="#1E293B" />
        <Text style={tw`ml-2 text-base font-semibold text-[#1E293B]`}>Resubmit Application</Text>
      </Pressable>
    </View>
  );
}

// ---------- History tab ----------
function HistoryTab() {
  const toneColor = { red: '#C0392B', gold: '#F2A900', navy: '#1F4E79' };
  return (
    <View>
      <SectionTitle right={<Text style={tw`text-[11px] text-gray-400`}>Read-only</Text>}>Activity History</SectionTitle>
      <View style={[tw`rounded-2xl p-4`, card]}>
        {HISTORY.map((h, i) => (
          <View key={i} style={tw`flex-row`}>
            <View style={tw`items-center w-5`}>
              <View style={[tw`h-3 w-3 rounded-full mt-1`, { backgroundColor: toneColor[h.tone] }]} />
              {i < HISTORY.length - 1 && <View style={tw`w-0.5 flex-1 bg-[#E5E7EB] my-1`} />}
            </View>
            <View style={tw`flex-1 ml-3 pb-4`}>
              <Text style={tw`text-[13px] font-medium text-[#1E293B]`}>{h.text}</Text>
              <Text style={tw`mt-0.5 text-[11px] text-gray-500`}>{h.by} · {h.date}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

// ================= Screen =================
export default function ApplicationDetailsScreen({ navigation, route }) {
  const app = { ...DEFAULT_APP, ...(route.params?.app ?? {}) };
  const late = app.status !== 'Completed' && dayjs().isAfter(dayjs(app.due), 'day');
  const statusStyle = STATUS_STYLE[app.status] ?? STATUS_STYLE.Draft;
  const openRemarks = REMARKS.filter((r) => r.status === 'Open').length;

  const [tab, setTab] = useState('Overview');

  return (
    <SafeAreaView style={tw`flex-1 bg-[#F5F7FA]`} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F7FA" />

      {/* Top bar */}
      <View style={tw`flex-row items-center px-4 pt-2 pb-2`}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={tw`h-10 w-10 rounded-full bg-white items-center justify-center border border-[#E2E8F0]`}
        >
          <ArrowLeft size={20} color="#1E293B" />
        </Pressable>
        <Text style={tw`flex-1 ml-3 text-base font-semibold text-[#1E293B]`}>Application Details</Text>
        <Pressable hitSlop={10}>
          <MoreVertical size={22} color="#1E293B" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={tw`pb-10`} showsVerticalScrollIndicator={false} stickyHeaderIndices={[1]}>
        {/* [0] Summary card */}
        <View style={tw`px-4 pt-2`}>
          <View style={[tw`rounded-3xl p-5`, card]}>
            <Text style={[tw`text-[11px] font-semibold text-[#B45309]`, { letterSpacing: 2 }]}>{app.upNo}</Text>
            <Text style={tw`mt-1 text-2xl font-light text-[#1E293B]`}>{app.project}</Text>
            <View style={tw`mt-1 flex-row items-center`}>
              <MapPin size={13} color="#9CA3AF" />
              <Text style={tw`ml-1 text-xs text-gray-500`}>{app.location} · {app.type}</Text>
            </View>

            <View style={tw`mt-4 flex-row items-center flex-wrap`}>
              <Chip label={app.status} bg={statusStyle.bg} text={statusStyle.text} />
              {late && <View style={tw`ml-2`}><Chip label="LATE" bg="#C0392B" text="#FFFFFF" /></View>}
              <View style={tw`ml-2 px-2.5 py-1 rounded-full border border-[#F2A900]`}>
                <Text style={tw`text-[11px] font-medium text-[#B45309]`}>
                  At: {app.stage ? STAGE_NAME[app.stage] : 'Not submitted'}
                </Text>
              </View>
            </View>

            <View style={tw`mt-3 pt-3 border-t border-[#F1F5F9] flex-row items-center`}>
              <CalendarClock size={14} color="#B45309" />
              <Text style={[tw`ml-1.5 text-xs`, late ? tw`text-[#C0392B] font-medium` : tw`text-gray-600`]}>
                Due {fmt(app.due)}
              </Text>
              <Text style={tw`ml-1 text-xs text-gray-400`}>· Updated {fmt(app.updated)}</Text>
            </View>
          </View>
        </View>

        {/* [1] Tabs (stick to the top while scrolling) */}
        <View style={tw`bg-[#F5F7FA] px-4 pt-4 pb-1`}>
          <View style={tw`flex-row rounded-2xl bg-[#E2E8F0] p-1`}>
            {TABS.map((t) => {
              const active = tab === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => setTab(t)}
                  style={[tw`flex-1 h-9 rounded-xl flex-row items-center justify-center`, active && tw`bg-[#1F4E79]`]}
                >
                  <Text style={[tw`text-[12px] font-semibold`, active ? tw`text-white` : tw`text-gray-600`]}>{t}</Text>
                  {t === 'Remarks' && openRemarks > 0 && (
                    <View style={tw`ml-1 h-4 min-w-4 px-1 rounded-full bg-[#C0392B] items-center justify-center`}>
                      <Text style={tw`text-[9px] font-bold text-white`}>{openRemarks}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* [2] Tab content */}
        <View style={tw`px-4`}>
          {tab === 'Overview' && <OverviewTab app={app} late={late} />}
          {tab === 'Documents' && <DocumentsTab />}
          {tab === 'Remarks' && <RemarksTab />}
          {tab === 'History' && <HistoryTab />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}