// src/constants/theme.js
// Universal App Theme based directly on the design screenshot:
// - Background: Warm ivory / off-white (#FAF7F0)
// - Cards: Pure white (#FFFFFF) with rounded-3xl / 24px and subtle warm border (#EDE6D8)
// - Inputs / Sub-containers: Light sand/cream tint (#F6F3EC) with gentle border (#E8E1D2)
// - Primary Buttons: Deep rich navy (#103868 / #1F4E79) with amber arrow (#E3A33B)
// - Accents & Stepper: Honey amber (#E3A33B / #D99426)
// - Typography: Dark slate headings (#14213D) and soft warm grey subtitles (#78716C / #64748B)

export const THEME = {
  // Backgrounds
  bg: '#FAF7F0',              // Main page ivory background
  background: '#FAF7F0',      // Alias for bg
  card: '#FFFFFF',            // Surface white
  cardAlt: '#FDFBF7',         // Very light warm surface
  inputBg: '#F6F3EC',         // Soft sand/cream input background
  subtleBg: '#F3EEE4',        // Neutral warm divider/container background

  // Borders
  border: '#EDE6D8',          // Soft card border
  cardBorder: '#EDE6D8',      // Alias for card border
  borderInput: '#E8E1D2',     // Input border
  inputBorder: '#E8E1D2',     // Alias for input border
  borderDashed: '#D6CCBA',    // Upload / dashed borders
  borderLight: '#F0EADF',     // Very light divider

  // Primary Navy & Blue
  navy: '#103868',            // Deep navy (primary buttons)
  blue: '#1F4E79',            // Rich slate blue (headers, active icons)
  blueLight: '#E3EDF9',       // Light blue badge background

  // Amber & Honey Accents
  amber: '#E3A33B',           // Honey amber (stepper circles, icons, accents)
  amberDark: '#92400E',       // Amber text
  amberLight: '#FEF3C7',      // Amber chip background
  goldText: '#C2841F',

  // Status Colors (SRS 20.1: Grey, Blue, Amber, Red, Green)
  grey: '#475569',
  greyLight: '#EEF0F3',
  info: '#1F5FA8',            // In progress / Submitted blue (SRS 20.1)
  infoLight: '#E3EDF9',
  statusBlue: '#1F5FA8',
  statusBlueLight: '#E3EDF9',
  green: '#2E7D4F',           // Verified / Approved
  greenLight: '#E4F3E8',
  red: '#C0392B',             // Overdue / Rejected / Missing
  redLight: '#FBE7E4',

  // Typography
  textDark: '#14213D',        // Dark slate headings
  textBody: '#1E293B',        // Primary text
  textMuted: '#64748B',       // Secondary / helper text
  textSubtle: '#78716C',      // Soft section subtitle text
  white: '#FFFFFF',
};

export default THEME;
