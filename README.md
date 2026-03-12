# FitTracker - Fitness Progression Hub

A comprehensive Progressive Web App (PWA) for tracking fitness progress, caloric intake, and visual transformation. Built with React, TypeScript, and Zustand for state management.

## 🎯 Features

### 1. Gym Progression Tracker
- **Workout Plans**: Choose from predefined plans (PPL, Push/Pull, Full Body, Bro Split) or create custom plans
- **Workout Movements**: 40+ default exercises organized by muscle group with custom movement support
- **Session Tracking**: Log workouts with weight, reps, sets, and notes
- **Progression Monitoring**: Track PRs and improvements over time
- **Calendar Integration**: View workouts in calendar format with progressive info

### 2. Calorie & Macro Tracker
- **Daily Tracking**: Log meals with caloric and macro details
- **Meal Plans**: Create customized meal plans that auto-distribute calories daily
- **Custom Meals**: Add meals with custom nutritional values
- **Weekly Summary**: Automatic summaries every Monday at 6AM
- **Macro Breakdown**: Track protein, carbs, fat, fiber, and salt

### 3. Progress Photo Tracker
- **Photo Upload**: Upload progress photos from device gallery
- **Camera Support**: Take photos directly from device camera
- **Organization**: Photos organized by month with timestamps
- **Notes**: Add notes to each photo for context

### 4. Dashboard Overview
- **Quick Stats**: Today's workouts, calories, and photos at a glance
- **Recent Activity**: View recent workouts and latest progress photo
- **Weekly Insights**: Week number and year tracking

### 5. Settings & Preferences
- **Weight Units**: Switch between kg and lbs
- **Theme Support**: Light, dark, and system theme options
- **Notifications**: Toggle notification support
- **Data Summary**: View total workouts, meals, and photos logged

## 🛠️ Tech Stack

- **Frontend**: React 18+ with TypeScript
- **State Management**: Zustand (lightweight, small bundle size)
- **Database**: IndexedDB (local storage) with sync queue for future API integration
- **PWA**: Vite PWA plugin with service worker support
- **Styling**: Tailwind CSS with custom utilities
- **Build Tool**: Vite (ultra-fast bundling)
- **Mobile**: Capacitor (iOS/Android support)
- **Date Handling**: date-fns
- **Linting**: ESLint with TypeScript support

## 📦 Project Structure

```
fittracker-app/
├── src/
│   ├── components/           # Reusable UI components
│   │   └── Navigation.tsx
│   ├── pages/               # Page components
│   │   ├── Dashboard.tsx
│   │   ├── WorkoutPage.tsx
│   │   ├── CaloriePage.tsx
│   │   ├── PhotoPage.tsx
│   │   └── SettingsPage.tsx
│   ├── stores/              # Zustand state management
│   │   ├── workoutStore.ts
│   │   ├── calorieStore.ts
│   │   ├── photoStore.ts
│   │   └── preferencesStore.ts
│   ├── db/                  # IndexedDB abstraction layer
│   │   └── index.ts
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/               # Utility functions
│   │   ├── workoutDefaults.ts
│   │   └── dateUtils.ts
│   ├── hooks/               # Custom React hooks (future)
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── public/                  # Static assets
├── index.html               # HTML template
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── capacitor.config.json    # Capacitor configuration
├── package.json             # Dependencies and scripts
└── README.md               # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- iOS Development: Xcode 14+ (for iOS builds)
- Android Development: Android Studio (for Android builds)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```
   The app will open at `http://localhost:5173`

3. **Build for production**
   ```bash
   npm run build
   ```
   Output will be in the `dist/` directory

### Type Checking
```bash
npm run type-check
```

### Linting
```bash
npm run lint
```

## 📱 Mobile Deployment

### iOS Deployment (with Capacitor)

1. **Add iOS platform**
   ```bash
   npx cap add ios
   ```

2. **Build and sync**
   ```bash
   npm run build
   npx cap sync ios
   ```

3. **Open in Xcode**
   ```bash
   npx cap open ios
   ```

4. **Build from Xcode** and deploy to App Store

### Android Deployment (with Capacitor)

1. **Add Android platform**
   ```bash
   npx cap add android
   ```

2. **Build and sync**
   ```bash
   npm run build
   npx cap sync android
   ```

3. **Open in Android Studio**
   ```bash
   npx cap open android
   ```

4. **Build APK/AAB** and deploy to Play Store

## 💾 Data Storage Architecture

### Current Implementation (Default Features)
- **Database**: IndexedDB (browser-based, no server required)
- **Stores**: 
  - `workoutMovements` - Exercise definitions
  - `workoutSessions` - Logged workouts
  - `workoutPlans` - Workout plans
  - `meals` - Meal definitions
  - `mealEntries` - Logged meals
  - `mealPlans` - Meal plans
  - `photoEntries` - Progress photos
  - `appPreferences` - User preferences
  - `syncQueue` - Queue for future API sync

