// src/constants/roles.js
// Every user role. Always use ROLES.X — never type 'ARCHITECT' by hand.
// These values must match what the backend sends in user.role.

export const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  ARCHITECT: 'ARCHITECT',
  RCC_CONSULTANT: 'RCC_CONSULTANT',
  MEP_CONSULTANT: 'MEP_CONSULTANT',
  JUNIOR_ENGINEER: 'JUNIOR_ENGINEER',
  TOWN_PLANNER: 'TOWN_PLANNER',
  ADTP: 'ADTP',
  DDTP: 'DDTP',
  COMMISSIONER: 'COMMISSIONER',
});

// Names shown on screen
export const ROLE_LABELS = Object.freeze({
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.ARCHITECT]: 'Architect',
  [ROLES.RCC_CONSULTANT]: 'RCC Consultant',
  [ROLES.MEP_CONSULTANT]: 'MEP Consultant',
  [ROLES.JUNIOR_ENGINEER]: 'Junior Engineer',
  [ROLES.TOWN_PLANNER]: 'Town Planner',
  [ROLES.ADTP]: 'ADTP',
  [ROLES.DDTP]: 'DDTP',
  [ROLES.COMMISSIONER]: 'Commissioner',
});

// People who prepare the file (documents and drawings)
export const PREPARATION_ROLES = Object.freeze([
  ROLES.ARCHITECT,
  ROLES.RCC_CONSULTANT,
  ROLES.MEP_CONSULTANT,
]);

// Municipal officers in the approval chain, in order
export const OFFICER_ROLES = Object.freeze([
  ROLES.JUNIOR_ENGINEER,
  ROLES.TOWN_PLANNER,
  ROLES.ADTP,
  ROLES.DDTP,
  ROLES.COMMISSIONER,
]);

export const getRoleLabel = (role) => ROLE_LABELS[role] ?? 'Unknown';
export const isOfficer = (role) => OFFICER_ROLES.includes(role);
export const isPreparationRole = (role) => PREPARATION_ROLES.includes(role);
export const isSuperAdmin = (role) => role === ROLES.SUPER_ADMIN;