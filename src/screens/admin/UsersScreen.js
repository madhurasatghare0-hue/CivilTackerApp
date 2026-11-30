// src/screens/admin/UsersScreen.js
// STEP 15: Users & Roles Management Screen (SRS 12 & 16.9)
// Warm ivory (#FAF7F0), crisp white cards, sand inputs, navy buttons.
//
// Key Features (Lead Architect only):
// 1. User Directory: List of active and inactive users across firm & clients.
// 2. Role categorization:
//    - LEAD_ARCHITECT (Full control, approval authority)
//    - ARCHITECT_TEAM (Project architects, liaison officers, document executives)
//    - CLIENT (Read-only project status, upload access)
// 3. User Activation / Deactivation toggle.
// 4. + Add New User modal (Name, Role, Designation, Mobile, Email).
// 5. Role Permissions Matrix viewer.

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Alert,
  StatusBar,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Users,
  Plus,
  Search,
  Shield,
  UserCheck,
  UserX,
  Phone,
  Mail,
  ChevronRight,
  X,
  Check,
  ShieldCheck,
  Lock,
} from 'lucide-react-native';

import { USERS, ROLES } from '../../data/sampleData';
import { THEME } from '../../constants/theme';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';

const ROLE_OPTIONS = [
  { id: 'LEAD_ARCHITECT', label: 'Lead Architect', desc: 'Full authority & approvals' },
  { id: 'ARCHITECT_TEAM', label: 'Architect Team', desc: 'Edits docs & tracks files' },
  { id: 'CLIENT', label: 'Client / Owner', desc: 'Uploads docs & views status' },
];

