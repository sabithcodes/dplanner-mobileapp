# Logo Setup Instructions

## 📋 Overview
Your DSaver app now supports custom logo display in:
- ✅ Login Screen (header)
- ✅ App Loading Screen (initial splash)
- ✅ Register Screen (optional)

## 🎨 Logo Requirements

### Image Specifications:
- **Format**: PNG (with transparent background recommended)
- **Recommended Size**: 512x512 pixels or higher (will be scaled down)
- **Aspect Ratio**: Square (1:1) works best
- **File Name**: `logo.png`
- **Background**: Transparent or white

### Where to Place Your Logo:

1. **Save your logo file as**: `logo.png`

2. **Copy it to this folder**:
   ```
   /Users/mac/Projects/DSaver/DSaver/src/assets/images/logo.png
   ```

## 📂 Step-by-Step Instructions

### Option 1: Using Finder (Mac)
1. Open Finder
2. Navigate to: `/Users/mac/Projects/DSaver/DSaver/src/assets/images/`
3. Copy your `logo.png` file into this folder
4. Reload the app (shake device → Reload)

### Option 2: Using Terminal
```bash
# From your logo location, copy it to the project
cp /path/to/your/logo.png /Users/mac/Projects/DSaver/DSaver/src/assets/images/logo.png

# Or if your logo has a different name, rename it while copying
cp /path/to/your/mylogo.png /Users/mac/Projects/DSaver/DSaver/src/assets/images/logo.png
```

## 🔄 After Adding the Logo

### For Development (Metro):
1. **No rebuild needed!** Metro will auto-detect the new image
2. Just **shake your device** or press `Cmd+R` in simulator
3. Select **"Reload"**

### For Production Build:
```bash
# Android
cd /Users/mac/Projects/DSaver/DSaver
npm run android

# iOS (if needed in future)
cd ios && pod install && cd ..
npm run ios
```

## 📐 Logo Display Sizes

The logo appears at different sizes in different screens:

| Screen | Size | Location |
|--------|------|----------|
| Login Screen | 120x120 | Header (above title) |
| Loading Screen | 150x150 | Center (with spinner below) |
| Register Screen | 80x80 | Header (optional) |

## 🎨 Customization Options

If you want to adjust the logo size, edit these files:

### Login Screen Logo Size:
**File**: `/Users/mac/Projects/DSaver/DSaver/src/screens/LoginScreen.tsx`
```typescript
logo: {
  width: 120,    // Change this
  height: 120,   // Change this
},
```

### Loading Screen Logo Size:
**File**: `/Users/mac/Projects/DSaver/DSaver/src/navigation/AppNavigator.tsx`
```typescript
loadingLogo: {
  width: 150,    // Change this
  height: 150,   // Change this
  marginBottom: 20,
},
```

## ⚠️ Troubleshooting

### Logo Not Showing?
1. **Check file location**: Make sure `logo.png` is in `src/assets/images/`
2. **Check file name**: Must be exactly `logo.png` (lowercase)
3. **Clear cache**: Run `npm start -- --reset-cache`
4. **Rebuild app**: Run `npm run android`

### Logo Looks Blurry?
- Use higher resolution image (at least 512x512)
- Export as PNG with 72dpi or higher

### Logo Has White Background?
- Re-export your logo with transparent background
- Or update the background color in the styles

## 📝 Example Logo Sources

If you need to create a logo:
- **Canva**: https://www.canva.com/create/logos/
- **Logo Maker**: https://www.freelogodesign.org/
- **Figma**: https://www.figma.com/

## 🚀 Quick Start Command

Once your logo is ready:
```bash
# Copy your logo
cp ~/Downloads/mylogo.png /Users/mac/Projects/DSaver/DSaver/src/assets/images/logo.png

# Reload the app
cd /Users/mac/Projects/DSaver/DSaver
npm start -- --reset-cache
```

---

**Need help?** The logo is currently a placeholder icon. Add your custom `logo.png` file to see it in action!
