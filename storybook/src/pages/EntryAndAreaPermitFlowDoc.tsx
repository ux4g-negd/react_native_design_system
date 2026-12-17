import React, { useState, useMemo, useRef } from 'react';
import { UX4GColors } from '../../../src/foundation/colors';
import { generateEntryAndAreaPermitZip } from '../utils/entryAndAreaPermitModularZip';

interface EntryAndAreaPermitFlowDocProps {
  isDark: boolean;
}

// Official Snack ID for Entry and Area Permit Flow (Complete 9-Step Flow)
const SNACK_ID = 'WeH7YJm1cbDLZo5x4Gcqx';

export const EntryAndAreaPermitFlowDoc: React.FC<EntryAndAreaPermitFlowDocProps> = ({ isDark }) => {
  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fullAppCodeString = useMemo(() => {
    return `import React, { useState, useRef, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Modal,
  Animated,
  Easing,
  Image,
  useColorScheme,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import {
  Ux4gThemeProvider,
  UX4GColors as UX4GBaseColors,
  Ux4gAadhaarInputField,
  Ux4gOtpInput,
  Ux4gInputField,
  Ux4gTextArea,
  Ux4gDatePicker,
  Ux4gSelectionDropdown,
  Ux4gRadioButton,
  Ux4gCheckbox,
  Ux4gCard,
  Ux4gButton,
  Ux4gStatusBanner,
  Ux4gCompactStepper,
  Ux4gFileUpload,
  Ux4gSpinner,
  Ux4gModal,
} from 'ux4g-react-native-components';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

// ── Dark mode support ──────────────────────────────────────────────────────
// The device colour scheme (useColorScheme) drives the whole flow. In dark
// mode the UX4G palette is swapped for a lightness-inverted copy (same hues),
// the StyleSheet is rebuilt from it, and Ux4gThemeProvider receives isDark so
// the UX4G components switch to their own dark tokens.
const UX4GColors = { ...UX4GBaseColors };
let isDarkPaletteActive = false;
let styles = null;

const parseColorValue = (value) => {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  const hexMatch = /^#([0-9a-fA-F]{3,8})$/.exec(v);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3 || h.length === 4) {
      h = h.split('').map((ch) => ch + ch).join('');
    }
    if (h.length !== 6 && h.length !== 8) return null;
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
      hexAlpha: h.length === 8 ? h.slice(6, 8) : '',
      format: 'hex',
    };
  }
  const rgbMatch = /^rgba?[(]([^)]*)[)]$/i.exec(v);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(',').map((p) => parseFloat(p));
    if (parts.length < 3 || parts.some((p) => isNaN(p))) return null;
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1, format: 'rgb' };
  }
  return null;
};

const invertLightness = (r, g, b) => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  // White maps to a near-black surface, black maps to an off-white text tone.
  const nl = 0.08 + (1 - l) * 0.86;
  if (s === 0) {
    const grey = Math.round(nl * 255);
    return [grey, grey, grey];
  }
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = nl < 0.5 ? nl * (1 + s) : nl + s - nl * s;
  const p = 2 * nl - q;
  return [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)].map((x) =>
    Math.round(x * 255)
  );
};

const toHexByte = (n) => (n < 16 ? '0' : '') + n.toString(16);

const toDarkColor = (value) => {
  const c = parseColorValue(value);
  if (!c || c.a === 0) return value;
  // Keep translucent dark scrims (modal backdrops, shadows) dark.
  if (c.a < 1 && (c.r + c.g + c.b) / 3 < 60) return value;
  const rgb = invertLightness(c.r, c.g, c.b);
  if (c.format === 'hex') return '#' + rgb.map(toHexByte).join('') + c.hexAlpha;
  return 'rgba(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ', ' + c.a + ')';
};

const DARK_UX4G_COLORS = Object.keys(UX4GBaseColors).reduce((acc, key) => {
  acc[key] = toDarkColor(UX4GBaseColors[key]);
  return acc;
}, {});

const toDarkStyles = (node) => {
  if (Array.isArray(node)) return node.map(toDarkStyles);
  if (!node || typeof node !== 'object') return node;
  const out = {};
  Object.keys(node).forEach((key) => {
    const val = node[key];
    if (typeof val === 'string' && /color$/i.test(key) && key !== 'shadowColor') {
      out[key] = toDarkColor(val);
    } else if (val && typeof val === 'object') {
      out[key] = toDarkStyles(val);
    } else {
      out[key] = val;
    }
  });
  return out;
};

// Use for literal colours in JSX so they follow the active colour scheme.
const themeColor = (color) => (isDarkPaletteActive ? toDarkColor(color) : color);

const applyUx4gColorScheme = (isDark) => {
  if (styles && isDarkPaletteActive === isDark) return;
  isDarkPaletteActive = false;
  Object.assign(UX4GColors, UX4GBaseColors);
  const lightStyles = createLightStyles();
  styles = StyleSheet.create(isDark ? toDarkStyles(lightStyles) : lightStyles);
  if (isDark) Object.assign(UX4GColors, DARK_UX4G_COLORS);
  isDarkPaletteActive = isDark;
};

const Ux4gFileUploader = Ux4gFileUpload;
import NationalEmblem from './NationalEmblem';

// ─── UNION LOGO (Union.svg UX4G Logo) ───
const UnionLogo = () => (
  <Svg width={36} height={36} viewBox="0 0 40 40" fill="none">
    <Path
      d="M5.85059 34.2637C7.72048 34.1583 9.59495 34.1583 11.4648 34.2637C15.1962 34.4138 19.3146 35.089 23.4326 35.4141C26.7822 35.6892 30.1618 35.6794 33.3105 34.9141C29.5061 38.2986 24.5517 40.1148 19.4521 39.9942C14.3524 39.8734 9.48932 37.8246 5.85059 34.2637ZM3.76172 22.7647C6.67001 21.8966 9.72795 21.6388 12.7412 22.0088C16.1158 22.359 19.7919 23.4248 23.4326 24.3301C27.0735 25.2355 30.7448 25.9604 34.1045 25.5752C36.0384 25.3889 37.9173 24.8268 39.6338 23.9199C39.3117 25.5465 38.7848 27.1265 38.0664 28.6221C37.0142 29.1907 35.9026 29.6437 34.752 29.9727C31.2316 31.013 27.319 30.8223 23.417 30.2471C19.5151 29.6719 15.5982 28.7163 12.083 28.2461C9.04791 27.8043 5.97725 27.652 2.91309 27.791C2.3808 27.8261 1.87828 27.8262 1.40625 27.8262C0.894651 26.6003 0.505956 25.3266 0.246094 24.0244C1.22033 23.6593 2.41088 23.1648 3.76172 22.7647ZM5.76562 10.7139C8.31822 9.4568 11.2249 9.10423 14.0059 9.71389C17.019 10.2691 20.2236 11.7797 23.4326 13.3203C26.6416 14.861 29.8609 16.4215 32.874 17.0518C35.1426 17.6051 37.5198 17.531 39.749 16.8369C39.9066 17.8298 39.9904 18.8328 40 19.8379C38.0088 20.919 35.7745 21.4787 33.5068 21.4639C30.333 21.5089 26.8324 20.4784 23.3975 19.253C19.9624 18.0275 16.5174 16.6212 13.3535 15.9209C10.5966 15.2104 7.71373 15.1324 4.92188 15.6914C3.21225 16.1055 1.55924 16.7253 0 17.5371C0.105071 16.6264 0.272632 15.7238 0.501953 14.836C1.99816 13.1633 3.78068 11.7674 5.76562 10.7139ZM19.9121 2.51716e-05C24.0578 -0.00157692 28.1024 1.27476 31.4912 3.65335C34.8799 6.03187 37.4469 9.39617 38.8398 13.2852C36.744 13.9628 34.4987 14.0397 32.3613 13.5059C29.529 12.9006 26.4909 11.3695 23.4326 9.63381C20.3744 7.8982 17.3161 6.0477 14.5039 4.86721C12.6733 4.03008 10.7035 3.53465 8.69336 3.40628C12.0074 1.18013 15.9149 -0.00630153 19.9121 2.51716e-05Z"
      fill={UX4GColors.primary}
    />
  </Svg>
);

const PERMIT_QR_PATH_D = 'M0,0h7v1h-7z M9,0h1v1h-1z M13,0h2v1h-2z M16,0h3v1h-3z M22,0h7v1h-7z M0,1h1v1h-1z M6,1h1v1h-1z M12,1h1v1h-1z M14,1h5v1h-5z M20,1h1v1h-1z M22,1h1v1h-1z M28,1h1v1h-1z M0,2h1v1h-1z M2,2h3v1h-3z M6,2h1v1h-1z M9,2h1v1h-1z M13,2h2v1h-2z M17,2h3v1h-3z M22,2h1v1h-1z M24,2h3v1h-3z M28,2h1v1h-1z M0,3h1v1h-1z M2,3h3v1h-3z M6,3h1v1h-1z M10,3h3v1h-3z M14,3h1v1h-1z M16,3h1v1h-1z M19,3h2v1h-2z M22,3h1v1h-1z M24,3h3v1h-3z M28,3h1v1h-1z M0,4h1v1h-1z M2,4h3v1h-3z M6,4h1v1h-1z M8,4h1v1h-1z M11,4h2v1h-2z M15,4h1v1h-1z M17,4h4v1h-4z M22,4h1v1h-1z M24,4h3v1h-3z M28,4h1v1h-1z M0,5h1v1h-1z M6,5h1v1h-1z M8,5h1v1h-1z M10,5h1v1h-1z M13,5h1v1h-1z M18,5h1v1h-1z M22,5h1v1h-1z M28,5h1v1h-1z M0,6h7v1h-7z M8,6h1v1h-1z M10,6h1v1h-1z M12,6h1v1h-1z M14,6h1v1h-1z M16,6h1v1h-1z M18,6h1v1h-1z M20,6h1v1h-1z M22,6h7v1h-7z M9,7h1v1h-1z M12,7h1v1h-1z M17,7h4v1h-4z M0,8h5v1h-5z M6,8h2v1h-2z M11,8h1v1h-1z M14,8h2v1h-2z M21,8h2v1h-2z M25,8h4v1h-4z M1,9h1v1h-1z M5,9h1v1h-1z M7,9h1v1h-1z M9,9h1v1h-1z M11,9h1v1h-1z M13,9h1v1h-1z M15,9h2v1h-2z M18,9h2v1h-2z M21,9h1v1h-1z M26,9h1v1h-1z M6,10h3v1h-3z M10,10h2v1h-2z M13,10h6v1h-6z M20,10h2v1h-2z M23,10h1v1h-1z M26,10h1v1h-1z M2,11h1v1h-1z M4,11h2v1h-2z M7,11h1v1h-1z M9,11h4v1h-4z M16,11h3v1h-3z M23,11h2v1h-2z M0,12h8v1h-8z M14,12h1v1h-1z M17,12h3v1h-3z M22,12h2v1h-2z M25,12h1v1h-1z M27,12h2v1h-2z M3,13h1v1h-1z M5,13h1v1h-1z M8,13h3v1h-3z M13,13h1v1h-1z M15,13h1v1h-1z M19,13h1v1h-1z M21,13h1v1h-1z M23,13h3v1h-3z M27,13h1v1h-1z M0,14h5v1h-5z M6,14h2v1h-2z M11,14h1v1h-1z M13,14h1v1h-1z M15,14h1v1h-1z M17,14h1v1h-1z M19,14h1v1h-1z M21,14h1v1h-1z M26,14h2v1h-2z M1,15h1v1h-1z M3,15h1v1h-1z M5,15h1v1h-1z M8,15h3v1h-3z M12,15h1v1h-1z M15,15h2v1h-2z M18,15h1v1h-1z M22,15h1v1h-1z M24,15h4v1h-4z M2,16h1v1h-1z M4,16h1v1h-1z M6,16h6v1h-6z M14,16h1v1h-1z M16,16h4v1h-4z M22,16h1v1h-1z M24,16h1v1h-1z M4,17h2v1h-2z M8,17h1v1h-1z M11,17h1v1h-1z M14,17h1v1h-1z M16,17h2v1h-2z M19,17h3v1h-3z M24,17h1v1h-1z M26,17h3v1h-3z M0,18h2v1h-2z M3,18h1v1h-1z M6,18h2v1h-2z M9,18h5v1h-5z M15,18h2v1h-2z M18,18h1v1h-1z M22,18h1v1h-1z M26,18h1v1h-1z M28,18h1v1h-1z M1,19h2v1h-2z M5,19h1v1h-1z M7,19h2v1h-2z M10,19h3v1h-3z M14,19h1v1h-1z M16,19h1v1h-1z M18,19h1v1h-1z M26,19h1v1h-1z M28,19h1v1h-1z M0,20h4v1h-4z M6,20h1v1h-1z M8,20h2v1h-2z M11,20h1v1h-1z M17,20h2v1h-2z M20,20h5v1h-5z M8,21h1v1h-1z M14,21h2v1h-2z M20,21h1v1h-1z M24,21h1v1h-1z M27,21h2v1h-2z M0,22h7v1h-7z M8,22h2v1h-2z M12,22h2v1h-2z M16,22h3v1h-3z M20,22h1v1h-1z M22,22h1v1h-1z M24,22h1v1h-1z M26,22h1v1h-1z M0,23h1v1h-1z M6,23h1v1h-1z M9,23h1v1h-1z M12,23h1v1h-1z M14,23h3v1h-3z M20,23h1v1h-1z M24,23h1v1h-1z M28,23h1v1h-1z M0,24h1v1h-1z M2,24h3v1h-3z M6,24h1v1h-1z M9,24h1v1h-1z M11,24h1v1h-1z M16,24h3v1h-3z M20,24h5v1h-5z M27,24h1v1h-1z M0,25h1v1h-1z M2,25h3v1h-3z M6,25h1v1h-1z M10,25h1v1h-1z M12,25h3v1h-3z M16,25h3v1h-3z M26,25h1v1h-1z M28,25h1v1h-1z M0,26h1v1h-1z M2,26h3v1h-3z M6,26h1v1h-1z M8,26h3v1h-3z M12,26h1v1h-1z M19,26h1v1h-1z M22,26h3v1h-3z M26,26h1v1h-1z M0,27h1v1h-1z M6,27h1v1h-1z M8,27h1v1h-1z M12,27h2v1h-2z M17,27h1v1h-1z M19,27h2v1h-2z M23,27h1v1h-1z M25,27h1v1h-1z M27,27h2v1h-2z M0,28h7v1h-7z M8,28h1v1h-1z M10,28h4v1h-4z M15,28h4v1h-4z M21,28h1v1h-1z M26,28h1v1h-1z';

const STEP_METADATA = {
  1: {
    title: 'Identity & eKYC',
    subtitle: 'Authenticate against the register the government already holds, then confirm what it returned.',
  },
  2: {
    title: 'Trip details',
    subtitle: 'When the trip runs, where it goes, and whether there is room on those dates.',
  },
  3: {
    title: 'Travel & vehicle',
    subtitle: 'How you will arrive, and the vehicle the permit is tied to.',
  },
  4: {
    title: 'Travellers in the group',
    subtitle: 'Everyone travelling under this permit, each with their own credential.',
  },
  5: {
    title: 'Health & emergency',
    subtitle: 'Fitness to travel, and who to contact if something goes wrong.',
  },
  6: {
    title: 'Documents & photo',
    subtitle: 'Evidence and likeness — only what the register does not already hold.',
  },
  7: {
    title: 'Review & declaration',
    subtitle: 'Check every answer before you commit to it.',
  },
  8: {
    title: 'Fee & payment',
    subtitle: 'What this permit costs, on what basis, and when it falls due.',
  },
  9: {
    title: 'Acknowledgement & credential',
    subtitle: 'Your issued permit, its QR code, and how a checkpoint officer verifies it.',
  },
};

const ZONE_OPTIONS = [
  { id: 'changthang', label: 'Changthang Wildlife Sanctuary & Pangong Tso Belt' },
  { id: 'nubra', label: 'Nubra Valley & Siachen Base Camp Route' },
  { id: 'tawang', label: 'Tawang & Bum La Border Circuit' },
  { id: 'nathula', label: 'Nathu La Pass & Gurudongmar Lake Zone' },
  { id: 'dzongu', label: 'Dzongu Tribal & Forest Reserve' },
];

const CHECKPOST_OPTIONS = [
  { id: 'tsaga_la', label: 'Tsaga La / Chushul Border Outpost' },
  { id: 'khardung_la', label: 'Khardung La Northern Checkpost' },
  { id: 'bhalukpong', label: 'Bhalukpong Inter-State Gate' },
  { id: 'rangpo', label: 'Rangpo Entry Check Barrier' },
];

const PURPOSE_OPTIONS = [
  { id: 'tourism', label: 'Tourism & Sightseeing' },
  { id: 'photography', label: 'Cultural & Landscape Photography' },
  { id: 'trekking', label: 'High-Altitude Trekking & Expedition' },
  { id: 'official', label: 'Government / Official Work' },
  { id: 'research', label: 'Ecological & Flora-Fauna Research' },
];

const TRIP_PURPOSE_OPTIONS = [
  { id: 'tourist', label: 'Tourist' },
  { id: 'pilgrimage', label: 'Pilgrimage' },
  { id: 'trekking', label: 'Trekking & Mountaineering' },
  { id: 'official', label: 'Government / Official Work' },
  { id: 'research', label: 'Ecological & Flora-Fauna Research' },
];

const TRAVEL_MODE_OPTIONS = [
  { id: 'by_road', label: 'By road' },
  { id: 'by_air', label: 'By air' },
  { id: 'by_rail', label: 'By rail' },
  { id: 'on_foot', label: 'On foot / Trekking' },
];

const TRANSPORT_TYPE_OPTIONS = [
  { id: 'private_car', label: 'Private car' },
  { id: 'commercial_taxi', label: 'Commercial taxi / cab' },
  { id: 'two_wheeler', label: 'Two-wheeler / Motorcycle' },
  { id: 'bus_coach', label: 'Bus / Coach' },
  { id: 'self_drive', label: 'Self-drive rental' },
];

const FUEL_TYPE_OPTIONS = [
  { id: 'petrol', label: 'Petrol' },
  { id: 'diesel', label: 'Diesel' },
  { id: 'electric', label: 'Electric (EV)' },
  { id: 'cng_hybrid', label: 'CNG / Hybrid' },
];

const GENDER_OPTIONS = [
  { id: 'male', label: 'Male' },
  { id: 'female', label: 'Female' },
  { id: 'transgender', label: 'Transgender' },
  { id: 'other', label: 'Other' },
];

const RELATIONSHIP_OPTIONS = [
  { id: 'father', label: 'Father' },
  { id: 'mother', label: 'Mother' },
  { id: 'spouse', label: 'Spouse' },
  { id: 'son', label: 'Son' },
  { id: 'daughter', label: 'Daughter' },
  { id: 'brother', label: 'Brother' },
  { id: 'sister', label: 'Sister' },
  { id: 'friend', label: 'Friend' },
  { id: 'colleague', label: 'Colleague' },
  { id: 'other', label: 'Other' },
];

const ID_DOC_OPTIONS = [
  { id: 'aadhaar', label: 'Aadhaar card' },
  { id: 'passport', label: 'Passport' },
  { id: 'voter_id', label: 'Voter ID' },
  { id: 'driving_license', label: 'Driving License' },
  { id: 'pan_card', label: 'PAN Card' },
];

const MEDICAL_CONDITIONS_OPTIONS = [
  { id: 'cardiac', label: 'Cardiac or heart condition' },
  { id: 'asthma', label: 'Asthma or breathing difficulty' },
  { id: 'diabetes', label: 'Diabetes' },
  { id: 'another', label: 'Another condition we should know about' },
  { id: 'none', label: 'None of these' },
];

const AVAILABLE_DESTINATIONS = [
  'Yamunotri',
  'Gangotri',
  'Kedarnath',
  'Badrinath',
  'Hemkund Sahib',
  'Valley of Flowers',
  'Gaumukh Tapovan',
  'Tungnath & Chandrashila',
];

const BANK_OPTIONS = [
  'Airtel Payments Bank',
  'Axis Bank',
  'HDFC Bank',
  'ICICI Bank',
  'Kotak Mahindra Bank',
  'State Bank of India',
  'Bank of Baroda',
];

const parseDate = (str) => {
  if (!str) return undefined;
  const clean = String(str).replace(/\s+/g, '');
  const parts = clean.split('/');
  if (parts.length === 3) {
    const d = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const y = parseInt(parts[2], 10);
    const date = new Date(y, m, d);
    return isNaN(date.getTime()) ? undefined : date;
  }
  return undefined;
};

const formatDate = (date) => {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) return '';
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = String(date.getFullYear());
  return d + ' / ' + m + ' / ' + y;
};

export default function App() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  applyUx4gColorScheme(isDarkMode);
  const [step, setStep] = useState(1);
  const [feeSubStep, setFeeSubStep] = useState('summary');
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isBankDropdownOpen, setIsBankDropdownOpen] = useState(false);
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);
  const [savedTime, setSavedTime] = useState('3:14 PM');
  const [toastMessage, setToastMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isPrimaryCollapsed, setIsPrimaryCollapsed] = useState(true);
  const [isPhotoCardExpanded, setIsPhotoCardExpanded] = useState(true);
  const [isIdDocCardExpanded, setIsIdDocCardExpanded] = useState(false);
  const [isSupportingDocCardExpanded, setIsSupportingDocCardExpanded] = useState(false);
  const [destModalMode, setDestModalMode] = useState(null);
  const [editingDestId, setEditingDestId] = useState(null);
  const [destModalName, setDestModalName] = useState('');
  const [destModalDate, setDestModalDate] = useState('');

  // Full 9-Step Application State
  const [formData, setFormData] = useState({
    // Step 1: Aadhaar Verification & eKYC (Initialized with valid sample data for seamless end-to-end testing)
    // Starts empty: the applicant types their own Aadhaar (checked with the UIDAI Verhoeff checksum).
    aadhaarNumber: '',
    consentAadhaar: true,
    otp: '123456',
    
    // Details Fetched from Aadhaar (Rendered into official read-only summary boxes)
    fullName: 'Ramesh Chandra Joshi',
    dob: '07 / 09 / 1990',
    gender: 'Male',
    permanentAddress: 'B-32, Sector 62',
    city: 'Noida',
    district: 'Gautam Buddha Nagar',
    state: 'Uttar Pradesh',
    pincode: '201309',

    // Other Details
    mobileNumber: '98765 43210',
    isWhatsAppSame: true,
    email: 'ramesh.joshi@example.com',
    nationality: 'indian', // 'indian' | 'foreign'
    permitRequiredFor: 'family', // 'myself' | 'family' | 'clients'

    // Step 2: Trip Details & Destinations
    tripStartDate: '25 / 09 / 2026',
    tripEndDate: '28 / 09 / 2026',
    tripPurpose: 'tourist',
    destinations: [
      { id: '1', name: 'Yamunotri', date: '25 / 09 / 2026' },
      { id: '2', name: 'Gangotri', date: '26 / 09 / 2026' },
      { id: '3', name: 'Kedarnath', date: '28 / 09 / 2026' },
    ],
    numTravellers: '2',

    // Legacy Fallback for downstream steps
    permitType: 'ilp',
    selectedZone: 'changthang',
    selectedCheckpost: 'tsaga_la',

    // Step 3: Travel & Vehicle Details
    travelMode: 'by_road',
    transportType: 'private_car',
    vehicleNumber: 'UP 16 AB 1234',
    driverName: 'Rajeev chauhan',
    fuelType: 'petrol',
    pucIssuedBy: 'Authorised PUC centre, Noida',
    pucCertNumber: 'PUC/2026/004821',
    pucValidUntil: '31 / 03 / 2027',

    // Step 4: Travellers in the group
    groupTravellers: [
      {
        id: '1',
        type: 'adult',
        fullName: 'Ankit Joshi',
        age: '58',
        gender: 'male',
        relationship: 'father',
        idDocType: 'aadhaar',
        docNumber: 'XXXX XXXX 4821',
        isExpanded: true,
      },
    ],

    // Fallbacks for downstream steps
    visitPurpose: 'tourism',
    startDate: '12/10/2026',
    endDate: '18/10/2026',
    durationDays: '7 days',
    hasMembers: false,
    members: [
      { id: '1', name: 'Ankit Joshi', age: '58', relation: 'father' }
    ],

    // Step 5: Health & Emergency
    medicalConditions: ['none'],
    conditionDetails: 'Mild altitude sensitivity',
    emergencyContactName: 'Sunita Joshi',
    emergencyContactNumber: '98110 22334',
    emergencyContactRelation: 'mother',
    isQualifiedDoctor: false,

    // Step 5 Fallbacks
    guideName: 'Tenzing Dorjee',
    guideLicense: 'LG-LDK-2024-0041',
    guidePhone: '9419123456',
    accommodationName: 'Pangong Eco Lake Camp, Spangmik',
    accommodationBookingRef: 'BK-LDK-88412',

    // Step 6: Documents & photo
    photoMode: 'passport',
    passportPhotoFileName: 'passport_photo_ramesh.jpg',
    passportPhotoUploaded: true,
    isCameraAllowed: false,
    livePhotoUri: '',
    supportingDocFileName: '',
    idProofUploaded: true,
    idProofFileName: 'Aadhaar_Card_Verified.pdf',
    itineraryUploaded: true,
    itineraryFileName: '7Day_Changthang_Pangong_Route_Plan.pdf',
    vehicleRcUploaded: true,
    vehicleRcFileName: 'DL01AB4402_Registration_Certificate.pdf',

    // Step 7: Review & declaration
    declarationTrueComplete: true,
    declarationEmergencyContact: true,

    // Step 7 Fallbacks & Undertakings
    undertakingSecurity: true,
    undertakingZeroWaste: true,
    undertakingOriginalId: true,

    // Step 8 & 9: Fee, Payment & Final Permit
    paymentMode: 'upi', // 'upi' | 'netbanking' | 'card' | 'offline'
    upiId: 'ramesh@upi',
    cardName: 'Ramesh Chandra Joshi',
    cardNumber: '4532 8891 0021 4482',
    cardExpiry: '11/29',
    cardCvv: '884',
    selectedBank: 'State Bank of India',
    offlineReceiptNumber: 'CH-2026-998821',
    permitNumber: 'UK-EAP-2026-004821',
    isSubmitted: false,
  });

  const scrollRef = useRef(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Verhoeff checksum (UIDAI) – the same rule Ux4gAadhaarInputField uses to show its error state.
  const isValidAadhaarChecksum = (digits) => {
    const d = [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
      [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
      [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
      [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
      [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
      [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
      [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
      [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
      [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
    ];
    const p = [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
      [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
      [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
      [9, 4, 5, 8, 1, 2, 7, 3, 6, 0],
      [4, 2, 8, 9, 5, 7, 0, 6, 3, 1],
      [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
      [7, 0, 4, 6, 9, 1, 5, 8, 2, 3],
    ];
    let c = 0;
    const reversed = String(digits).split('').reverse();
    for (let i = 0; i < reversed.length; i++) {
      c = d[c][p[i % 8][parseInt(reversed[i], 10)]];
    }
    return c === 0;
  };

  const isAadhaarDigitsValid = (digits) =>
    digits.length === 12 && !digits.startsWith('0') && !digits.startsWith('1') && isValidAadhaarChecksum(digits);

  const cleanAadhaar = (formData.aadhaarNumber || '').replace(/[^0-9]/g, '');
  const isAadhaarValid = isAadhaarDigitsValid(cleanAadhaar);

  const updateField = (key, value) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'startDate' || key === 'endDate') {
        if (next.startDate && next.endDate) {
          next.durationDays = '7 days';
        }
      }
      if (key === 'aadhaarNumber') {
        const digits = String(value).replace(/[^0-9]/g, '');
        if (isAadhaarDigitsValid(digits)) {
          triggerToast('12-digit Aadhaar verified. OTP section activated.');
        }
      }
      if (key === 'otp' && String(value).length === 6) {
        triggerToast('Aadhaar OTP authenticated successfully');
      }
      return next;
    });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSaveDraft = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
    const timeStr = formattedHours + ':' + formattedMinutes + ' ' + ampm;
    setSavedTime(timeStr);
    triggerToast('Draft saved successfully at ' + timeStr);
  };

  // Quick fill helper for testing validation and complete flow
  const handleQuickFillStep1 = () => {
    setFormData((prev) => ({
      ...prev,
      aadhaarNumber: '9845 2014 6612',
      consentAadhaar: true,
      otp: '123456',
      mobileNumber: '9999999999',
      email: 'abc@gmail.com',
      nationality: 'indian',
      permitRequiredFor: 'myself',
    }));
    setErrors({});
    triggerToast('Sample data filled for Step 1');
  };

  // Step 1 Validation Check - Comprehensive checks for all fields
  const handleContinueStep1 = () => {
    const errs = {};
    if (!cleanAadhaar) {
      errs.aadhaarNumber = 'Please enter your 12-digit Aadhaar number';
    } else if (cleanAadhaar.length < 12) {
      errs.aadhaarNumber = 'Aadhaar number must contain 12 digits (entered ' + cleanAadhaar.length + ' of 12)';
    } else if (cleanAadhaar.startsWith('0') || cleanAadhaar.startsWith('1')) {
      errs.aadhaarNumber = 'Aadhaar number cannot start with 0 or 1';
    } else if (!isValidAadhaarChecksum(cleanAadhaar)) {
      errs.aadhaarNumber = 'Please enter a valid Aadhaar number';
    }

    if (!formData.consentAadhaar) {
      errs.consentAadhaar = 'Aadhaar authentication consent is required to proceed';
    }

    // Only validate OTP if valid Aadhaar has been entered
    if (isAadhaarValid) {
      const cleanOtp = (formData.otp || '').replace(/[^0-9]/g, '');
      if (!cleanOtp) {
        errs.otp = 'Please enter the 6-digit OTP received on mobile';
      } else if (cleanOtp.length < 6) {
        errs.otp = 'Please enter complete 6-digit OTP (entered ' + cleanOtp.length + ' of 6)';
      }
    } else {
      errs.aadhaarNumber = errs.aadhaarNumber || 'Please enter valid 12-digit Aadhaar before OTP verification';
    }

    const cleanMobile = (formData.mobileNumber || '').trim().replace(/[^0-9]/g, '');
    if (!cleanMobile) {
      errs.mobileNumber = 'Mobile number is required';
    } else if (cleanMobile.length !== 10 || !['6', '7', '8', '9'].includes(cleanMobile[0])) {
      errs.mobileNumber = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9';
    }

    if (formData.email && formData.email.trim()) {
      const emailStr = formData.email.trim();
      const atIdx = emailStr.indexOf('@');
      const dotIdx = emailStr.lastIndexOf('.');
      if (atIdx < 1 || dotIdx <= atIdx + 1 || dotIdx === emailStr.length - 1) {
        errs.email = 'Please enter a valid email address (e.g. name@domain.com)';
      }
    }

    if (!formData.nationality) {
      errs.nationality = 'Please select your nationality';
    }

    if (!formData.permitRequiredFor) {
      errs.permitRequiredFor = 'Please select whom the permit is required for';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstError = Object.values(errs)[0];
      triggerToast(firstError);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setErrors({});
    setStep(2);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    triggerToast('Identity & eKYC verified successfully. Proceeding to Step 2.');
  };

  // Quick fill helper for Step 2
  const handleQuickFillStep2 = () => {
    setFormData((prev) => ({
      ...prev,
      tripStartDate: '24 / 09 / 2026',
      tripEndDate: '30 / 09 / 2026',
      tripPurpose: 'tourist',
      destinations: [
        { id: '1', name: 'Yamunotri', date: '25 / 09 / 2026' },
        { id: '2', name: 'Gangotri', date: '26 / 09 / 2026' },
        { id: '3', name: 'Kedarnath', date: '28 / 09 / 2026' },
      ],
      numTravellers: '2',
    }));
    setErrors({});
    triggerToast('Sample data filled for Step 2');
  };

  const handleDeleteDestination = (id) => {
    if (formData.destinations.length <= 1) {
      triggerToast('At least one destination is required for the permit');
      return;
    }
    const target = formData.destinations.find((d) => d.id === id);
    setFormData((prev) => ({
      ...prev,
      destinations: prev.destinations.filter((d) => d.id !== id),
    }));
    triggerToast('Removed ' + (target ? target.name : 'destination'));
  };

  const handleOpenAddDestModal = () => {
    setDestModalMode('add');
    setEditingDestId(null);
    setDestModalName('Badrinath');
    setDestModalDate('29 / 09 / 2026');
  };

  const handleOpenEditDestModal = (item) => {
    setDestModalMode('edit');
    setEditingDestId(item.id);
    setDestModalName(item.name);
    setDestModalDate(item.date || '');
  };

  const handleSaveDestModal = () => {
    if (!destModalName.trim()) {
      triggerToast('Please enter destination name');
      return;
    }
    if (destModalMode === 'add') {
      const newDest = {
        id: String(Date.now()),
        name: destModalName.trim(),
        date: destModalDate.trim() || '29 / 09 / 2026',
      };
      setFormData((prev) => ({
        ...prev,
        destinations: [...prev.destinations, newDest],
      }));
      triggerToast('Added ' + newDest.name + ' to itinerary');
    } else if (destModalMode === 'edit' && editingDestId) {
      setFormData((prev) => ({
        ...prev,
        destinations: prev.destinations.map((d) =>
          d.id === editingDestId
            ? { ...d, name: destModalName.trim(), date: destModalDate.trim() || d.date }
            : d
        ),
      }));
      triggerToast('Updated destination details');
    }
    setDestModalMode(null);
  };

  const handleCheckAvailability = () => {
    const count = formData.numTravellers || '2';
    triggerToast('Slots available: Quota open for ' + count + ' travellers across selected circuits');
  };

  // Step 2 Validation Check
  const handleContinueStep2 = () => {
    const errs = {};
    if (!formData.tripStartDate) {
      errs.tripStartDate = 'Please select trip start date';
    }
    if (!formData.tripEndDate) {
      errs.tripEndDate = 'Please select trip end date';
    }
    if (!formData.tripPurpose) {
      errs.tripPurpose = 'Please select purpose of visit';
    }
    if (!formData.destinations || formData.destinations.length === 0) {
      errs.destinations = 'At least one destination is required';
    } else {
      const missingDate = formData.destinations.find((d) => !d.date || !d.date.trim());
      if (missingDate) {
        errs.destinations = 'Please select date of visit for ' + missingDate.name;
      }
    }
    const cleanNum = parseInt(formData.numTravellers, 10);
    if (!formData.numTravellers || isNaN(cleanNum) || cleanNum < 1) {
      errs.numTravellers = 'Please enter a valid number of travellers (at least 1)';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstError = Object.values(errs)[0];
      triggerToast(firstError);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setErrors({});
    setStep(3);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    triggerToast('Trip details saved successfully. Proceeding to Step 3.');
  };

  // Quick fill helper for Step 3
  const handleQuickFillStep3 = () => {
    setFormData((prev) => ({
      ...prev,
      travelMode: 'by_road',
      transportType: 'private_car',
      vehicleNumber: 'UP 16 AB 1234',
      driverName: 'Rajeev chauhan',
      fuelType: 'petrol',
      pucIssuedBy: 'Authorised PUC centre, Noida',
      pucCertNumber: 'PUC/2026/004821',
      pucValidUntil: '31 / 03 / 2027',
    }));
    setErrors({});
    triggerToast('Sample data filled for Step 3');
  };

  // Step 3 Validation Check - Complete checks for Mode of travel, vehicle details & PUC
  const handleContinueStep3 = () => {
    const errs = {};
    if (!formData.travelMode) {
      errs.travelMode = 'Please select mode of travel';
    }
    if (!formData.transportType) {
      errs.transportType = 'Please select type of transportation';
    }
    if (!formData.vehicleNumber || !formData.vehicleNumber.trim()) {
      errs.vehicleNumber = 'Vehicle registration number is required';
    }
    if (!formData.driverName || !formData.driverName.trim()) {
      errs.driverName = "Driver's name is required";
    }
    if (!formData.fuelType) {
      errs.fuelType = 'Please select fuel type';
    }
    if (!formData.pucIssuedBy || !formData.pucIssuedBy.trim()) {
      errs.pucIssuedBy = 'Pollution certificate issuing centre is required';
    }
    if (!formData.pucCertNumber || !formData.pucCertNumber.trim()) {
      errs.pucCertNumber = 'Pollution certificate number is required';
    }
    if (!formData.pucValidUntil || !formData.pucValidUntil.trim()) {
      errs.pucValidUntil = 'PUC validity date is required';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstError = Object.values(errs)[0];
      triggerToast(firstError);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setErrors({});
    setStep(4);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    triggerToast('Travel & vehicle details saved. Proceeding to Step 4.');
  };

  const handleAddAdult = () => {
    const newId = String(Date.now());
    const count = formData.groupTravellers.length + 2;
    setFormData((prev) => ({
      ...prev,
      groupTravellers: [
        ...prev.groupTravellers,
        {
          id: newId,
          type: 'adult',
          fullName: '',
          age: '',
          gender: 'male',
          relationship: 'friend',
          idDocType: 'aadhaar',
          docNumber: '',
          isExpanded: true,
        },
      ],
    }));
    triggerToast('Added Traveller ' + count + ' (Adult)');
  };

  const handleAddMinor = () => {
    const newId = String(Date.now());
    const count = formData.groupTravellers.length + 2;
    setFormData((prev) => ({
      ...prev,
      groupTravellers: [
        ...prev.groupTravellers,
        {
          id: newId,
          type: 'minor',
          fullName: '',
          age: '',
          gender: 'male',
          relationship: 'son',
          idDocType: 'aadhaar',
          docNumber: '',
          isExpanded: true,
        },
      ],
    }));
    triggerToast('Added Traveller ' + count + ' (Minor)');
  };

  const handleDeleteTraveller = (id) => {
    const target = formData.groupTravellers.find((t) => t.id === id);
    setFormData((prev) => ({
      ...prev,
      groupTravellers: prev.groupTravellers.filter((t) => t.id !== id),
    }));
    triggerToast('Removed ' + (target && target.fullName ? target.fullName : 'traveller'));
  };

  const handleToggleTraveller = (id) => {
    setFormData((prev) => ({
      ...prev,
      groupTravellers: prev.groupTravellers.map((t) =>
        t.id === id ? { ...t, isExpanded: !t.isExpanded } : t
      ),
    }));
  };

  const handleUpdateTraveller = (id, key, value) => {
    setFormData((prev) => ({
      ...prev,
      groupTravellers: prev.groupTravellers.map((t) =>
        t.id === id ? { ...t, [key]: value } : t
      ),
    }));
    if (errors['traveller_' + id + '_' + key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next['traveller_' + id + '_' + key];
        return next;
      });
    }
  };

  // Step 4 Validation Check - Validate all group travellers
  const handleContinueStep4 = () => {
    const errs = {};
    formData.groupTravellers.forEach((t, idx) => {
      const num = idx + 2;
      if (!t.fullName || !t.fullName.trim()) {
        errs['traveller_' + t.id + '_fullName'] = 'Full name is required for Traveller ' + num;
      }
      if (!t.age || !t.age.trim()) {
        errs['traveller_' + t.id + '_age'] = 'Age is required for Traveller ' + num;
      }
      if (!t.gender) {
        errs['traveller_' + t.id + '_gender'] = 'Gender is required for Traveller ' + num;
      }
      if (!t.relationship) {
        errs['traveller_' + t.id + '_relationship'] = 'Relationship is required for Traveller ' + num;
      }
      if (!t.idDocType) {
        errs['traveller_' + t.id + '_idDocType'] = 'ID document is required for Traveller ' + num;
      }
      if (!t.docNumber || !t.docNumber.trim()) {
        errs['traveller_' + t.id + '_docNumber'] = 'Document number is required for Traveller ' + num;
      }
    });

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstError = Object.values(errs)[0];
      triggerToast(firstError);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setErrors({});
    setStep(5);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    triggerToast('Group travellers saved. Proceeding to Step 5.');
  };

  // Step 5: Toggle Medical Condition
  const handleToggleMedicalCondition = (id) => {
    setFormData((prev) => {
      let updated;
      if (id === 'none') {
        updated = prev.medicalConditions.includes('none') ? [] : ['none'];
      } else {
        const filtered = prev.medicalConditions.filter((c) => c !== 'none');
        if (filtered.includes(id)) {
          updated = filtered.filter((c) => c !== id);
        } else {
          updated = [...filtered, id];
        }
      }
      return { ...prev, medicalConditions: updated };
    });
    if (errors.medicalConditions) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.medicalConditions;
        return next;
      });
    }
  };

  // Step 5 Validation Check
  const handleContinueStep5 = () => {
    const errs = {};
    if (!formData.emergencyContactName || !formData.emergencyContactName.trim()) {
      errs.emergencyContactName = 'Contact name is required';
    }
    if (!formData.emergencyContactNumber || !formData.emergencyContactNumber.trim()) {
      errs.emergencyContactNumber = 'Contact number is required';
    } else if (formData.emergencyContactNumber.replace(/[^0-9]/g, '').length < 10) {
      errs.emergencyContactNumber = 'Please enter a valid 10-digit mobile number';
    }
    if (!formData.emergencyContactRelation) {
      errs.emergencyContactRelation = 'Relationship is required';
    }
    if (!formData.medicalConditions || formData.medicalConditions.length === 0) {
      errs.medicalConditions = 'Select the conditions that apply, or "None of these"';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstError = Object.values(errs)[0];
      triggerToast(firstError);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setErrors({});
    setStep(6);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    triggerToast('Health & emergency details saved. Proceeding to Step 6.');
  };

  // Live photograph: ask for camera access and capture a real photo (expo-image-picker).
  const handleAllowCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (permission && permission.granted === false) {
        triggerToast('Camera permission is required to take a live photograph.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions ? ImagePicker.MediaTypeOptions.Images : 'images',
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });
      if (!result || result.canceled) return;
      const asset = result.assets && result.assets.length ? result.assets[0] : null;
      if (!asset || !asset.uri) return;
      updateField('photoMode', 'live');
      updateField('livePhotoUri', asset.uri);
      updateField('isCameraAllowed', true);
      setErrors((prev) => {
        const next = { ...prev };
        delete next.photo;
        return next;
      });
      triggerToast('Live photograph captured.');
    } catch (e) {
      triggerToast('Could not open the camera. Please try again.');
    }
  };

  // Optional supporting document (expo-document-picker).
  const handleAttachSupportingDoc = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (!result || result.canceled) return;
      const asset = result.assets && result.assets.length ? result.assets[0] : null;
      if (!asset) return;
      if (asset.size && asset.size > 5 * 1024 * 1024) {
        triggerToast(asset.name + ' is larger than 5 MB. Please choose a smaller file.');
        return;
      }
      updateField('supportingDocFileName', asset.name || 'supporting_document');
      triggerToast('Supporting document attached: ' + (asset.name || 'document'));
    } catch (e) {
      triggerToast('Could not open the file picker. Please try again.');
    }
  };

  // Step 6 Validation Check
  const handleContinueStep6 = () => {
    const errs = {};
    if (formData.photoMode === 'live') {
      if (!formData.isCameraAllowed || !formData.livePhotoUri) {
        errs.photo = 'Allow camera access to take the live photograph, or upload a passport-size photograph';
      }
    } else if (!formData.passportPhotoUploaded) {
      errs.photo = 'Please upload a passport-size photograph';
    }
    if (!formData.idProofFileName) {
      errs.idProof = 'Identity document is required';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      triggerToast(Object.values(errs)[0]);
      return;
    }

    setErrors({});
    setStep(7);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    triggerToast('Documents & photo saved. Proceeding to Step 7.');
  };

  // Step 7 Validation Check - Review & declaration
  const handleContinueStep7 = () => {
    const errs = {};
    if (!formData.declarationTrueComplete) {
      errs.declarationTrueComplete = 'Please declare that everything above is true and complete';
    }
    if (!formData.declarationEmergencyContact) {
      errs.declarationEmergencyContact = 'Please confirm that your emergency contact knows they have been named';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstError = Object.values(errs)[0];
      triggerToast(firstError);
      return;
    }

    setErrors({});
    setStep(8);
    setFeeSubStep('summary');
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    triggerToast('Review & declaration confirmed. Proceeding to Step 8.');
  };

  // Step 8 Validation Check & Proceed to Step 9
  const handleContinueStep8 = () => {
    if (feeSubStep === 'summary') {
      setFeeSubStep('payment');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    const errs = {};
    if (formData.paymentMode === 'upi') {
      if (!formData.upiId || !formData.upiId.trim()) {
        errs.upiId = 'Please enter your UPI ID';
      } else if (!formData.upiId.includes('@')) {
        errs.upiId = 'Please enter a valid UPI ID (e.g. name@upi)';
      }
    } else if (formData.paymentMode === 'card') {
      if (!formData.cardName || !formData.cardName.trim()) {
        errs.cardName = 'Name on card is required';
      }
      if (!formData.cardNumber || !formData.cardNumber.trim()) {
        errs.cardNumber = 'Card number is required';
      }
      if (!formData.cardExpiry || !formData.cardExpiry.trim()) {
        errs.cardExpiry = 'Expiry date is required';
      }
      if (!formData.cardCvv || !formData.cardCvv.trim()) {
        errs.cardCvv = 'Security code is required';
      }
    } else if (formData.paymentMode === 'netbanking') {
      if (!formData.selectedBank || !formData.selectedBank.trim()) {
        errs.selectedBank = 'Please select your bank to proceed';
      }
    } else if (formData.paymentMode === 'offline') {
      if (!formData.offlineReceiptNumber || !formData.offlineReceiptNumber.trim()) {
        errs.offlineReceiptNumber = 'Challan or DD receipt number is required';
      }
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstError = Object.values(errs)[0];
      triggerToast(firstError);
      return;
    }

    setErrors({});
    const newPermitNum = formData.permitNumber || 'UK-EAP-2026-004821';
    setFormData((prev) => ({
      ...prev,
      isSubmitted: true,
      permitNumber: newPermitNum,
    }));
    
    // Show Redirecting Modal and securely transition to Step 9
    setIsRedirecting(true);
    setTimeout(() => {
      setIsRedirecting(false);
      setStep(9);
      triggerToast('Payment received! Permit issued: ' + newPermitNum);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }, 2800);
  };

  const handleContinue = () => {
    if (step === 1) handleContinueStep1();
    else if (step === 2) handleContinueStep2();
    else if (step === 3) handleContinueStep3();
    else if (step === 4) handleContinueStep4();
    else if (step === 5) handleContinueStep5();
    else if (step === 6) handleContinueStep6();
    else if (step === 7) handleContinueStep7();
    else if (step === 8) handleContinueStep8();
    else if (step === 9) {
      triggerToast('Permit ' + formData.permitNumber + ' is active. Returning to step 1.');
      setStep(1);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  const handlePrevious = () => {
    setIsRedirecting(false);
    if (step === 8 && feeSubStep === 'payment') {
      setFeeSubStep('summary');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    if (step > 1) {
      setErrors({});
      setStep((prev) => prev - 1);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  const jumpToStep = (targetStep) => {
    if (targetStep > step) {
      // Going forwards must pass the current step's validation, one step at a time.
      setIsNavMenuOpen(false);
      if (targetStep === step + 1) {
        handleContinue();
      } else {
        triggerToast('Please complete Step ' + step + ' and continue step by step.');
      }
      return;
    }
    setIsRedirecting(false);
    setErrors({});
    setStep(targetStep);
    if (targetStep === 8) {
      setFeeSubStep('summary');
    }
    setIsNavMenuOpen(false);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const activeMeta = STEP_METADATA[step] || STEP_METADATA[1];

  return (
    <Ux4gThemeProvider isDark={isDarkMode}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor={UX4GColors.primary} />

        {/* ─── GOV TOP BAR ─── */}
        <View style={styles.govTopBar}>
          <View style={styles.govLeft}>
            <View style={styles.flagBox}>
              <View style={{ flex: 1, backgroundColor: '#FF9933' }} />
              <View style={{ flex: 1, backgroundColor: '#FFFFFF' }} />
              <View style={{ flex: 1, backgroundColor: '#138808' }} />
            </View>
            <Text style={styles.govText}>Government of India</Text>
            <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" style={{ marginLeft: 4 }}>
              <Path
                d="M14 3h7v7M10 14L20 4M21 14v6a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1h6"
                stroke={UX4GColors.white}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 2a2 2 0 100 4 2 2 0 000-4zM7 8h10v2H7V8zm2 4h6v10H9V12z"
              fill={UX4GColors.white}
            />
          </Svg>
        </View>

        {/* ─── WHITE HEADER BAR ─── */}
        <View style={styles.whiteHeader}>
          <View style={styles.logoRow}>
            <NationalEmblem width={36} height={36} />
            <View style={{ width: 10 }} />
            <UnionLogo />
          </View>
          <TouchableOpacity
            style={styles.hamburgerBtn}
            activeOpacity={0.7}
            onPress={() => setIsNavMenuOpen(true)}
          >
            <View style={styles.hamburgerBar} />
            <View style={styles.hamburgerBar} />
            <View style={styles.hamburgerBar} />
          </TouchableOpacity>
        </View>

        {/* ─── SAVED STATUS BANNER (USING UX4GSTATUSBANNER) ─── */}
        {step < 9 && (
          <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 2 }}>
            <Ux4gStatusBanner
              variant="successLight"
              title=""
              leadingIcon={<View />}
              trailingIcon={
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                    <Circle cx="12" cy="12" r="9.5" stroke={UX4GColors.green} strokeWidth="1.8" />
                    <Path
                      d="M8.5 12.2L10.8 14.5L15.8 9.5"
                      stroke={UX4GColors.green}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                  <Text style={{ fontSize: 12.5, fontWeight: '600', color: UX4GColors.green800 }}>
                    {'Saved ' + savedTime}
                  </Text>
                </View>
              }
              contentAlignment="right"
              backgroundColor={themeColor('#f2fcef')}
              borderColor="transparent"
              height={36}
              marginStyle={{ marginHorizontal: 0, marginVertical: 0 }}
              containerStyle={{
                borderRadius: 8,
                elevation: 0,
                shadowOpacity: 0,
                justifyContent: 'center',
              }}
              paddingStyle={{ paddingVertical: 2, paddingHorizontal: 14 }}
            />
          </View>
        )}

        {/* ─── 9-SEGMENT STEPPER PROGRESS ─── */}
        <Ux4gCompactStepper
          totalSteps={9}
          currentStep={step}
          layout="centeredBetween"
          stepLabel={activeMeta.title}
          description={activeMeta.subtitle}
          onPrevious={handlePrevious}
          onNext={handleContinue}
          cumulative={true}
          activeColor={UX4GColors.primary}
          inactiveColor={UX4GColors.neutral300}
        />

        {/* ─── MAIN SCROLLABLE FORM BODY ─── */}
        <ScrollView
          ref={scrollRef}
          style={styles.mainScrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 1: IDENTITY & eKYC (USING OFFICIAL UX4G COMPONENTS)                   */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 1 && (
            <View style={styles.formContainer}>
              {/* SECTION 1: Aadhaar Verification */}
              <Text style={styles.sectionHeading}>Aadhaar Verification</Text>

              {/* Official UX4G Aadhaar Input Component */}
              <View style={styles.fieldGroup}>
                <Ux4gAadhaarInputField
                  label="Aadhaar number"
                  required
                  value={formData.aadhaarNumber}
                  onValueChange={(val) => updateField('aadhaarNumber', val)}
                  placeholder="xxxx xxxx xxxx"
                  showMaskToggle={true}
                  defaultMasked={true}
                  status={errors.aadhaarNumber ? 'error' : 'defaultStatus'}
                  caption={
                    errors.aadhaarNumber ||
                    '12-digit Aadhaar number. Masked as you type — the number is never shown in full again.'
                  }
                  size="large"
                />
              </View>

              {/* Official UX4G Checkbox for Aadhaar Consent */}
              <View style={{ marginTop: 2, marginBottom: 8 }}>
                <Ux4gCheckbox
                  label="I consent to Aadhaar authentication and eKYC"
                  isRequired
                  value={formData.consentAadhaar}
                  onChanged={(val) => updateField('consentAadhaar', !!val)}
                  hasError={!!errors.consentAadhaar}
                  description={errors.consentAadhaar}
                  descriptionVariant={errors.consentAadhaar ? 'error' : 'helper'}
                  size="medium"
                />
              </View>

              {/* Official UX4G 6-Digit OTP Input Component (Only displayed when valid 12-digit Aadhaar is entered) */}
              {isAadhaarValid && (
                <View style={[styles.fieldGroup, { marginTop: 14 }]}>
                  <Ux4gOtpInput
                    label="One-time password"
                    required
                    length={6}
                    value={formData.otp}
                    onChanged={(val) => updateField('otp', val)}
                    status={errors.otp ? 'error' : (formData.otp && formData.otp.length === 6) ? 'success' : 'defaultStatus'}
                    captionVariant="resendTimer"
                    autoCountdownSeconds={17}
                    captionLeadingText="Didn't receive OTP?"
                    captionTrailingText="Resend in"
                    onCaptionTrailingTap={() => triggerToast('New OTP sent to registered mobile: +91 ' + (formData.mobileNumber || '9999999999'))}
                  />
                  {errors.otp && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                      <Text style={{ fontSize: 12, color: UX4GColors.red600, fontWeight: '500' }}>
                        {errors.otp}
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Informational Callout Banner (No Aadhaar counter service - Using Ux4gStatusBanner) */}
              <Ux4gStatusBanner
                variant="infoLight"
                title="No Aadhaar? You can still apply in person."
                titleStyle={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: themeColor('#002329'),
                  lineHeight: 18,
                  includeFontPadding: false,
                }}
                leadingIcon={
                  <View
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: themeColor('#13c2c2'),
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginRight: -6,
                      marginTop: 1,
                    }}
                  >
                    <Text
                      style={{
                        color: themeColor('#ffffff'),
                        fontSize: 10.5,
                        fontWeight: '700',
                        fontStyle: 'italic',
                        lineHeight: 12,
                        includeFontPadding: false,
                      }}
                    >
                      i
                    </Text>
                  </View>
                }
                subtitleWidget={
                  <Text style={{ fontSize: 12, lineHeight: 17, color: themeColor('#475569'), marginTop: 2 }}>
                    {'Named counters are listed on the service page — you do not need an Aadhaar number to obtain this permit. '}
                    <Text
                      style={{ color: themeColor('#08979c'), fontWeight: '600' }}
                      onPress={() => triggerToast('Opening list of local district administrative counters')}
                    >
                      See the list of counters
                    </Text>
                  </Text>
                }
                paddingStyle={{ paddingHorizontal: 12, paddingVertical: 10 }}
                marginStyle={{ marginHorizontal: 0, marginVertical: 14 }}
                containerStyle={{
                  backgroundColor: themeColor('#e6fffb'),
                  borderColor: themeColor('#87e8de'),
                  borderWidth: 1,
                  borderRadius: 6,
                  elevation: 0,
                  shadowOpacity: 0,
                }}
              />

              {/* SECTION 2: Details Fetched from Aadhaar */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                <Text style={styles.sectionHeading}>Details Fetched from Aadhaar</Text>
                {formData.otp && formData.otp.length === 6 && (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: themeColor('#F0FDF4'),
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: themeColor('#BBF7D0'),
                      gap: 4,
                    }}
                  >
                    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                      <Circle cx={12} cy={12} r={10} stroke={themeColor('#16A34A')} strokeWidth={2.2} />
                      <Path d="M8 12l2.5 2.5L16 9" stroke={themeColor('#16A34A')} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
                    </Svg>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: themeColor('#166534') }}>Verified via eKYC</Text>
                  </View>
                )}
              </View>

              <View style={styles.readOnlyFieldGroup}>
                <Text style={styles.readOnlyLabel}>Full name</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>{formData.fullName}</Text>
                </View>
              </View>

              <View style={styles.readOnlyFieldGroup}>
                <Text style={styles.readOnlyLabel}>Date of birth</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>{formData.dob}</Text>
                </View>
              </View>

              <View style={styles.readOnlyFieldGroup}>
                <Text style={styles.readOnlyLabel}>Gender</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>{formData.gender}</Text>
                </View>
              </View>

              <View style={styles.readOnlyFieldGroup}>
                <Text style={styles.readOnlyLabel}>Permanent address</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>{formData.permanentAddress}</Text>
                </View>
              </View>

              <View style={styles.readOnlyFieldGroup}>
                <Text style={styles.readOnlyLabel}>City</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>{formData.city}</Text>
                </View>
              </View>

              <View style={styles.readOnlyFieldGroup}>
                <Text style={styles.readOnlyLabel}>District</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>{formData.district}</Text>
                </View>
              </View>

              <View style={styles.readOnlyFieldGroup}>
                <Text style={styles.readOnlyLabel}>State</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>{formData.state}</Text>
                </View>
              </View>

              <View style={styles.readOnlyFieldGroup}>
                <Text style={styles.readOnlyLabel}>PIN code</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyValue}>{formData.pincode}</Text>
                </View>
              </View>

              {/* SECTION 3: Other Details */}
              <Text style={[styles.sectionHeading, { marginTop: 24 }]}>Other Details</Text>

              {/* Mobile Number with Official Ux4gInputField */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Mobile number"
                  required
                  value={formData.mobileNumber}
                  onValueChange={(val) => updateField('mobileNumber', val.replace(/[^0-9]/g, ''))}
                  placeholder="9999999999"
                  type="number"
                  maxLength={10}
                  size="large"
                  status={errors.mobileNumber ? 'error' : 'defaultStatus'}
                  caption={errors.mobileNumber}
                  leadingIcon={
                    <Text style={{ fontSize: 13.5, fontWeight: '700', color: UX4GColors.neutral700, marginRight: 4 }}>
                      +91
                    </Text>
                  }
                />
              </View>

              {/* WhatsApp Checkbox with Official Ux4gCheckbox */}
              <View style={{ marginTop: 2, marginBottom: 12 }}>
                <Ux4gCheckbox
                  label="This is also my WhatsApp number"
                  value={formData.isWhatsAppSame}
                  onChanged={(val) => updateField('isWhatsAppSame', !!val)}
                  size="medium"
                />
              </View>

              {/* Email with Official Ux4gInputField */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Email"
                  value={formData.email}
                  onValueChange={(val) => updateField('email', val)}
                  placeholder="abc@gmail.com"
                  size="large"
                  status={errors.email ? 'error' : 'defaultStatus'}
                  caption={errors.email}
                />
              </View>

              {/* Nationality with Official Ux4gRadioButton */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Nationality<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <View style={styles.radioOptionGroup}>
                  <Ux4gRadioButton
                    label="Indian citizen"
                    value="indian"
                    groupValue={formData.nationality}
                    onChanged={(val) => updateField('nationality', val)}
                    size="medium"
                  />
                  <View style={{ height: 8 }} />
                  <Ux4gRadioButton
                    label="Foreign national"
                    value="foreign"
                    groupValue={formData.nationality}
                    onChanged={(val) => updateField('nationality', val)}
                    size="medium"
                  />
                </View>
                {errors.nationality && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                    <Text style={{ fontSize: 12, color: UX4GColors.red600, fontWeight: '500' }}>
                      {errors.nationality}
                    </Text>
                  </View>
                )}
              </View>

              {/* Permit Required For with Official Ux4gRadioButton */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Permit Required For<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <View style={styles.radioOptionGroup}>
                  <Ux4gRadioButton
                    label="Myself"
                    value="myself"
                    groupValue={formData.permitRequiredFor}
                    onChanged={(val) => updateField('permitRequiredFor', val)}
                    size="medium"
                  />
                  <View style={{ height: 8 }} />
                  <Ux4gRadioButton
                    label="Myself and my family"
                    value="family"
                    groupValue={formData.permitRequiredFor}
                    onChanged={(val) => updateField('permitRequiredFor', val)}
                    size="medium"
                  />
                  <View style={{ height: 8 }} />
                  <Ux4gRadioButton
                    label="Clients travelling with me, as an agent"
                    value="clients"
                    groupValue={formData.permitRequiredFor}
                    onChanged={(val) => updateField('permitRequiredFor', val)}
                    size="medium"
                  />
                </View>
                {errors.permitRequiredFor && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                    <Text style={{ fontSize: 12, color: UX4GColors.red600, fontWeight: '500' }}>
                      {errors.permitRequiredFor}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 2: TRIP DETAILS (EXACT MATCH TO DESIGN)                                */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 2 && (
            <View style={styles.formContainer}>
              <Text style={styles.sectionHeading}>Travel Dates</Text>

              {/* Trip start date* */}
              <View style={styles.fieldGroup}>
                <Ux4gDatePicker
                  label="Trip start date"
                  required
                  placeholder="Select date"
                  initialDate={parseDate(formData.tripStartDate)}
                  onDateSelected={(date) => updateField('tripStartDate', formatDate(date))}
                />
                {errors.tripStartDate ? (
                  <Text style={styles.errorText}>{errors.tripStartDate}</Text>
                ) : null}
              </View>

              {/* Trip end date* */}
              <View style={styles.fieldGroup}>
                <Ux4gDatePicker
                  label="Trip end date"
                  required
                  placeholder="Select date"
                  initialDate={parseDate(formData.tripEndDate)}
                  onDateSelected={(date) => updateField('tripEndDate', formatDate(date))}
                />
                {errors.tripEndDate ? (
                  <Text style={styles.errorText}>{errors.tripEndDate}</Text>
                ) : null}
              </View>

              {/* Purpose of visit* */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Purpose of visit<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <Ux4gSelectionDropdown
                  placeholder="Select purpose of visit"
                  options={TRIP_PURPOSE_OPTIONS}
                  selectedOptionIds={formData.tripPurpose ? [formData.tripPurpose] : ['tourist']}
                  onSelectionChange={(selected) => updateField('tripPurpose', selected[0] || 'tourist')}
                  size="l"
                  status={errors.tripPurpose ? 'error' : 'defaultStatus'}
                  description={errors.tripPurpose}
                />
              </View>

              {/* Section 2: Destination and Dates* */}
              <View style={{ marginTop: 24, marginBottom: 12 }}>
                <Text style={styles.sectionHeading}>
                  Destination and Dates<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                {errors.destinations ? (
                  <Text style={[styles.errorText, { marginBottom: 8 }]}>{errors.destinations}</Text>
                ) : null}
              </View>

              {/* Destination Cards */}
              {formData.destinations.map((item) => (
                <View key={item.id} style={styles.destinationCard}>
                  <View style={styles.destinationCardHeader}>
                    <Text style={styles.destinationName}>{item.name}</Text>
                    <View style={styles.cardActionsRow}>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => handleOpenEditDestModal(item)}
                        style={styles.cardActionBtn}
                      >
                        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                          <Path
                            d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
                            stroke={UX4GColors.neutral700}
                            strokeWidth={1.8}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </Svg>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => handleDeleteDestination(item.id)}
                        style={styles.cardActionBtn}
                      >
                        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                          <Path
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            stroke={UX4GColors.primary}
                            strokeWidth={1.8}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </Svg>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Ux4gDatePicker
                    label="Date of visit"
                    placeholder="Select date"
                    initialDate={parseDate(item.date)}
                    onDateSelected={(date) => {
                      const formatted = formatDate(date);
                      setFormData((prev) => ({
                        ...prev,
                        destinations: prev.destinations.map((d) =>
                          d.id === item.id ? { ...d, date: formatted } : d
                        ),
                      }));
                    }}
                  />
                </View>
              ))}

              {/* Button: Add destination */}
              <TouchableOpacity
                style={styles.addDestinationBtn}
                activeOpacity={0.8}
                onPress={handleOpenAddDestModal}
              >
                <Text style={styles.addDestinationBtnText}>Add destination</Text>
              </TouchableOpacity>

              {/* Button: Check availability */}
              <TouchableOpacity
                style={styles.checkAvailabilityBtn}
                activeOpacity={0.8}
                onPress={handleCheckAvailability}
              >
                <Text style={styles.checkAvailabilityBtnText}>Check availability</Text>
              </TouchableOpacity>

              {/* Section 3: Number of Travellers */}
              <Text style={[styles.sectionHeading, { marginTop: 24 }]}>Number of Travellers</Text>
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Number of travellers"
                  required
                  value={formData.numTravellers}
                  onValueChange={(val) => updateField('numTravellers', val.replace(/[^0-9]/g, ''))}
                  placeholder="2"
                  size="large"
                  keyboardType="numeric"
                  status={errors.numTravellers ? 'error' : 'defaultStatus'}
                  caption={errors.numTravellers}
                />
              </View>
            </View>
          )}

          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 3: TRAVEL & VEHICLE (EXACT MATCH TO DESIGN)                          */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 3 && (
            <View style={styles.formContainer}>
              {/* SECTION 1: Mode of Travel */}
              <Text style={styles.sectionHeading}>Mode of Travel</Text>

              {/* Mode of travel* */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Mode of travel<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <Ux4gSelectionDropdown
                  placeholder="Select mode of travel"
                  options={TRAVEL_MODE_OPTIONS}
                  selectedOptionIds={formData.travelMode ? [formData.travelMode] : ['by_road']}
                  onSelectionChange={(selected) => updateField('travelMode', selected[0] || 'by_road')}
                  size="l"
                  status={errors.travelMode ? 'error' : 'defaultStatus'}
                  description={errors.travelMode}
                />
              </View>

              {/* Type of transportation* */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Type of transportation<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <Ux4gSelectionDropdown
                  placeholder="Select type of transportation"
                  options={TRANSPORT_TYPE_OPTIONS}
                  selectedOptionIds={formData.transportType ? [formData.transportType] : ['private_car']}
                  onSelectionChange={(selected) => updateField('transportType', selected[0] || 'private_car')}
                  size="l"
                  status={errors.transportType ? 'error' : 'defaultStatus'}
                  description={errors.transportType}
                />
              </View>

              {/* SECTION 2: Vehicle Details */}
              <Text style={[styles.sectionHeading, { marginTop: 20 }]}>Vehicle Details</Text>

              {/* Vehicle registration number* */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Vehicle registration number"
                  required
                  value={formData.vehicleNumber}
                  onValueChange={(val) => updateField('vehicleNumber', val.toUpperCase())}
                  placeholder="UP 16 AB 1234"
                  size="large"
                  status={errors.vehicleNumber ? 'error' : 'defaultStatus'}
                  caption={errors.vehicleNumber}
                />
              </View>

              {/* Driver's name* */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Driver's name"
                  required
                  value={formData.driverName}
                  onValueChange={(val) => updateField('driverName', val)}
                  placeholder="Rajeev chauhan"
                  size="large"
                  status={errors.driverName ? 'error' : 'defaultStatus'}
                  caption={errors.driverName}
                />
              </View>

              {/* Fuel type* */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Fuel type<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <Ux4gSelectionDropdown
                  placeholder="Select fuel type"
                  options={FUEL_TYPE_OPTIONS}
                  selectedOptionIds={formData.fuelType ? [formData.fuelType] : ['petrol']}
                  onSelectionChange={(selected) => updateField('fuelType', selected[0] || 'petrol')}
                  size="l"
                  status={errors.fuelType ? 'error' : 'defaultStatus'}
                  description={errors.fuelType}
                />
              </View>

              {/* SECTION 3: Pollution Certificate Details */}
              <Text style={[styles.sectionHeading, { marginTop: 20 }]}>Pollution Certificate Details</Text>

              {/* Issued by* */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Issued by"
                  required
                  value={formData.pucIssuedBy}
                  onValueChange={(val) => updateField('pucIssuedBy', val)}
                  placeholder="Authorised PUC centre, Noida"
                  size="large"
                  status={errors.pucIssuedBy ? 'error' : 'defaultStatus'}
                  caption={errors.pucIssuedBy}
                />
              </View>

              {/* Certificate number* */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Certificate number"
                  required
                  value={formData.pucCertNumber}
                  onValueChange={(val) => updateField('pucCertNumber', val)}
                  placeholder="PUC/2026/004821"
                  size="large"
                  status={errors.pucCertNumber ? 'error' : 'defaultStatus'}
                  caption={errors.pucCertNumber}
                />
              </View>

              {/* Valid until* */}
              <View style={styles.fieldGroup}>
                <Ux4gDatePicker
                  label="Valid until"
                  required
                  placeholder="Select date"
                  initialDate={parseDate(formData.pucValidUntil)}
                  onDateSelected={(date) => updateField('pucValidUntil', formatDate(date))}
                />
                {errors.pucValidUntil ? (
                  <Text style={styles.errorText}>{errors.pucValidUntil}</Text>
                ) : null}
              </View>
            </View>
          )}

          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 4: TRAVELLERS IN THE GROUP                                           */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 4 && (
            <View style={styles.formContainer}>
              <Text style={styles.sectionHeading}>Traveller Details</Text>

              {/* Traveller 1 — you, the primary applicant */}
              <View style={styles.primaryApplicantCard}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setIsPrimaryCollapsed(!isPrimaryCollapsed)}
                  style={styles.travellerCardHeaderRow}
                >
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.travellerTitle}>Traveller 1 — you, the primary applicant</Text>
                    <Text style={styles.travellerSubtitle}>
                      {formData.fullName} · 34 · Male · from your eKYC
                    </Text>
                  </View>
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Path
                      d={isPrimaryCollapsed ? "M6 9l6 6 6-6" : "M18 15l-6-6-6 6"}
                      stroke={themeColor('#111827')}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </TouchableOpacity>

                {!isPrimaryCollapsed && (
                  <View style={styles.primaryApplicantDetails}>
                    <View style={styles.readOnlyRow}>
                      <Text style={styles.readOnlyLabel}>Full Name:</Text>
                      <Text style={styles.readOnlyValue}>{formData.fullName}</Text>
                    </View>
                    <View style={styles.readOnlyRow}>
                      <Text style={styles.readOnlyLabel}>DOB / Age:</Text>
                      <Text style={styles.readOnlyValue}>{formData.dob} (34 yrs)</Text>
                    </View>
                    <View style={styles.readOnlyRow}>
                      <Text style={styles.readOnlyLabel}>Gender:</Text>
                      <Text style={styles.readOnlyValue}>{formData.gender}</Text>
                    </View>
                    <View style={styles.readOnlyRow}>
                      <Text style={styles.readOnlyLabel}>Aadhaar Number:</Text>
                      <Text style={styles.readOnlyValue}>XXXX XXXX 1234 (Verified)</Text>
                    </View>
                    <View style={styles.readOnlyRow}>
                      <Text style={styles.readOnlyLabel}>Address:</Text>
                      <Text style={styles.readOnlyValue}>{formData.permanentAddress}, {formData.city}, {formData.state}</Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Dynamic Group Travellers (Traveller 2, 3, etc.) */}
              {formData.groupTravellers.map((traveller, index) => {
                const travellerNumber = index + 2;
                return (
                  <View key={traveller.id} style={styles.groupTravellerCard}>
                    {/* Header */}
                    <View style={styles.travellerCardHeaderRow}>
                      <Text style={styles.travellerTitle}>
                        Traveller {travellerNumber} — {traveller.type === 'minor' ? 'minor' : 'adult'}
                      </Text>
                      <View style={styles.cardActionsRow}>
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => handleDeleteTraveller(traveller.id)}
                          style={styles.cardActionBtn}
                        >
                          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                            <Path
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              stroke={UX4GColors.primary}
                              strokeWidth={1.8}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </Svg>
                        </TouchableOpacity>
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => handleToggleTraveller(traveller.id)}
                          style={styles.cardActionBtn}
                        >
                          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                            <Path
                              d={traveller.isExpanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"}
                              stroke={themeColor('#111827')}
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </Svg>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Inputs (when expanded) */}
                    {traveller.isExpanded && (
                      <View style={{ marginTop: 14 }}>
                        {/* Full name* */}
                        <View style={styles.fieldGroup}>
                          <Ux4gInputField
                            label="Full name"
                            required
                            value={traveller.fullName}
                            onValueChange={(val) => handleUpdateTraveller(traveller.id, 'fullName', val)}
                            placeholder="Ankit Joshi"
                            size="large"
                            status={errors['traveller_' + traveller.id + '_fullName'] ? 'error' : 'defaultStatus'}
                            caption={errors['traveller_' + traveller.id + '_fullName']}
                          />
                        </View>

                        {/* Age* */}
                        <View style={styles.fieldGroup}>
                          <Ux4gInputField
                            label="Age"
                            required
                            value={traveller.age}
                            onValueChange={(val) => handleUpdateTraveller(traveller.id, 'age', val)}
                            placeholder="58"
                            size="large"
                            keyboardType="numeric"
                            status={errors['traveller_' + traveller.id + '_age'] ? 'error' : 'defaultStatus'}
                            caption={errors['traveller_' + traveller.id + '_age']}
                          />
                        </View>

                        {/* Gender* */}
                        <View style={styles.fieldGroup}>
                          <Text style={styles.fieldLabel}>
                            Gender<Text style={styles.requiredAsterisk}>*</Text>
                          </Text>
                          <Ux4gSelectionDropdown
                            placeholder="Select gender"
                            options={GENDER_OPTIONS}
                            selectedOptionIds={traveller.gender ? [traveller.gender] : []}
                            onSelectionChange={(selected) =>
                              handleUpdateTraveller(traveller.id, 'gender', selected[0] || 'male')
                            }
                            size="l"
                            status={errors['traveller_' + traveller.id + '_gender'] ? 'error' : 'defaultStatus'}
                            description={errors['traveller_' + traveller.id + '_gender']}
                          />
                        </View>

                        {/* Relationship to you* */}
                        <View style={styles.fieldGroup}>
                          <Text style={styles.fieldLabel}>
                            Relationship to you<Text style={styles.requiredAsterisk}>*</Text>
                          </Text>
                          <Ux4gSelectionDropdown
                            placeholder="Select relationship"
                            options={RELATIONSHIP_OPTIONS}
                            selectedOptionIds={traveller.relationship ? [traveller.relationship] : []}
                            onSelectionChange={(selected) =>
                              handleUpdateTraveller(traveller.id, 'relationship', selected[0] || 'father')
                            }
                            size="l"
                            status={errors['traveller_' + traveller.id + '_relationship'] ? 'error' : 'defaultStatus'}
                            description={errors['traveller_' + traveller.id + '_relationship']}
                          />
                        </View>

                        {/* Identity document* */}
                        <View style={styles.fieldGroup}>
                          <Text style={styles.fieldLabel}>
                            Identity document<Text style={styles.requiredAsterisk}>*</Text>
                          </Text>
                          <Ux4gSelectionDropdown
                            placeholder="Select identity document"
                            options={ID_DOC_OPTIONS}
                            selectedOptionIds={traveller.idDocType ? [traveller.idDocType] : []}
                            onSelectionChange={(selected) =>
                              handleUpdateTraveller(traveller.id, 'idDocType', selected[0] || 'aadhaar')
                            }
                            size="l"
                            status={errors['traveller_' + traveller.id + '_idDocType'] ? 'error' : 'defaultStatus'}
                            description={errors['traveller_' + traveller.id + '_idDocType']}
                          />
                        </View>

                        {/* Document number* */}
                        <View style={styles.fieldGroup}>
                          <Ux4gInputField
                            label="Document number"
                            required
                            value={traveller.docNumber}
                            onValueChange={(val) => handleUpdateTraveller(traveller.id, 'docNumber', val)}
                            placeholder="XXXX XXXX 4821"
                            size="large"
                            status={errors['traveller_' + traveller.id + '_docNumber'] ? 'error' : 'defaultStatus'}
                            caption={errors['traveller_' + traveller.id + '_docNumber']}
                          />
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}

              {/* Add an adult button */}
              <TouchableOpacity
                style={styles.addAdultBtn}
                activeOpacity={0.8}
                onPress={handleAddAdult}
              >
                <Text style={styles.addAdultBtnText}>Add an adult</Text>
              </TouchableOpacity>

              {/* Add a minor button */}
              <TouchableOpacity
                style={styles.addMinorBtn}
                activeOpacity={0.8}
                onPress={handleAddMinor}
              >
                <Text style={styles.addMinorBtnText}>Add a minor</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 5: HEALTH & EMERGENCY                                                */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 5 && (
            <View style={styles.formContainer}>
              {/* SECTION 1: Medical Fitness Details */}
              <Text style={styles.sectionHeading}>Medical Fitness Details</Text>

              <View style={{ marginTop: 14, marginBottom: 16 }}>
                <Text style={styles.questionHeading}>
                  Do any of these apply to anyone on this permit?<Text style={styles.requiredAsterisk}>*</Text>
                </Text>

                <View style={{ gap: 10, marginTop: 10 }}>
                  {MEDICAL_CONDITIONS_OPTIONS.map((item) => (
                    <Ux4gCheckbox
                      key={item.id}
                      label={item.label}
                      value={formData.medicalConditions.includes(item.id)}
                      onChanged={() => handleToggleMedicalCondition(item.id)}
                      size="medium"
                    />
                  ))}
                </View>
                {errors.medicalConditions ? (
                  <Text style={[styles.errorText, { marginTop: 6 }]}>{errors.medicalConditions}</Text>
                ) : null}
              </View>

              {/* Tell us about the condition */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Tell us about the condition"
                  value={formData.conditionDetails}
                  onValueChange={(val) => updateField('conditionDetails', val)}
                  placeholder="Mild altitude sensitivity"
                  size="large"
                />
              </View>

              {/* SECTION 2: Emergency Contact Details */}
              <Text style={[styles.sectionHeading, { marginTop: 24 }]}>Emergency Contact Details</Text>

              {/* Contact name* */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Contact name"
                  required
                  value={formData.emergencyContactName}
                  onValueChange={(val) => updateField('emergencyContactName', val)}
                  placeholder="Sunita Joshi"
                  size="large"
                  status={errors.emergencyContactName ? 'error' : 'defaultStatus'}
                  caption={errors.emergencyContactName}
                />
              </View>

              {/* Contact number* */}
              <View style={styles.fieldGroup}>
                <Ux4gInputField
                  label="Contact number"
                  required
                  value={formData.emergencyContactNumber}
                  onValueChange={(val) => updateField('emergencyContactNumber', val)}
                  placeholder="98110 22334"
                  size="large"
                  keyboardType="phone-pad"
                  status={errors.emergencyContactNumber ? 'error' : 'defaultStatus'}
                  caption={errors.emergencyContactNumber}
                />
              </View>

              {/* Relationship* */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Relationship<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <Ux4gSelectionDropdown
                  placeholder="Select relationship"
                  options={RELATIONSHIP_OPTIONS}
                  selectedOptionIds={formData.emergencyContactRelation ? [formData.emergencyContactRelation] : ['mother']}
                  onSelectionChange={(selected) => updateField('emergencyContactRelation', selected[0] || 'mother')}
                  size="l"
                  status={errors.emergencyContactRelation ? 'error' : 'defaultStatus'}
                  description={errors.emergencyContactRelation}
                />
              </View>

              {/* SECTION 3: Assistance You Can Offer */}
              <Text style={[styles.sectionHeading, { marginTop: 24 }]}>Assistance You Can Offer</Text>

              <View style={{ marginTop: 10, marginBottom: 8 }}>
                <Ux4gCheckbox
                  label="I am a qualified doctor and willing to be contacted in an emergency"
                  value={formData.isQualifiedDoctor}
                  onChanged={(val) => updateField('isQualifiedDoctor', !!val)}
                  size="medium"
                />
              </View>
            </View>
          )}

          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 6: DOCUMENTS & PHOTO                                                 */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 6 && (
            <View style={styles.formContainer}>
              {/* CARD 1: Your photograph */}
              <View style={styles.photoAccordionCard}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setIsPhotoCardExpanded(!isPhotoCardExpanded)}
                  style={styles.accordionHeaderRow}
                >
                  <Text style={styles.accordionCardTitle}>Your photograph</Text>
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Path
                      d={isPhotoCardExpanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"}
                      stroke={themeColor('#111827')}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </TouchableOpacity>

                {isPhotoCardExpanded && (
                  <View style={{ marginTop: 16 }}>
                    {/* OPTION 1: Passport-size photograph* */}
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => updateField('photoMode', 'passport')}
                      style={styles.radioOptionHeaderRow}
                    >
                      <View style={[
                        styles.radioCircleOuter,
                        formData.photoMode === 'passport' && styles.radioCircleOuterSelected
                      ]}>
                        {formData.photoMode === 'passport' && <View style={styles.radioCircleInner} />}
                      </View>
                      <Text style={styles.photoOptionTitle}>
                        Passport-size photograph<Text style={styles.requiredAsterisk}>*</Text>
                      </Text>
                    </TouchableOpacity>

                    {/* Official UX4G FileUploader Component */}
                    <View style={{ marginTop: 4, marginBottom: 8 }}>
                      <Ux4gFileUploader
                        maxFiles={1}
                        maxFileSize={5 * 1024 * 1024}
                        allowedExtensions={['jpg', 'png', 'pdf']}
                        borderStyle="dashed"
                        buttonColor={UX4GColors.primary}
                        buttonBorderColor={UX4GColors.primary}
                        onFilesChanged={(files) => {
                          if (files && files.length > 0) {
                            updateField('photoMode', 'passport');
                            updateField('passportPhotoUploaded', true);
                            updateField('passportPhotoFileName', files[0].name);
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.photo;
                              return next;
                            });
                            triggerToast('Passport photo uploaded: ' + files[0].name);
                          } else if (formData.passportPhotoUploaded) {
                            // The uploaded photo was removed, so the requirement is unmet again.
                            updateField('passportPhotoUploaded', false);
                            updateField('passportPhotoFileName', '');
                          }
                        }}
                      />
                    </View>

                    <Text style={styles.fileHintText}>
                      JPG or PNG, 20 KB to 2 MB, one file.
                    </Text>

                    {/* OPTION 2: Live photograph* */}
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => updateField('photoMode', 'live')}
                      style={[styles.radioOptionHeaderRow, { marginTop: 14 }]}
                    >
                      <View style={[
                        styles.radioCircleOuter,
                        formData.photoMode === 'live' && styles.radioCircleOuterSelected
                      ]}>
                        {formData.photoMode === 'live' && <View style={styles.radioCircleInner} />}
                      </View>
                      <Text style={styles.photoOptionTitle}>
                        Live photograph<Text style={styles.requiredAsterisk}>*</Text>
                      </Text>
                    </TouchableOpacity>

                    {/* Camera Preview Area */}
                    <View style={styles.cameraPreviewBox}>
                      {formData.livePhotoUri ? (
                        <Image
                          source={{ uri: formData.livePhotoUri }}
                          style={{ width: 96, height: 128, borderRadius: 8 }}
                          resizeMode="cover"
                        />
                      ) : (
                      <Svg width={34} height={34} viewBox="0 0 24 24" fill="none">
                        <Path
                          d="M1 1l22 22M21 21H3a2 2 0 01-2-2V8a2 2 0 012-2h3l2-3h6l2 3h1.17M9.88 9.88a3 3 0 104.24 4.24"
                          stroke={UX4GColors.primary}
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </Svg>
                      )}
                      <Text style={styles.cameraOffText}>
                        {formData.livePhotoUri ? 'Live photograph captured' : 'Camera is off'}
                      </Text>
                    </View>

                    {/* Identity Verification Subtext */}
                    <Text style={styles.identityVerificationHeading}>Identity verification</Text>
                    <Text style={styles.identityVerificationText}>
                      We will take a live photo with your webcam and match it against your Aadhaar photo. No biometric data is stored on this device.
                    </Text>

                    {/* Action Buttons */}
                    <TouchableOpacity
                      style={styles.allowCameraBtn}
                      activeOpacity={0.85}
                      onPress={handleAllowCamera}
                    >
                      <Text style={styles.allowCameraBtnText}>{formData.livePhotoUri ? 'Retake' : 'Allow'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.verifyOtpInsteadBtn}
                      activeOpacity={0.85}
                      onPress={() => {
                        triggerToast('Verification mode switched to Aadhaar OTP.');
                      }}
                    >
                      <Text style={styles.verifyOtpInsteadBtnText}>Verify with OTP instead</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {errors.photo ? (
                <Text style={[styles.errorText, { marginTop: 6, marginBottom: 8 }]}>{errors.photo}</Text>
              ) : null}

              {/* CARD 2: Identity document */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setIsIdDocCardExpanded(!isIdDocCardExpanded)}
                style={styles.collapsedDocCard}
              >
                <View style={styles.accordionHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.accordionCardTitle}>Identity document</Text>
                    <Text style={styles.docCountSubtitle}>1 document · 1 uploaded</Text>
                  </View>
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Path
                      d={isIdDocCardExpanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"}
                      stroke={themeColor('#111827')}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>

                {/* Status Icon: Green Checkmark */}
                <View style={{ marginTop: 8 }}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                    <Circle cx="12" cy="12" r="10" fill={UX4GColors.green600} />
                    <Path d="M7.5 12l3 3 6-6" stroke={UX4GColors.white} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </View>

                {isIdDocCardExpanded && (
                  <View style={styles.docExpandedInner}>
                    <Text style={styles.docInnerFilename}>{formData.idProofFileName}</Text>
                    <Text style={styles.docInnerStatus}>Verified via UIDAI eKYC</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* CARD 3: Supporting documents */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setIsSupportingDocCardExpanded(!isSupportingDocCardExpanded)}
                style={styles.collapsedDocCard}
              >
                <View style={styles.accordionHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.accordionCardTitle}>Supporting documents</Text>
                    <Text style={styles.docCountSubtitle}>
                      {formData.supportingDocFileName ? '1 document · 1 uploaded' : '1 document · none uploaded yet'}
                    </Text>
                  </View>
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Path
                      d={isSupportingDocCardExpanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"}
                      stroke={themeColor('#111827')}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>

                {/* Status Icon: green check once attached, otherwise gray outline */}
                <View style={{ marginTop: 8 }}>
                  {formData.supportingDocFileName ? (
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                      <Circle cx="12" cy="12" r="10" fill={UX4GColors.green600} />
                      <Path d="M7.5 12l3 3 6-6" stroke={UX4GColors.white} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                    </Svg>
                  ) : (
                    <View style={styles.grayStatusCircleOutline} />
                  )}
                </View>

                {isSupportingDocCardExpanded && (
                  <View style={styles.docExpandedInner}>
                    <Text style={styles.docInnerFilename}>
                      {formData.supportingDocFileName || 'Optional: Route plan or permit exemption certificate'}
                    </Text>
                    <TouchableOpacity
                      style={styles.uploadSmallOutlineBtn}
                      onPress={handleAttachSupportingDoc}
                    >
                      <Text style={styles.uploadSmallOutlineBtnText}>
                        {formData.supportingDocFileName ? 'Replace Document' : '+ Attach Document'}
                      </Text>
                    </TouchableOpacity>
                    {formData.supportingDocFileName ? (
                      <TouchableOpacity
                        style={[styles.uploadSmallOutlineBtn, { marginTop: 8 }]}
                        onPress={() => updateField('supportingDocFileName', '')}
                      >
                        <Text style={styles.uploadSmallOutlineBtnText}>Remove</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 7: REVIEW & DECLARATION                                              */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 7 && (
            <View style={styles.formContainer}>
              <Text style={styles.sectionHeading}>Preview Your Application</Text>

              {/* Card 1: Step 1 · Identity & eKYC */}
              <View style={styles.reviewCardGreen}>
                <View style={styles.reviewCardHeader}>
                  <View style={styles.reviewCardLeft}>
                    <View style={styles.reviewIconCircleGreen}>
                      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                        <Path d="M5 13l4 4L19 7" stroke={UX4GColors.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                      </Svg>
                    </View>
                    <Text style={styles.reviewCardTitleGreen}>Step 1 · Identity & eKYC</Text>
                  </View>
                  <TouchableOpacity onPress={() => jumpToStep(1)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
                        fill={UX4GColors.neutral900}
                      />
                    </Svg>
                  </TouchableOpacity>
                </View>
                <Text style={styles.reviewCardSubTextGreen}>
                  Ramesh Chandra Joshi · Indian citizen permit for myself and my family
                </Text>
              </View>

              {/* Card 2: Step 2 · Trip details */}
              <View style={[styles.reviewCardGreen, { marginTop: 10 }]}>
                <View style={styles.reviewCardHeader}>
                  <View style={styles.reviewCardLeft}>
                    <View style={styles.reviewIconCircleGreen}>
                      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                        <Path d="M5 13l4 4L19 7" stroke={UX4GColors.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                      </Svg>
                    </View>
                    <Text style={styles.reviewCardTitleGreen}>Step 2 · Trip details</Text>
                  </View>
                  <TouchableOpacity onPress={() => jumpToStep(2)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
                        fill={UX4GColors.neutral900}
                      />
                    </Svg>
                  </TouchableOpacity>
                </View>
                <Text style={styles.reviewCardSubTextGreen}>
                  25–28 September 2026 · Yamunotri, Gangotri, Kedarnath · {formData.numTravellers || '2'} travellers
                </Text>
              </View>

              {/* Card 3: Step 3 · Travel & vehicle */}
              <View style={[styles.reviewCardGreen, { marginTop: 10 }]}>
                <View style={styles.reviewCardHeader}>
                  <View style={styles.reviewCardLeft}>
                    <View style={styles.reviewIconCircleGreen}>
                      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                        <Path d="M5 13l4 4L19 7" stroke={UX4GColors.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                      </Svg>
                    </View>
                    <Text style={styles.reviewCardTitleGreen}>Step 3 · Travel & vehicle</Text>
                  </View>
                  <TouchableOpacity onPress={() => jumpToStep(3)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
                        fill={UX4GColors.neutral900}
                      />
                    </Svg>
                  </TouchableOpacity>
                </View>
                <Text style={styles.reviewCardSubTextGreen}>
                  By road · {formData.vehicleNumber || 'UK07 AB 1234'} · pollution certificate valid to 31 March 2027
                </Text>
              </View>

              {/* Card 4: Step 4 · Travellers in the group */}
              <View style={[styles.reviewCardGreen, { marginTop: 10 }]}>
                <View style={styles.reviewCardHeader}>
                  <View style={styles.reviewCardLeft}>
                    <View style={styles.reviewIconCircleGreen}>
                      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                        <Path d="M5 13l4 4L19 7" stroke={UX4GColors.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                      </Svg>
                    </View>
                    <Text style={styles.reviewCardTitleGreen}>Step 4 · Travellers in the group</Text>
                  </View>
                  <TouchableOpacity onPress={() => jumpToStep(4)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
                        fill={UX4GColors.neutral900}
                      />
                    </Svg>
                  </TouchableOpacity>
                </View>
                <Text style={styles.reviewCardSubTextGreen}>
                  2 of 2 registered · each gets their own reference and QR
                </Text>
              </View>

              {/* Card 5: Step 5 · Health & emergency */}
              <View style={[styles.reviewCardGreen, { marginTop: 10 }]}>
                <View style={styles.reviewCardHeader}>
                  <View style={styles.reviewCardLeft}>
                    <View style={styles.reviewIconCircleGreen}>
                      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                        <Path d="M5 13l4 4L19 7" stroke={UX4GColors.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                      </Svg>
                    </View>
                    <Text style={styles.reviewCardTitleGreen}>Step 5 · Health & emergency</Text>
                  </View>
                  <TouchableOpacity onPress={() => jumpToStep(5)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
                        fill={UX4GColors.neutral900}
                      />
                    </Svg>
                  </TouchableOpacity>
                </View>
                <Text style={styles.reviewCardSubTextGreen}>
                  Emergency contact named and confirmed · no declared condition
                </Text>
              </View>

              {/* Card 6: Step 6 · Documents & photo */}
              <View style={[styles.reviewCardAmber, { marginTop: 10 }]}>
                <View style={styles.reviewCardHeader}>
                  <View style={styles.reviewCardLeft}>
                    <View style={styles.reviewIconCircleAmber}>
                      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                        <Path d="M12 6v7M12 17.5v.5" stroke={UX4GColors.white} strokeWidth={3.5} strokeLinecap="round" />
                      </Svg>
                    </View>
                    <Text style={styles.reviewCardTitleAmber}>Step 6 · Documents & photo</Text>
                  </View>
                  <TouchableOpacity onPress={() => jumpToStep(6)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
                        fill={UX4GColors.neutral900}
                      />
                    </Svg>
                  </TouchableOpacity>
                </View>
                <Text style={styles.reviewCardSubTextAmber}>
                  Live photograph not taken yet — everything else attached
                </Text>
              </View>

              {/* Section 2: Declaration */}
              <Text style={[styles.sectionHeading, { marginTop: 24, marginBottom: 14 }]}>Declaration</Text>

              <View style={{ marginBottom: 14 }}>
                <Ux4gCheckbox
                  label="I declare that everything above is true and complete"
                  isRequired
                  value={formData.declarationTrueComplete}
                  onChanged={(val) => updateField('declarationTrueComplete', !!val)}
                  size="medium"
                  hasError={!!errors.declarationTrueComplete}
                  description={errors.declarationTrueComplete}
                  descriptionVariant={errors.declarationTrueComplete ? 'error' : 'helper'}
                />
              </View>

              <View style={{ marginBottom: 8 }}>
                <Ux4gCheckbox
                  label="I confirm my emergency contact knows they have been named"
                  isRequired
                  value={formData.declarationEmergencyContact}
                  onChanged={(val) => updateField('declarationEmergencyContact', !!val)}
                  size="medium"
                  hasError={!!errors.declarationEmergencyContact}
                  description={errors.declarationEmergencyContact}
                  descriptionVariant={errors.declarationEmergencyContact ? 'error' : 'helper'}
                />
              </View>
            </View>
          )}

          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 8: FEE & PAYMENT                                                    */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 8 && (
            <View style={styles.formContainer}>
              {feeSubStep === 'summary' ? (
                <>
                  <Text style={styles.sectionHeading}>Fee Details</Text>

                  <View style={styles.feeCard}>
                    <Text style={styles.feeCardTitle}>
                      Entry and area permit · {formData.permitNumber || 'UK-EAP-2026-004821'}
                    </Text>

                    <View style={styles.feeRow}>
                      <Text style={styles.feeLabel}>Permit fee — 4-day trip, 2 travellers</Text>
                      <Text style={styles.feeValue}>₹600</Text>
                    </View>

                    <View style={styles.feeDivider} />

                    <View style={styles.feeRow}>
                      <Text style={styles.feeTotalLabel}>Total payable</Text>
                      <Text style={styles.feeTotalValue}>₹600</Text>
                    </View>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.sectionHeading}>Mode of Payment</Text>
                  <Text style={styles.paymentIntroSubText}>
                    ₹600 payable for {formData.permitNumber || 'UK-EAP-2026-004821'}.
                  </Text>

                  <View style={{ marginTop: 12 }}>
                    {/* Option 1: UPI */}
                    <Ux4gRadioButton
                      value="upi"
                      groupValue={formData.paymentMode}
                      onChanged={(val) => updateField('paymentMode', val)}
                      label="UPI"
                      description="Pay with any UPI app"
                      size="medium"
                      style={[
                        styles.paymentOptionCard,
                        formData.paymentMode === 'upi' && styles.paymentOptionCardSelected,
                      ]}
                      labelStyle={formData.paymentMode === 'upi' ? styles.paymentOptionTitleSelected : styles.paymentOptionTitle}
                      descriptionStyle={formData.paymentMode === 'upi' ? styles.paymentOptionSubSelected : styles.paymentOptionSub}
                    />

                    {/* Option 2: Net Banking */}
                    <Ux4gRadioButton
                      value="netbanking"
                      groupValue={formData.paymentMode}
                      onChanged={(val) => updateField('paymentMode', val)}
                      label="Net Banking"
                      description="60+ banks supported"
                      size="medium"
                      style={[
                        styles.paymentOptionCard,
                        formData.paymentMode === 'netbanking' && styles.paymentOptionCardSelected,
                      ]}
                      labelStyle={formData.paymentMode === 'netbanking' ? styles.paymentOptionTitleSelected : styles.paymentOptionTitle}
                      descriptionStyle={formData.paymentMode === 'netbanking' ? styles.paymentOptionSubSelected : styles.paymentOptionSub}
                    />

                    {/* Option 3: Debit / Credit Card */}
                    <Ux4gRadioButton
                      value="card"
                      groupValue={formData.paymentMode}
                      onChanged={(val) => updateField('paymentMode', val)}
                      label="Debit / Credit Card"
                      description="Visa, MasterCard, RuPay"
                      size="medium"
                      style={[
                        styles.paymentOptionCard,
                        formData.paymentMode === 'card' && styles.paymentOptionCardSelected,
                      ]}
                      labelStyle={formData.paymentMode === 'card' ? styles.paymentOptionTitleSelected : styles.paymentOptionTitle}
                      descriptionStyle={formData.paymentMode === 'card' ? styles.paymentOptionSubSelected : styles.paymentOptionSub}
                    />

                    {/* Option 4: Already paid offline */}
                    <Ux4gRadioButton
                      value="offline"
                      groupValue={formData.paymentMode}
                      onChanged={(val) => updateField('paymentMode', val)}
                      label="Already paid offline"
                      description="Demand draft or counter payment ..."
                      size="medium"
                      style={[
                        styles.paymentOptionCard,
                        formData.paymentMode === 'offline' && styles.paymentOptionCardSelected,
                      ]}
                      labelStyle={formData.paymentMode === 'offline' ? styles.paymentOptionTitleSelected : styles.paymentOptionTitle}
                      descriptionStyle={formData.paymentMode === 'offline' ? styles.paymentOptionSubSelected : styles.paymentOptionSub}
                    />
                  </View>

                  {/* Mode 1 Details: UPI */}
                  {formData.paymentMode === 'upi' && (
                    <View style={{ marginTop: 16 }}>
                      <Text style={styles.sectionHeading}>Enter UPI ID</Text>
                      <View style={{ marginTop: 8 }}>
                        <Ux4gInputField
                          label="UPI ID"
                          isRequired
                          placeholder="e.g. name@upi"
                          value={formData.upiId}
                          onChangeText={(text) => updateField('upiId', text)}
                          hasError={!!errors.upiId}
                          description={errors.upiId}
                          size="large"
                        />
                      </View>
                    </View>
                  )}

                  {/* Mode 2 Details: Debit / Credit Card (Screen 10) */}
                  {formData.paymentMode === 'card' && (
                    <View style={{ marginTop: 16 }}>
                      <Text style={styles.sectionHeading}>Enter Card Details</Text>
                      <View style={{ marginTop: 8 }}>
                        <Ux4gInputField
                          label="Name on card"
                          isRequired
                          placeholder="As printed on the card"
                          value={formData.cardName}
                          onChangeText={(text) => updateField('cardName', text)}
                          hasError={!!errors.cardName}
                          description={errors.cardName}
                          size="large"
                        />
                      </View>
                      <View style={{ marginTop: 12 }}>
                        <Ux4gInputField
                          label="Card number"
                          isRequired
                          placeholder="XXXX - XXXX - XXXX - XXXX"
                          value={formData.cardNumber}
                          onChangeText={(text) => updateField('cardNumber', text)}
                          hasError={!!errors.cardNumber}
                          description={errors.cardNumber}
                          size="large"
                          keyboardType="numeric"
                        />
                      </View>
                      <View style={{ marginTop: 12 }}>
                        <Ux4gInputField
                          label="Expiry date"
                          isRequired
                          placeholder="MM/YY"
                          value={formData.cardExpiry}
                          onChangeText={(text) => updateField('cardExpiry', text)}
                          hasError={!!errors.cardExpiry}
                          description={errors.cardExpiry}
                          size="large"
                        />
                      </View>
                      <View style={{ marginTop: 12 }}>
                        <Ux4gInputField
                          label="Security code"
                          isRequired
                          placeholder="XXX"
                          value={formData.cardCvv}
                          onChangeText={(text) => updateField('cardCvv', text)}
                          hasError={!!errors.cardCvv}
                          description={errors.cardCvv}
                          size="large"
                          keyboardType="numeric"
                          secureTextEntry
                        />
                      </View>
                    </View>
                  )}

                  {/* Mode 3 Details: Net Banking (Screen 11) */}
                  {formData.paymentMode === 'netbanking' && (
                    <View style={{ marginTop: 16 }}>
                      <Text style={styles.sectionHeading}>Choose Your Bank</Text>
                      <View style={{ marginTop: 10 }}>
                        <View style={styles.bankLabelRow}>
                          <Text style={styles.bankLabelText}>Bank</Text>
                          <Text style={styles.bankLabelRequired}>*</Text>
                        </View>

                        <TouchableOpacity
                          style={[
                            styles.bankDropdownTrigger,
                            !isBankDropdownOpen && styles.bankDropdownTriggerClosed,
                            !!errors.selectedBank && { borderColor: UX4GColors.error },
                          ]}
                          activeOpacity={0.85}
                          onPress={() => setIsBankDropdownOpen(!isBankDropdownOpen)}
                        >
                          <Text
                            style={
                              formData.selectedBank
                                ? styles.bankDropdownTriggerTextSelected
                                : styles.bankDropdownTriggerText
                            }
                          >
                            {formData.selectedBank || 'Select your bank'}
                          </Text>
                          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                            {isBankDropdownOpen ? (
                              <Path
                                d="M18 15l-6-6-6 6"
                                stroke={UX4GColors.neutral700}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            ) : (
                              <Path
                                d="M6 9l6 6 6-6"
                                stroke={UX4GColors.neutral700}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            )}
                          </Svg>
                        </TouchableOpacity>

                        {isBankDropdownOpen && (
                          <View style={styles.bankDropdownList}>
                            {BANK_OPTIONS.map((bank, bIdx) => (
                              <TouchableOpacity
                                key={bank}
                                style={[
                                  styles.bankDropdownItem,
                                  formData.selectedBank === bank && styles.bankDropdownItemActive,
                                  bIdx === BANK_OPTIONS.length - 1 && { borderBottomWidth: 0 },
                                ]}
                                activeOpacity={0.7}
                                onPress={() => {
                                  updateField('selectedBank', bank);
                                  setIsBankDropdownOpen(false);
                                }}
                              >
                                <Text
                                  style={[
                                    styles.bankDropdownItemText,
                                    formData.selectedBank === bank && styles.bankDropdownItemTextActive,
                                  ]}
                                >
                                  {bank}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        )}
                        {!!errors.selectedBank && (
                          <Text style={styles.bankErrorText}>{errors.selectedBank}</Text>
                        )}
                      </View>
                    </View>
                  )}

                  {/* Mode 4 Details: Offline Payment */}
                  {formData.paymentMode === 'offline' && (
                    <View style={{ marginTop: 16 }}>
                      <Text style={styles.sectionHeading}>Offline Challan / Counter Payment</Text>
                      <View style={{ marginTop: 8 }}>
                        <Ux4gInputField
                          label="Challan / DD reference number"
                          isRequired
                          placeholder="e.g. CH-2026-998821"
                          value={formData.offlineReceiptNumber}
                          onChangeText={(text) => updateField('offlineReceiptNumber', text)}
                          hasError={!!errors.offlineReceiptNumber}
                          description={errors.offlineReceiptNumber}
                          size="large"
                        />
                      </View>
                    </View>
                  )}
                </>
              )}
            </View>
          )}

          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {/* STEP 9: ACKNOWLEDGEMENT & CREDENTIAL (FINAL SCREEN)                       */}
          {/* ═════════════════════════════════════════════════════════════════════════ */}
          {step === 9 && (
            <View style={styles.formContainer}>
              {/* Section 1: Permit Details */}
              <Text style={styles.sectionHeading}>Permit Details</Text>

              {/* Status Alert Banner (Success) */}
              <View style={styles.permitSuccessAlert}>
                <View style={styles.permitSuccessBadge}>
                  <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M20 6L9 17l-5-5"
                      stroke={themeColor('#FFFFFF')}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>
                <Text style={styles.permitSuccessText}>
                  Permit {formData.permitNumber || 'UK-EAP-2026-004821'} issued on 24 September 2026, valid 25–28 September. Carry it printed or on your phone and be ready to show it at the checkpoint.
                </Text>
              </View>

              {/* Permit Reference */}
              <View style={{ marginTop: 18 }}>
                <Text style={styles.permitReferenceLabel}>Permit reference</Text>
                <Text style={styles.permitReferenceValue}>4821 7730 2609</Text>
              </View>

              {/* QR Code Container Card */}
              <View style={styles.qrCardContainer}>
                <Svg width={220} height={220} viewBox="0 0 29 29">
                  <Path d={PERMIT_QR_PATH_D} fill={themeColor('#111827')} />
                </Svg>
              </View>

              {/* Action Buttons below QR Code */}
              <TouchableOpacity
                style={styles.primaryDownloadPermitBtn}
                activeOpacity={0.85}
                onPress={() => triggerToast('Downloading permit ' + (formData.permitNumber || 'UK-EAP-2026-004821') + '...')}
              >
                <Text style={styles.primaryDownloadPermitBtnText}>Download permit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondarySavePhoneBtn}
                activeOpacity={0.85}
                onPress={() => triggerToast('Permit credentials saved to phone')}
              >
                <Text style={styles.secondarySavePhoneBtnText}>Save to phone</Text>
              </TouchableOpacity>

              {/* Section 2: Travellers on This Permit */}
              <Text style={[styles.sectionHeading, { marginTop: 28 }]}>
                Travellers on This Permit
              </Text>

              {/* Traveller 1 */}
              <View style={styles.travellerCredentialCard}>
                <Text style={styles.travellerNameTitle}>
                  {formData.fullName || 'Ramesh Chandra Joshi'} — primary
                </Text>
                <Text style={styles.travellerRefNumber}>4821 7730 2609</Text>

                <TouchableOpacity
                  style={styles.travellerDownloadBtn}
                  activeOpacity={0.85}
                  onPress={() => triggerToast('Downloading permit pass for ' + (formData.fullName || 'Ramesh Chandra Joshi'))}
                >
                  <Text style={styles.travellerDownloadBtnText}>Download</Text>
                </TouchableOpacity>
              </View>

              {/* Traveller 2 */}
              <View style={[styles.travellerCredentialCard, { marginTop: 12 }]}>
                <Text style={styles.travellerNameTitle}>
                  {formData.groupMembers?.[0]?.name || 'Ankit Joshi'} — {formData.groupMembers?.[0]?.relation || 'father'}
                </Text>
                <Text style={styles.travellerRefNumber}>4821 7730 2610</Text>

                <TouchableOpacity
                  style={styles.travellerDownloadBtn}
                  activeOpacity={0.85}
                  onPress={() => triggerToast('Downloading permit pass for ' + (formData.groupMembers?.[0]?.name || 'Ankit Joshi'))}
                >
                  <Text style={styles.travellerDownloadBtnText}>Download</Text>
                </TouchableOpacity>
              </View>

              {/* Section 3: Verification at the Checkpoint */}
              <Text style={[styles.sectionHeading, { marginTop: 28 }]}>
                Verification at the Checkpoint
              </Text>

              {/* Checkpoint Info Box */}
              <View style={styles.checkpointInfoAlert}>
                <View style={styles.checkpointInfoBadge}>
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Circle cx={12} cy={12} r={10} fill={themeColor('#0D9488')} />
                    <Path
                      d="M12 16v-4M12 8h.01"
                      stroke={themeColor('#FFFFFF')}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                    />
                  </Svg>
                </View>
                <Text style={styles.checkpointInfoText}>
                  Verification happens in person at the checkpoint. Until an officer has verified you there, the visit certificate below stays locked — nothing you can do here releases it.
                </Text>
              </View>

              {/* Numbered instructions */}
              <View style={styles.checkpointInstructionsList}>
                <View style={styles.checkpointInstructionRow}>
                  <Text style={styles.checkpointInstructionNum}>1.</Text>
                  <Text style={styles.checkpointInstructionText}>
                    Carry the permit, printed or on your phone.
                  </Text>
                </View>
                <View style={styles.checkpointInstructionRow}>
                  <Text style={styles.checkpointInstructionNum}>2.</Text>
                  <Text style={styles.checkpointInstructionText}>
                    Show it at the checkpoint on the way in.
                  </Text>
                </View>
                <View style={styles.checkpointInstructionRow}>
                  <Text style={styles.checkpointInstructionNum}>3.</Text>
                  <Text style={styles.checkpointInstructionText}>
                    An officer verifies you in person against your live photograph.
                  </Text>
                </View>
                <View style={styles.checkpointInstructionRow}>
                  <Text style={styles.checkpointInstructionNum}>4.</Text>
                  <Text style={styles.checkpointInstructionText}>
                    The visit certificate is released here once that verification is recorded.
                  </Text>
                </View>
              </View>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* ─── STICKY BOTTOM ACTIONS BAR ─── */}
        <View style={styles.bottomActionBar}>
          <TouchableOpacity
            style={styles.primaryContinueBtn}
            activeOpacity={0.85}
            onPress={handleContinue}
          >
            <Text style={styles.primaryContinueBtnText}>
              {step === 8 && feeSubStep === 'payment' && formData.paymentMode === 'netbanking'
                ? 'Continue to bank'
                : step === 8 && feeSubStep === 'payment' && formData.paymentMode === 'offline'
                ? 'Submit challan'
                : step === 8 && feeSubStep === 'payment'
                ? 'Pay ₹600'
                : step === 9
                ? 'Back to my permits'
                : 'Continue'}
            </Text>
          </TouchableOpacity>

          {step !== 9 && (
            <TouchableOpacity
              style={styles.secondarySaveDraftBtn}
              activeOpacity={0.85}
              onPress={handleSaveDraft}
            >
              <Text style={styles.secondarySaveDraftBtnText}>Save as draft</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ─── REDIRECTING MODAL (Using UX4G Design System Components: Ux4gModal & Ux4gSpinner) ─── */}
        <Ux4gModal
          visible={isRedirecting}
          onDismiss={() => {
            setIsRedirecting(false);
            setStep(9);
            triggerToast('Payment received! Permit issued: ' + (formData.permitNumber || 'UK-EAP-2026-004821'));
          }}
          alignment="centered"
          leadingItem="icon"
          leadingIcon={
            <Ux4gSpinner
              size={42}
              color={UX4GColors.primary}
              strokeWidth={4.5}
            />
          }
          showHeader={true}
          headerTitle="Redirecting.."
          showDescription={true}
          descriptionText="Please do not close or refresh this page. We are securely processing your payment."
          showDividers={false}
          showSubtitle={false}
          showBody={false}
          showFooter={false}
          showCloseButton={false}
          cornerRadius={16}
          backgroundColor={UX4GColors.white}
        />

        {/* ─── HAMBURGER SIDE DRAWER MODAL ─── */}
        <Modal
          visible={isNavMenuOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setIsNavMenuOpen(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setIsNavMenuOpen(false)}
          >
            <View style={styles.sideDrawerContent}>
              <View style={styles.drawerHeader}>
                <Text style={styles.drawerTitle}>Permit Steps (1–9)</Text>
                <TouchableOpacity onPress={() => setIsNavMenuOpen(false)}>
                  <Text style={styles.drawerCloseText}>✕</Text>
                </TouchableOpacity>
              </View>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.drawerStepItem, step === s && styles.drawerStepItemActive]}
                  onPress={() => jumpToStep(s)}
                >
                  <Text
                    style={[styles.drawerStepItemText, step === s && styles.drawerStepItemTextActive]}
                  >
                    Step {s}: {STEP_METADATA[s].title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ─── ADD / EDIT DESTINATION MODAL ─── */}
        <Modal
          visible={destModalMode !== null}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setDestModalMode(null)}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setDestModalMode(null)}
          >
            <TouchableOpacity
              style={styles.modalCard}
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={styles.modalTitle}>
                {destModalMode === 'add' ? 'Add Destination' : 'Edit Destination'}
              </Text>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Destination Name<Text style={styles.requiredAsterisk}>*</Text>
                </Text>
                <TextInput
                  style={styles.singleLineInput}
                  value={destModalName}
                  onChangeText={setDestModalName}
                  placeholder="e.g. Badrinath"
                  placeholderTextColor={UX4GColors.neutral400}
                />
              </View>
              <View style={[styles.fieldGroup, { marginTop: 12 }]}>
                <Text style={styles.fieldLabel}>Date of visit</Text>
                <TextInput
                  style={styles.singleLineInput}
                  value={destModalDate}
                  onChangeText={setDestModalDate}
                  placeholder="DD / MM / YYYY"
                  placeholderTextColor={UX4GColors.neutral400}
                />
              </View>
              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setDestModalMode(null)}
                >
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleSaveDestModal}
                >
                  <Text style={styles.modalSaveBtnText}>
                    {destModalMode === 'add' ? 'Add destination' : 'Save changes'}
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        {/* ─── TOAST NOTIFICATION ─── */}
        {toastMessage && (
          <View style={styles.toastContainer}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        )}
      </SafeAreaView>
    </Ux4gThemeProvider>
  );
}

const createLightStyles = () => ({
  safeArea: {
    flex: 1,
    backgroundColor: UX4GColors.white,
  },
  govTopBar: {
    backgroundColor: UX4GColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  govLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagBox: {
    width: 18,
    height: 12,
    marginRight: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  govText: {
    color: UX4GColors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  whiteHeader: {
    backgroundColor: UX4GColors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: UX4GColors.neutral200,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hamburgerBtn: {
    width: 36,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: UX4GColors.primary200,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 7,
  },
  hamburgerBar: {
    width: 18,
    height: 2,
    backgroundColor: UX4GColors.primary,
    marginVertical: 1.5,
    borderRadius: 1,
  },
  savedBannerContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  savedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: UX4GColors.green50,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
  },
  savedText: {
    color: UX4GColors.green800,
    fontSize: 12,
    fontWeight: '600',
  },
  stepperContainer: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: UX4GColors.neutral100,
  },
  progressSegmentsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  progressSegmentActive: {
    backgroundColor: UX4GColors.primary,
  },
  progressSegmentInactive: {
    backgroundColor: UX4GColors.neutral200,
  },
  stepCounterText: {
    textAlign: 'center',
    fontSize: 13.5,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    marginTop: 10,
  },
  stepperNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  navArrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navArrowBtnActive: {
    borderColor: UX4GColors.primary300,
  },
  navArrowBtnDisabled: {
    borderColor: UX4GColors.neutral200,
    opacity: 0.5,
  },
  stepperCenterInfo: {
    flex: 1,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  stepTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: UX4GColors.primary,
  },
  stepSubtitleText: {
    fontSize: 12.5,
    color: UX4GColors.neutral700,
    textAlign: 'center',
    marginTop: 3,
    lineHeight: 16,
  },
  mainScrollView: {
    flex: 1,
    backgroundColor: UX4GColors.white,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 175,
    flexGrow: 1,
  },
  formContainer: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    marginBottom: 12,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: UX4GColors.neutral800,
    marginBottom: 6,
  },
  requiredAsterisk: {
    color: UX4GColors.red600,
    marginLeft: 2,
  },
  calloutCard: {
    flexDirection: 'row',
    backgroundColor: '#F0FDFA', // Soft cyan / turquoise tint matching image
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  calloutIconCol: {
    marginRight: 10,
    paddingTop: 1,
  },
  calloutCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#0D9488',
    justifyContent: 'center',
    alignItems: 'center',
  },
  calloutInfoIcon: {
    color: UX4GColors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  calloutBodyText: {
    fontSize: 12,
    color: '#0F766E',
    lineHeight: 17,
  },
  calloutLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D9488',
    marginTop: 4,
    textDecorationLine: 'underline',
  },
  readOnlyFieldGroup: {
    marginBottom: 10,
  },
  readOnlyLabel: {
    fontSize: 12.5,
    fontWeight: '500',
    color: UX4GColors.neutral700,
    marginBottom: 4,
  },
  readOnlyBox: {
    height: 44,
    borderRadius: 8,
    backgroundColor: '#E5E7EB', // Neutral grey filled box matching image
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  readOnlyValue: {
    fontSize: 13.5,
    fontWeight: '500',
    color: UX4GColors.neutral800,
  },
  radioOptionGroup: {
    marginTop: 4,
  },
  docItemCard: {
    borderWidth: 1,
    borderColor: UX4GColors.neutral200,
    borderRadius: 8,
    padding: 14,
    backgroundColor: UX4GColors.white,
  },
  docHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  docIconCircleGreen: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: UX4GColors.green600,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  docItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.neutral900,
  },
  docSubText: {
    fontSize: 12,
    color: UX4GColors.neutral600,
    marginBottom: 10,
  },
  reviewCardGreen: {
    backgroundColor: '#f2fcef',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  reviewCardAmber: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  reviewCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reviewCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  reviewIconCircleGreen: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#16a34a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  reviewIconCircleAmber: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#f59e0b',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  reviewCardTitleGreen: {
    fontSize: 14,
    fontWeight: '700',
    color: '#166534',
  },
  reviewCardTitleAmber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#b45309',
  },
  reviewCardSubTextGreen: {
    fontSize: 12,
    color: '#15803d',
    marginTop: 2,
    lineHeight: 17,
  },
  reviewCardSubTextAmber: {
    fontSize: 12,
    color: '#b45309',
    marginTop: 2,
    lineHeight: 17,
  },
  feeCard: {
    backgroundColor: UX4GColors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 16,
    marginTop: 4,
  },
  feeCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feeLabel: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
    paddingRight: 12,
    lineHeight: 20,
  },
  feeValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  feeDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 14,
  },
  feeTotalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  feeTotalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  paymentIntroSubText: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 4,
    lineHeight: 18,
  },
  paymentOptionCard: {
    backgroundColor: UX4GColors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
  },
  paymentOptionCardSelected: {
    backgroundColor: '#F5F3FF',
    borderColor: '#8B5CF6',
    borderWidth: 1.5,
  },
  paymentOptionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  paymentOptionTitleSelected: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4A2BC2',
  },
  paymentOptionSub: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  paymentOptionSubSelected: {
    fontSize: 13,
    color: '#6D28D9',
    marginTop: 2,
  },
  bankLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  bankLabelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  bankLabelRequired: {
    fontSize: 14,
    fontWeight: '700',
    color: UX4GColors.error,
    marginLeft: 2,
  },
  bankDropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#7C3AED',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: UX4GColors.white,
  },
  bankDropdownTriggerClosed: {
    borderColor: '#E5E7EB',
  },
  bankDropdownTriggerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  bankDropdownTriggerTextSelected: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  bankDropdownList: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    backgroundColor: UX4GColors.white,
    marginTop: 4,
    overflow: 'hidden',
  },
  bankDropdownItem: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  bankDropdownItemActive: {
    backgroundColor: '#F5F3FF',
  },
  bankDropdownItemText: {
    fontSize: 14,
    color: '#374151',
  },
  bankDropdownItemTextActive: {
    fontSize: 14,
    color: '#4A2BC2',
    fontWeight: '600',
  },
  bankErrorText: {
    fontSize: 12,
    color: UX4GColors.error,
    marginTop: 4,
  },
  errorText: {
    fontSize: 12,
    color: UX4GColors.error,
    marginTop: 4,
  },
  addMemberBtn: {
    borderWidth: 1,
    borderColor: UX4GColors.primary300,
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  addMemberBtnText: {
    color: UX4GColors.primary,
    fontSize: 13.5,
    fontWeight: '600',
  },
  step9TopContainer: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 20,
  },
  step9SuccessOuterCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: UX4GColors.green100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  step9SuccessInnerCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: UX4GColors.green600,
    justifyContent: 'center',
    alignItems: 'center',
  },
  step9Heading: {
    fontSize: 20,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    marginBottom: 8,
  },
  step9Description: {
    fontSize: 13.5,
    color: UX4GColors.neutral600,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  step9DetailsCard: {
    backgroundColor: UX4GColors.green50,
    borderWidth: 1,
    borderColor: UX4GColors.green300,
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
  },
  step9DetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
  },
  step9DetailLabel: {
    fontSize: 13,
    color: UX4GColors.neutral700,
  },
  step9DetailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    textAlign: 'right',
  },
  bottomActionBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: UX4GColors.neutral200,
    backgroundColor: UX4GColors.white,
  },
  primaryContinueBtn: {
    backgroundColor: UX4GColors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryContinueBtnText: {
    color: UX4GColors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  secondarySaveDraftBtn: {
    backgroundColor: UX4GColors.white,
    borderWidth: 1,
    borderColor: UX4GColors.primary300,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  secondarySaveDraftBtnText: {
    color: UX4GColors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  sideDrawerContent: {
    width: '78%',
    height: '100%',
    backgroundColor: UX4GColors.white,
    padding: 20,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: UX4GColors.neutral200,
    marginBottom: 12,
  },
  drawerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: UX4GColors.neutral900,
  },
  drawerCloseText: {
    fontSize: 18,
    color: UX4GColors.neutral500,
    fontWeight: '600',
    padding: 4,
  },
  drawerStepItem: {
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginBottom: 4,
  },
  drawerStepItemActive: {
    backgroundColor: UX4GColors.primary50,
  },
  drawerStepItemText: {
    fontSize: 13,
    color: UX4GColors.neutral700,
  },
  drawerStepItemTextActive: {
    color: UX4GColors.primary,
    fontWeight: '700',
  },
  toastContainer: {
    position: 'absolute',
    bottom: 90,
    left: 20,
    right: 20,
    backgroundColor: UX4GColors.neutral900,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  toastText: {
    color: UX4GColors.white,
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  // ─── STEP 2: TRIP DETAILS & DESTINATIONS ───
  destinationCard: {
    backgroundColor: UX4GColors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.neutral200,
    padding: 16,
    marginBottom: 12,
  },
  destinationCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  destinationName: {
    fontSize: 15,
    fontWeight: '700',
    color: UX4GColors.neutral900,
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardActionBtn: {
    padding: 4,
  },
  addDestinationBtn: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.primary,
    backgroundColor: UX4GColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  addDestinationBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.primary,
  },
  checkAvailabilityBtn: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.neutral300,
    backgroundColor: UX4GColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  checkAvailabilityBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.neutral900,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: UX4GColors.white,
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    marginBottom: 16,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 20,
  },
  modalCancelBtn: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: UX4GColors.neutral300,
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: UX4GColors.neutral700,
  },
  modalSaveBtn: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: UX4GColors.primary,
  },
  modalSaveBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: UX4GColors.white,
  },
  // ─── STEP 4: TRAVELLERS IN THE GROUP ───
  primaryApplicantCard: {
    backgroundColor: UX4GColors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.neutral200,
    padding: 16,
    marginTop: 14,
  },
  groupTravellerCard: {
    backgroundColor: UX4GColors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.neutral200,
    padding: 16,
    marginTop: 14,
  },
  travellerCardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  travellerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    marginBottom: 4,
  },
  travellerSubtitle: {
    fontSize: 12,
    color: UX4GColors.neutral600,
    lineHeight: 16,
  },
  primaryApplicantDetails: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: UX4GColors.neutral100,
  },
  readOnlyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  readOnlyLabel: {
    fontSize: 12,
    color: UX4GColors.neutral600,
  },
  readOnlyValue: {
    fontSize: 12,
    fontWeight: '600',
    color: UX4GColors.neutral900,
  },
  addAdultBtn: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.primary,
    backgroundColor: UX4GColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  addAdultBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.primary,
  },
  addMinorBtn: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.primary,
    backgroundColor: UX4GColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  addMinorBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.primary,
  },
  singleLineInput: {
    height: 44,
    borderWidth: 1,
    borderColor: UX4GColors.neutral300,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: UX4GColors.neutral900,
    backgroundColor: UX4GColors.white,
  },
  singleLineInputError: {
    borderColor: UX4GColors.red600,
  },
  questionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    lineHeight: 20,
  },
  // ─── STEP 6: DOCUMENTS & PHOTO ───
  photoAccordionCard: {
    backgroundColor: UX4GColors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.neutral200,
    padding: 16,
    marginBottom: 12,
  },
  accordionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accordionCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: UX4GColors.neutral900,
  },
  radioOptionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  radioCircleOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: UX4GColors.neutral400,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleOuterSelected: {
    borderColor: UX4GColors.primary,
    borderWidth: 2,
  },
  radioCircleInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: UX4GColors.primary,
  },
  photoOptionTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: UX4GColors.neutral900,
  },
  uploadDropzone: {
    borderWidth: 1.5,
    borderColor: UX4GColors.primary,
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: UX4GColors.white,
  },
  dropzoneTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    marginTop: 8,
  },
  dropzoneSubtitle: {
    fontSize: 12,
    color: UX4GColors.neutral600,
    marginTop: 4,
  },
  orDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 14,
  },
  orDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: UX4GColors.neutral200,
  },
  orDividerText: {
    fontSize: 12,
    color: UX4GColors.neutral500,
    marginHorizontal: 12,
  },
  uploadBtnBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: UX4GColors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: UX4GColors.white,
  },
  uploadBtnBoxText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.primary,
  },
  fileHintText: {
    fontSize: 12,
    color: UX4GColors.neutral600,
    marginTop: 8,
    marginBottom: 6,
  },
  cameraPreviewBox: {
    backgroundColor: '#E0DAFB',
    borderRadius: 12,
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    marginBottom: 14,
  },
  cameraOffText: {
    fontSize: 13,
    fontWeight: '600',
    color: UX4GColors.primary,
    marginTop: 8,
  },
  identityVerificationHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: UX4GColors.neutral900,
    marginBottom: 4,
  },
  identityVerificationText: {
    fontSize: 12,
    color: UX4GColors.neutral600,
    lineHeight: 18,
    marginBottom: 14,
  },
  allowCameraBtn: {
    backgroundColor: UX4GColors.primary,
    borderRadius: 8,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allowCameraBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.white,
  },
  verifyOtpInsteadBtn: {
    borderWidth: 1,
    borderColor: UX4GColors.primary,
    backgroundColor: UX4GColors.white,
    borderRadius: 8,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  verifyOtpInsteadBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.primary,
  },
  collapsedDocCard: {
    backgroundColor: UX4GColors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: UX4GColors.neutral200,
    padding: 16,
    marginBottom: 12,
  },
  docCountSubtitle: {
    fontSize: 12,
    color: UX4GColors.neutral600,
    marginTop: 2,
  },
  grayStatusCircleOutline: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: UX4GColors.neutral300,
  },
  docExpandedInner: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: UX4GColors.neutral100,
  },
  docInnerFilename: {
    fontSize: 13,
    fontWeight: '600',
    color: UX4GColors.neutral900,
  },
  docInnerStatus: {
    fontSize: 12,
    color: UX4GColors.green700,
    marginTop: 2,
  },
  uploadSmallOutlineBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: UX4GColors.primary,
  },
  uploadSmallOutlineBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: UX4GColors.primary,
  },
  redirectModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  redirectModalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingTop: 32,
    paddingBottom: 28,
    paddingHorizontal: 26,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 10,
  },
  redirectModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 18,
    marginBottom: 8,
    textAlign: 'center',
  },
  redirectModalDesc: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#4B5563',
    textAlign: 'center',
  },
  permitSuccessAlert: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  permitSuccessBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  permitSuccessText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#15803D',
    flex: 1,
  },
  permitReferenceLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  permitReferenceValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  qrCardContainer: {
    backgroundColor: UX4GColors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryDownloadPermitBtn: {
    backgroundColor: UX4GColors.primary,
    borderRadius: 8,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  primaryDownloadPermitBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.white,
  },
  secondarySavePhoneBtn: {
    backgroundColor: UX4GColors.white,
    borderWidth: 1,
    borderColor: UX4GColors.primary300,
    borderRadius: 8,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  secondarySavePhoneBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: UX4GColors.primary,
  },
  travellerCredentialCard: {
    backgroundColor: UX4GColors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 16,
  },
  travellerNameTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  travellerRefNumber: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 14,
  },
  travellerDownloadBtn: {
    backgroundColor: UX4GColors.white,
    borderWidth: 1,
    borderColor: UX4GColors.primary300,
    borderRadius: 8,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  travellerDownloadBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: UX4GColors.primary,
  },
  checkpointInfoAlert: {
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  checkpointInfoBadge: {
    marginRight: 10,
    marginTop: 2,
  },
  checkpointInfoText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#0F766E',
    flex: 1,
  },
  checkpointInstructionsList: {
    marginTop: 14,
  },
  checkpointInstructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  checkpointInstructionNum: {
    fontSize: 13,
    color: '#4B5563',
    width: 20,
    lineHeight: 20,
  },
  checkpointInstructionText: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 20,
    flex: 1,
  },

});

applyUx4gColorScheme(false);
`;
  }, []);

  const handleDownloadZip = async () => {
    try {
      setIsDownloadingZip(true);
      const blob = await generateEntryAndAreaPermitZip({
        appCode: fullAppCodeString,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ux4g-entry-and-area-permit-flow.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setToastMessage('ZIP file downloaded successfully!');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (e) {
      console.error(e);
      setToastMessage('Failed to download ZIP file.');
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const snackUrl = useMemo(() => {
    return `https://snack.expo.dev/embedded/${SNACK_ID}?platform=android&supportedPlatforms=ios,android&preview=true&hideNavigation=true&hideDevTools=true&hideConsole=true&theme=${
      isDark ? 'dark' : 'light'
    }`;
  }, [isDark]);

  return (
    <div
      style={{
        padding: '24px 32px',
        maxWidth: 1200,
        margin: '0 auto',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Top Section Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: isDark ? UX4GColors.neutral50 : UX4GColors.neutral900,
                margin: 0,
              }}
            >
              Entry and Area Permit Flow
            </h1>
            <span
              style={{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 600,
                backgroundColor: isDark ? UX4GColors.primary800 : UX4GColors.primary50,
                color: UX4GColors.primary600,
                border: `1px solid ${isDark ? UX4GColors.primary700 : UX4GColors.primary200}`,
              }}
            >
              Service Pattern • 9-Step Complete Flow
            </span>
          </div>
          <p
            style={{
              fontSize: 14,
              margin: 0,
              color: isDark ? UX4GColors.neutral400 : UX4GColors.neutral500,
              maxWidth: 720,
              lineHeight: 1.5,
            }}
          >
            Citizen service pattern for Inner Line Permit (ILP), Protected Area Permit (PAP), and Restricted Area Permit (RAP) entry into designated protected or border areas.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button
            onClick={handleDownloadZip}
            disabled={isDownloadingZip}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              backgroundColor: UX4GColors.primary600,
              color: UX4GColors.white,
              border: 'none',
              cursor: isDownloadingZip ? 'wait' : 'pointer',
              boxShadow: '0 2px 8px rgba(79, 70, 229, 0.3)',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
              {isDownloadingZip ? 'hourglass_top' : 'download'}
            </span>
            {isDownloadingZip ? 'Preparing ZIP...' : 'Download Code (ZIP)'}
          </button>
        </div>
      </div>

      {/* Global Toast Alert */}
      {toastMessage && (
        <div
          style={{
            marginBottom: 16,
            padding: '10px 16px',
            borderRadius: 8,
            backgroundColor: isDark ? UX4GColors.neutral800 : UX4GColors.green50,
            border: `1px solid ${isDark ? UX4GColors.neutral700 : UX4GColors.green300}`,
            color: isDark ? UX4GColors.neutral100 : UX4GColors.green800,
            fontSize: 13,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: UX4GColors.green600 }}>
            check_circle
          </span>
          {toastMessage}
        </div>
      )}

      {/* --- EXPO SNACK EMBED CONTAINER --- */}
      <div
        className={`wb-preview-area ${isDark ? 'dark' : ''}`}
        style={{
          position: 'relative',
          padding: 0,
          overflow: 'hidden',
          borderRadius: 8,
          minHeight: 880,
          backgroundColor: isDark ? UX4GColors.neutral800 : UX4GColors.neutral50,
          border: `1px solid ${isDark ? UX4GColors.neutral700 : UX4GColors.neutral200}`,
        }}
      >
        <iframe sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerPolicy="strict-origin-when-cross-origin"
          src={snackUrl}
          style={{
            width: '100%',
            height: '880px',
            border: 'none',
            borderRadius: '8px',
            display: 'block',
          }}
          title="Expo Snack Entry and Area Permit Flow Preview"
        />
      </div>
    </div>
  );
};

export default EntryAndAreaPermitFlowDoc;
