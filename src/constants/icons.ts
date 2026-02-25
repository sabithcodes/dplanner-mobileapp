/**
 * Centralized Icon Library for DSaver App
 * 
 * All icons are from react-native-vector-icons/Ionicons
 * Usage: import { ICONS } from '../constants/icons';
 *        <Icon name={ICONS.HOME.ACTIVE} size={24} color={COLORS.primary} />
 */

export const ICONS = {
  // Navigation Icons (Bottom Tab Bar)
  HOME: {
    ACTIVE: 'home',
    INACTIVE: 'home-outline',
  },
  BUDGET: {
    ACTIVE: 'wallet',
    INACTIVE: 'wallet-outline',
  },
  EXPENSES: {
    ACTIVE: 'cash',
    INACTIVE: 'cash-outline',
  },
  LOANS: {
    ACTIVE: 'calculator',
    INACTIVE: 'calculator-outline',
  },
  MORE: {
    ACTIVE: 'grid',
    INACTIVE: 'grid-outline',
  },

  // Authentication Icons
  AUTH: {
    PERSON: 'person-outline',
    EMAIL: 'mail-outline',
    PHONE: 'call-outline',
    PASSWORD: 'lock-closed-outline',
    EYE_OPEN: 'eye-outline',
    EYE_CLOSED: 'eye-off-outline',
    LOGIN: 'log-in-outline',
    LOGOUT: 'log-out-outline',
    REGISTER: 'person-add-outline',
  },

  // Profile Icons
  PROFILE: {
    AVATAR: 'person',
    ADMIN: 'shield-checkmark',
    USER: 'person',
    EDIT: 'create-outline',
    SETTINGS: 'settings-outline',
  },

  // Financial Icons
  FINANCIAL: {
    WALLET: 'wallet-outline',
    CASH: 'cash-outline',
    CARD: 'card-outline',
    BANK: 'business-outline',
    MONEY: 'cash',
    CALCULATOR: 'calculator-outline',
    CHART_UP: 'trending-up-outline',
    CHART_DOWN: 'trending-down-outline',
    PIE_CHART: 'pie-chart-outline',
    BAR_CHART: 'bar-chart-outline',
    STATS: 'stats-chart-outline',
  },

  // Action Icons
  ACTIONS: {
    ADD: 'add-circle-outline',
    DELETE: 'trash-outline',
    EDIT: 'create-outline',
    SAVE: 'checkmark-circle-outline',
    CANCEL: 'close-circle-outline',
    SEARCH: 'search-outline',
    FILTER: 'filter-outline',
    REFRESH: 'refresh-outline',
    DOWNLOAD: 'download-outline',
    UPLOAD: 'cloud-upload-outline',
    SHARE: 'share-social-outline',
  },

  // Menu & Navigation
  MENU: {
    GRID: 'grid-outline',
    LIST: 'list-outline',
    MENU: 'menu-outline',
    MORE: 'ellipsis-horizontal',
    CHEVRON_RIGHT: 'chevron-forward',
    CHEVRON_LEFT: 'chevron-back',
    CHEVRON_UP: 'chevron-up',
    CHEVRON_DOWN: 'chevron-down',
    ARROW_RIGHT: 'arrow-forward-outline',
    ARROW_LEFT: 'arrow-back-outline',
  },

  // Category Icons
  CATEGORIES: {
    FOOD: 'restaurant-outline',
    TRANSPORT: 'car-outline',
    SHOPPING: 'cart-outline',
    ENTERTAINMENT: 'game-controller-outline',
    HEALTH: 'fitness-outline',
    EDUCATION: 'school-outline',
    UTILITIES: 'flash-outline',
    HOUSING: 'home-outline',
    TAGS: 'pricetags-outline',
  },

  // Status Icons
  STATUS: {
    SUCCESS: 'checkmark-circle',
    ERROR: 'close-circle',
    WARNING: 'alert-circle',
    INFO: 'information-circle',
    PENDING: 'time-outline',
    COMPLETED: 'checkmark-done',
  },

  // Document & Data Icons
  DOCUMENTS: {
    RECEIPT: 'receipt-outline',
    DOCUMENT: 'document-text-outline',
    FOLDER: 'folder-outline',
    FILE: 'document-outline',
    REPORT: 'bar-chart-outline',
    CALENDAR: 'calendar-outline',
    CLOCK: 'time-outline',
  },

  // Communication Icons
  COMMUNICATION: {
    NOTIFICATION: 'notifications-outline',
    MESSAGE: 'chatbubble-outline',
    MAIL: 'mail-outline',
    CALL: 'call-outline',
    HELP: 'help-circle-outline',
    SUPPORT: 'chatbubbles-outline',
  },

  // Utility Icons
  UTILITY: {
    LOCATION: 'location-outline',
    CAMERA: 'camera-outline',
    IMAGE: 'image-outline',
    LINK: 'link-outline',
    COPY: 'copy-outline',
    CLIPBOARD: 'clipboard-outline',
    QR_CODE: 'qr-code-outline',
  },

  // Special Icons
  SPECIAL: {
    STAR: 'star',
    STAR_OUTLINE: 'star-outline',
    HEART: 'heart',
    HEART_OUTLINE: 'heart-outline',
    BOOKMARK: 'bookmark',
    BOOKMARK_OUTLINE: 'bookmark-outline',
    FLAG: 'flag',
    FLAG_OUTLINE: 'flag-outline',
  },
} as const;

// Type-safe icon names
export type IconName = string;

// Helper function to get icon by category
export const getIcon = (category: keyof typeof ICONS, name: string): IconName => {
  const iconCategory = ICONS[category] as any;
  return iconCategory[name] || 'help-circle-outline';
};

// Common icon sizes
export const ICON_SIZES = {
  TINY: 12,
  SMALL: 16,
  MEDIUM: 20,
  LARGE: 24,
  XLARGE: 32,
  XXLARGE: 48,
  HUGE: 64,
  AVATAR: 70,
} as const;

export default ICONS;
