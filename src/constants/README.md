# 📁 Constants Directory

This directory contains centralized constants used throughout the DSaver app.

## 📄 Files:

### 1. **colors.ts**
Centralized color definitions for the app theme.

**Usage:**
```typescript
import { COLORS } from '../constants/colors';

<View style={{ backgroundColor: COLORS.primary }} />
```

---

### 2. **icons.ts** ⭐ NEW!
Centralized icon library for all icons used in the app.

**Quick Start:**
```typescript
import Icon from 'react-native-vector-icons/Ionicons';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { COLORS } from '../constants/colors';

// Use icons
<Icon name={ICONS.AUTH.EMAIL} size={ICON_SIZES.MEDIUM} color={COLORS.primary} />
<Icon name={ICONS.FINANCIAL.WALLET} size={24} color={COLORS.success} />
<Icon name={focused ? ICONS.HOME.ACTIVE : ICONS.HOME.INACTIVE} size={24} />
```

**Categories:**
- `ICONS.HOME / BUDGET / EXPENSES / LOANS / MORE` - Navigation
- `ICONS.AUTH.*` - Authentication (login, register, password, etc.)
- `ICONS.PROFILE.*` - Profile (avatar, admin, user, settings)
- `ICONS.FINANCIAL.*` - Money (wallet, cash, card, bank, charts)
- `ICONS.ACTIONS.*` - Actions (add, delete, edit, save, search)
- `ICONS.MENU.*` - Navigation (chevrons, arrows, grid, list)
- `ICONS.CATEGORIES.*` - Expense categories (food, transport, etc.)
- `ICONS.STATUS.*` - Status (success, error, warning, info)
- `ICONS.DOCUMENTS.*` - Documents (receipt, file, calendar)
- `ICONS.COMMUNICATION.*` - Communication (mail, message, call)

**Sizes:**
```typescript
ICON_SIZES.TINY = 12
ICON_SIZES.SMALL = 16
ICON_SIZES.MEDIUM = 20
ICON_SIZES.LARGE = 24
ICON_SIZES.XLARGE = 32
ICON_SIZES.XXLARGE = 48
ICON_SIZES.HUGE = 64
ICON_SIZES.AVATAR = 70
```

---

### 3. **categories.ts**
Expense categories, budget periods, loan types, etc.

**Usage:**
```typescript
import { EXPENSE_CATEGORIES, BUDGET_PERIODS } from '../constants/categories';
```

---

## ✅ Benefits:

- ✅ **Consistency** - Same icons/colors everywhere
- ✅ **Maintainability** - Change once, update everywhere
- ✅ **Type Safety** - Prevents typos
- ✅ **Easy to Use** - Simple import and use
- ✅ **Well Organized** - Categorized for easy discovery

---

## 📚 Documentation:

- Full Icon Library Guide: [`/ICON_LIBRARY_USAGE_GUIDE.md`](file:///Users/mac/Projects/DSaver/ICON_LIBRARY_USAGE_GUIDE.md)
- Icon Reference: https://ionic.io/ionicons

---

**Happy Coding! 🚀**
