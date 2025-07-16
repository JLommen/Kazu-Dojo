# Kazu Dojo - Modern Vue.js Edition

A modern Japanese learning application built with Vue 3, TypeScript, and UnoCSS for practicing numbers and dates/times.

## 🚀 Features

- **Number Practice**: Generate random numbers with Japanese readings
- **Date/Time Practice**: Practice Japanese dates and times
- **Text-to-Speech**: High-quality Japanese pronunciation using Google TTS API
- **Modern UI**: Beautiful, responsive design with smooth animations
- **Settings Persistence**: Your preferences are saved automatically

- **Accessibility**: Built with accessibility in mind
- **PWA Ready**: Progressive Web App capabilities

## 🛠 Tech Stack

- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type safety and better development experience
- **UnoCSS** - Modern utility-first CSS framework
- **Pinia** - State management for Vue 3
- **VueUse** - Essential Vue composition utilities
- **Lucide Icons** - Beautiful, customizable icons
- **Vite** - Fast build tool and dev server

## 📦 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm run test
```

## 🔊 Text-to-Speech Setup

This app uses Google's Text-to-Speech API for high-quality Japanese pronunciation. See [TTS_SETUP.md](./TTS_SETUP.md) for detailed setup instructions.

**Quick setup:**
1. Get a Google Cloud API key
2. Create a `.env` file in the project root
3. Add: `VITE_GOOGLE_API_KEY=your_api_key_here`

## 🎯 Usage

1. **Numbers Tab**: Generate random numbers and practice reading them in Japanese
   - Adjust digit range (1-16 digits)
   - Choose number format (Japanese, Groups of 4, Western, None)
   - Enable counters for more realistic practice
   - Toggle furigana and romaji display

2. **Dates Tab**: Practice Japanese dates and times
   - Select which components to include (year, month, day, hour, minute, second)
   - Choose between 12-hour and 24-hour time format
   - Display dates in authentic Japanese format (年, 月, 日, 時, 分, 秒)
   - Proper Japanese day readings (1日 = ついたち, 2日 = ふつか, etc.)
   - Toggle reading display options

## 🎨 Design System

The application uses a modern design system with:
- **Color Palette**: Primary blues with neutral grays
- **Typography**: Clean, readable fonts with proper hierarchy
- **Spacing**: Consistent spacing using UnoCSS utilities
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Works beautifully on all device sizes

## 🔧 Development

### Project Structure
```
src/
├── components/          # Vue components
│   ├── features/       # Feature-specific components
│   └── ui/            # Reusable UI components
├── composables/        # Vue composition functions
├── stores/            # Pinia stores
├── services/          # API services
├── utils/             # Utility functions
├── types/             # TypeScript type definitions
└── assets/            # Static assets
```

### Key Components
- `NumberGenerator` - Main number practice interface
- `DateGenerator` - Date/time practice interface
- `NumberSettings` - Collapsible settings panel
- `DateSettings` - Date/time configuration

### State Management
- `settings` store - User preferences and settings

## 🚀 Deployment

The application is ready for deployment to any static hosting service:

```bash
# Build the application
npm run build

# The built files will be in the dist/ directory
```

## 📱 PWA Features

- Offline support (coming soon)
- Installable on mobile devices
- Fast loading with service workers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ using Vue 3 and modern web technologies.