export default function UsersScreen({ navigation }) {
  const t = useT();
  const sessionUser = useSession((s) => s.user);

  const [usersList, setUsersList] = useState(USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Add User Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('ARCHITECT_TEAM');
  const [newDesignation, setNewDesignation] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newEmail, setNewEmail] = useState('');

  // Permission Matrix Modal
  const [matrixVisible, setMatrixVisible] = useState(false);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          (u.designation || '').toLowerCase().includes(q) ||
          (u.mobile || '').includes(q)
        );
      }
      return true;
    });
  }, [usersList, roleFilter, searchQuery]);

  // Toggle user activation
  const handleToggleActive = (userId) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updatedActive = !u.active;
          Alert.alert(
            updatedActive ? 'User Activated' : 'User Deactivated',
            `${u.name} is now ${updatedActive ? 'active' : 'inactive'}.`
          );
          return { ...u, active: updatedActive };
        }
        return u;
      })
    );
  };

  // Add user submit
  const handleAddUser = () => {
    if (!newName.trim() || !newMobile.trim()) {
      Alert.alert('Required', 'Please enter user name and mobile number.');
      return;
    }

    const newUser = {
      id: `u_${Date.now()}`,
      name: newName.trim(),
      role: newRole,
      designation: newDesignation.trim() || (newRole === 'CLIENT' ? 'Landowner' : 'Architect'),
      mobile: newMobile.trim(),
      email: newEmail.trim() || `${newName.toLowerCase().replace(/\s+/g, '')}@pja.in`,
      active: true,
      projectIds: newRole === 'CLIENT' ? ['p1'] : undefined,
    };

    setUsersList((prev) => [newUser, ...prev]);
    setModalVisible(false);
    setNewName('');
    setNewDesignation('');
    setNewMobile('');
    setNewEmail('');
    Alert.alert('Success', `${newUser.name} added to user register.`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.background} />

      {/* Header */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottomWidth: 1,
          borderBottomColor: THEME.subtleBg,
          backgroundColor: THEME.background,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={10}
            style={({ pressed }) => ({
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: THEME.card,
              borderWidth: 1,
              borderColor: THEME.cardBorder,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <ArrowLeft size={20} color={THEME.navy} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.amber, textTransform: 'uppercase' }}>
              ADMINISTRATION
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.textDark }}>
              Users & Roles
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => setModalVisible(true)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: THEME.navy,
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 20,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Plus size={14} color={THEME.white} style={{ marginRight: 5 }} />
          <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.white }}>
            + User
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Permission Matrix Card Shortcut */}
        <Pressable
          onPress={() => setMatrixVisible(true)}
          style={({ pressed }) => ({
            backgroundColor: THEME.card,
            borderRadius: 20,
            padding: 14,
            borderWidth: 1,
            borderColor: THEME.cardBorder,
            marginBottom: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                backgroundColor: THEME.blueLight,
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
              }}
            >
              <ShieldCheck size={20} color={THEME.blue} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.textDark }}>
                Role Permission Matrix
              </Text>
              <Text style={{ fontSize: 11, color: THEME.textMuted }}>
                View RBAC rules across Lead, Team & Clients
              </Text>
            </View>
          </View>
          <ChevronRight size={16} color={THEME.textMuted} />
        </Pressable>

        {/* Search Bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: THEME.inputBg,
            borderRadius: 14,
            paddingHorizontal: 12,
            borderWidth: 1,
            borderColor: THEME.inputBorder,
            marginBottom: 10,
            height: 42,
          }}
        >
          <Search size={16} color={THEME.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search users by name, role, mobile..."
            placeholderTextColor={THEME.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
              flex: 1,
              fontSize: 13,
              color: THEME.textDark,
              paddingVertical: 0,
            }}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <X size={16} color={THEME.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Role Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
          {['ALL', 'LEAD_ARCHITECT', 'ARCHITECT_TEAM', 'CLIENT'].map((rf) => {
            const isSel = roleFilter === rf;
            const label =
              rf === 'ALL'
                ? 'All Users'
                : rf === 'LEAD_ARCHITECT'
                ? 'Lead Architect'
                : rf === 'ARCHITECT_TEAM'
                ? 'Architect Team'
                : 'Clients';
            return (
              <Pressable
                key={rf}
                onPress={() => setRoleFilter(rf)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 18,
                  backgroundColor: isSel ? THEME.navy : THEME.card,
                  borderWidth: 1,
                  borderColor: isSel ? THEME.navy : THEME.cardBorder,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: isSel ? '700' : '600',
                    color: isSel ? THEME.white : THEME.textDark,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Users List */}
        <View style={{ gap: 10 }}>
          {filteredUsers.map((user) => {
            const isLead = user.role === 'LEAD_ARCHITECT';
            const isClient = user.role === 'CLIENT';

            return (
              <View
                key={user.id}
                style={{
                  backgroundColor: THEME.card,
                  borderRadius: 20,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: THEME.cardBorder,
                  opacity: user.active ? 1 : 0.65,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.03,
                  shadowRadius: 6,
                  elevation: 1,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={{ fontSize: 14.5, fontWeight: '800', color: THEME.textDark }}>
                      {user.name}
                    </Text>
                    <Text style={{ fontSize: 11.5, fontWeight: '600', color: THEME.textMuted, marginTop: 1 }}>
                      {user.designation}
                    </Text>
                  </View>

                  <View
                    style={{
                      backgroundColor: isLead
                        ? THEME.amberLight
                        : isClient
                        ? THEME.inputBg
                        : THEME.blueLight,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: '700',
                        color: isLead ? THEME.amber : isClient ? THEME.textDark : THEME.blue,
                      }}
                    >
                      {isLead ? 'Lead' : isClient ? 'Client' : 'Team'}
                    </Text>
                  </View>
                </View>

                {/* Contact strip */}
                <View style={{ gap: 4, marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Phone size={13} color={THEME.textMuted} style={{ marginRight: 6 }} />
                    <Text style={{ fontSize: 11.5, color: THEME.textDark }}>
                      {user.mobile}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Mail size={13} color={THEME.textMuted} style={{ marginRight: 6 }} />
                    <Text style={{ fontSize: 11.5, color: THEME.textMuted }}>
                      {user.email}
                    </Text>
                  </View>
                </View>

                {/* Activation Toggle */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: 10,
                    borderTopWidth: 1,
                    borderTopColor: THEME.subtleBg,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: user.active ? THEME.green : THEME.red,
                        marginRight: 6,
                      }}
                    />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: user.active ? THEME.green : THEME.red }}>
                      {user.active ? 'Active User' : 'Deactivated'}
                    </Text>
                  </View>

                  {!isLead && (
                    <Switch
                      value={user.active}
                      onValueChange={() => handleToggleActive(user.id)}
                      trackColor={{ false: THEME.subtleBg, true: THEME.navy }}
                      thumbColor={THEME.white}
                    />
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* ===================== Add User Modal ===================== */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.5)', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: THEME.card,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 20,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: THEME.textDark }}>
                Add New User
              </Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                hitSlop={8}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: THEME.subtleBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} color={THEME.textDark} />
              </Pressable>
            </View>

            {/* Name */}
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Full Name
            </Text>
            <TextInput
              placeholder="e.g. Ar. Sameer Kulkarni"
              placeholderTextColor={THEME.textMuted}
              value={newName}
              onChangeText={setNewName}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 13,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                marginBottom: 10,
              }}
            />

            {/* Role selector */}
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              System Role
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}>
              {ROLE_OPTIONS.map((ro) => {
                const isSel = newRole === ro.id;
                return (
                  <Pressable
                    key={ro.id}
                    onPress={() => setNewRole(ro.id)}
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      borderRadius: 10,
                      alignItems: 'center',
                      backgroundColor: isSel ? THEME.navy : THEME.inputBg,
                    }}
                  >
                    <Text style={{ fontSize: 10.5, fontWeight: '700', color: isSel ? THEME.white : THEME.textDark }}>
                      {ro.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Designation */}
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Designation / Title
            </Text>
            <TextInput
              placeholder="e.g. Liaison Architect / Landowner"
              placeholderTextColor={THEME.textMuted}
              value={newDesignation}
              onChangeText={setNewDesignation}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 13,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                marginBottom: 10,
              }}
            />

            {/* Mobile */}
            <Text style={{ fontSize: 12, fontWeight: '700', color: THEME.textDark, marginBottom: 4 }}>
              Mobile Number (Used for Login & OTP)
            </Text>
            <TextInput
              placeholder="10-digit mobile number"
              placeholderTextColor={THEME.textMuted}
              keyboardType="phone-pad"
              value={newMobile}
              onChangeText={setNewMobile}
              style={{
                backgroundColor: THEME.inputBg,
                borderRadius: 12,
                padding: 10,
                fontSize: 13,
                color: THEME.textDark,
                borderWidth: 1,
                borderColor: THEME.inputBorder,
                marginBottom: 16,
              }}
            />

            <Pressable
              onPress={handleAddUser}
              style={{
                backgroundColor: THEME.navy,
                paddingVertical: 13,
                borderRadius: 14,
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.white }}>
                Register User
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ===================== RBAC Permission Matrix Modal ===================== */}
      <Modal
        visible={matrixVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setMatrixVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(20,33,61,0.5)', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: THEME.card,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 20,
              maxHeight: '85%',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: THEME.textDark }}>
                RBAC Permission Matrix
              </Text>
              <Pressable
                onPress={() => setMatrixVisible(false)}
                hitSlop={8}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: THEME.subtleBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} color={THEME.textDark} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                { action: 'Create New Project', lead: true, team: true, client: false },
                { action: 'Confirm "Ready for Submission"', lead: true, team: false, client: false },
                { action: 'Confirm "Approved" Sanction', lead: true, team: false, client: false },
                { action: 'Advance Scrutiny Desk', lead: true, team: true, client: false },
                { action: 'Upload Land Documents', lead: true, team: true, client: true },
                { action: 'Verify Land Documents', lead: true, team: true, client: false },
                { action: 'Manage Users & Permissions', lead: true, team: false, client: false },
              ].map((perm, idx) => (
                <View
                  key={idx}
                  style={{
                    backgroundColor: THEME.inputBg,
                    borderRadius: 12,
                    padding: 12,
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: THEME.textDark, marginBottom: 6 }}>
                    {perm.action}
                  </Text>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 11, color: perm.lead ? THEME.green : THEME.red, fontWeight: '600' }}>
                      Lead: {perm.lead ? '✓ Yes' : '✗ No'}
                    </Text>
                    <Text style={{ fontSize: 11, color: perm.team ? THEME.green : THEME.red, fontWeight: '600' }}>
                      Team: {perm.team ? '✓ Yes' : '✗ No'}
                    </Text>
                    <Text style={{ fontSize: 11, color: perm.client ? THEME.green : THEME.red, fontWeight: '600' }}>
                      Client: {perm.client ? '✓ Yes' : '✗ No'}
                    </Text>
                  </View>
                </View>
              ))}

              <Pressable
                onPress={() => setMatrixVisible(false)}
                style={{
                  backgroundColor: THEME.navy,
                  paddingVertical: 12,
                  borderRadius: 14,
                  alignItems: 'center',
                  marginTop: 10,
                  marginBottom: 10,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.white }}>
                  Close Matrix
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