### Future Implementation (Paid Features)
- **Database**: PostgreSQL backend
- **API Layer**: RESTful API with authentication
- **Sync**: Automatic sync queue processing
- **Cloud Storage**: S3 for photo storage
- **Authentication**: User login/registration

### Migration Strategy
The app is designed with a sync queue abstraction layer. When paid features are enabled:
1. User authenticates
2. Local data is synced to PostgreSQL via API
3. New entries are synced in real-time
4. Offline-first approach maintained

## 🔒 Security Features

- Service Worker caching for offline-first experience
- Secure local storage with IndexedDB
- Safe area support for notch/island devices
- CORS-ready API structure for future integration

## 🎨 Styling Guide

### Color Scheme
- **Primary**: Sky blue (`primary-600: #0284c7`)
- **Success**: Green (`success-600: #16a34a`)
- **Warning**: Amber (`warning-600: #ca8a04`)
- **Danger**: Red (`danger-600: #dc2626`)

### Component Classes
- `.btn-primary` - Primary button
- `.btn-secondary` - Secondary button
- `.card` - Card container
- `.input` - Form input
- `.badge` - Badge label
- `.section-title` - Page title
- `.section-subtitle` - Section heading

## 🧪 Testing

Future: Add Jest + React Testing Library setup

```bash
npm run test
npm run test:coverage
```

## 📊 Usage Examples

### Log a Workout
```typescript
const { addSession } = useWorkoutStore();

await addSession({
  date: Date.now(),
  movementId: 'mov-001',
  sets: [
    { id: 'set-1', weight: 100, reps: 8, unit: 'kg' },
    { id: 'set-2', weight: 100, reps: 8, unit: 'kg' },
    { id: 'set-3', weight: 100, reps: 6, unit: 'kg' },
  ],
  notes: 'Great session!',
});
```

### Track Daily Calories
```typescript
const { getDailySummary } = useCalorieStore();

const today = Date.now();
const summary = getDailySummary(today);
console.log(`Today: ${summary.totalCalories} calories`);
console.log(`Protein: ${summary.totalMacros.protein}g`);
```

### Add Progress Photo
```typescript
const { addPhoto } = usePhotoStore();

await addPhoto({
  date: Date.now(),
  imageData: base64ImageString,
  notes: 'Chest and shoulders focus',
  muscleGroupFocused: 'chest',
});
```

## 🔄 State Management Pattern

Uses Zustand with the following pattern:

```typescript
interface Store {
  // State
  items: Item[];
  loading: boolean;
  
  // Actions
  loadItems: () => Promise<void>;
  addItem: (item: Omit<Item, 'id'>) => Promise<string>;
  deleteItem: (id: string) => Promise<void>;
  
  // Queries
  getItemsByCategory: (category: string) => Item[];
}

export const useStore = create<Store>((set, get) => ({
  // ... implementation
}));
```

## 📈 Performance Optimizations

- Code splitting via Vite
- Lazy loading for routes (future)
- Image optimization with compression
- IndexedDB async operations (non-blocking)
- Service Worker caching strategy
- Minimal bundle size with Zustand

## 🐛 Known Limitations

1. **Photo Storage**: Large images may impact IndexedDB performance (recommend < 5MB per image)
2. **Offline Sync**: Works offline, syncs when connection returns (future paid feature)
3. **Cross-Tab Sync**: IndexedDB not shared across browser tabs in real-time

## 🚧 Roadmap

### v1.1
- [ ] Social sharing features
- [ ] Workout history graphs
- [ ] Body measurements tracking
- [ ] Superset/circuit support

### v1.2
- [ ] AI workout recommendations
- [ ] Integration with fitness trackers
- [ ] Voice notes support
- [ ] Barcode meal scanning

### v2.0 (Paid)
- [ ] Cloud sync to PostgreSQL
- [ ] User authentication
- [ ] Community features
- [ ] Personalized coaching
- [ ] Advanced analytics

## 💡 Contributing

This is an open project for personal use. To extend:

1. Follow the existing folder structure
2. Add types to `src/types/index.ts`
3. Create stores with Zustand pattern
4. Use existing utility functions
5. Update README for new features

## 📄 License

MIT License - Feel free to modify and extend for personal use

## 🙋 Support

For issues or questions, review:
- Type definitions in `src/types/index.ts`
- Store implementations in `src/stores/`
- Utility functions in `src/utils/`

## 🎯 Next Steps After Setup

1. **Initialize Git**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: FitTracker PWA"
   ```

2. **Test on Device**
   - Use Capacitor for iOS/Android testing
   - Or deploy to static host (Netlify, Vercel, GitHub Pages)

3. **Add Default Data** (Optional)
   - Seed default workouts on first app load
   - Sample meal library

4. **Monitor Performance**
   - Check Lighthouse scores
   - Monitor IndexedDB size

---

**Happy fitness tracking! 💪**
