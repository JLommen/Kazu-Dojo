// ============================================================================
// NUMBER GENERATION TYPES
// ============================================================================

/**
 * Configuration settings for number generation practice
 * Controls how numbers are generated and displayed
 */
export interface NumberSettings {
  digitRange: [number, number] // Min and max number of digits (e.g., [1, 16])
  format: 'jpn' | 'fours' | 'west' | 'none' // Number formatting style
  counters: string[] // Selected Japanese counters (e.g., ['人', '個', '本'])
  showFurigana: boolean // Whether to display hiragana readings
  showRomaji: boolean // Whether to display romanized readings
}

/**
 * Complete reading information for a Japanese number
 * Contains all display formats and optional audio
 */
export interface NumberReading {
  kanji: string // Japanese characters (e.g., "十五")
  furigana: string // Hiragana reading (e.g., "じゅうご")
  romaji: string // Romanized reading (e.g., "juu go")
  audio?: string // Optional audio URL for pronunciation
}

/**
 * Japanese counter information
 * Used for teaching proper counting methods
 */
export interface Counter {
  id: string // Unique identifier
  kanji: string // Counter character (e.g., "人")
  romaji: string // Romanized pronunciation (e.g., "nin")
  english: string // English meaning (e.g., "people")
  example: string // Example usage (e.g., "三人 = 3 people")
}

// ============================================================================
// DATE GENERATION TYPES
// ============================================================================

/**
 * Configuration settings for date/time generation practice
 * Controls which date components to include and display format
 */
export interface DateSettings {
  components: ('year' | 'month' | 'day' | 'hour' | 'minute' | 'second')[] // Which parts to include
  timeFormat: '12-hour' | '24-hour' // Time display format
  showFurigana: boolean // Whether to display hiragana readings
  showRomaji: boolean // Whether to display romanized readings
}

/**
 * Complete reading information for a Japanese date/time
 * Similar to NumberReading but for dates
 */
export interface DateReading {
  kanji: string // Japanese date/time characters
  furigana: string // Hiragana reading
  romaji: string // Romanized reading
  audio?: string // Optional audio URL for pronunciation
}

// ============================================================================
// UI COMPONENT TYPES
// ============================================================================

/**
 * Tab configuration for the main navigation
 * Used in App.vue for the tab system
 */
export interface Tab {
  id: string // Unique tab identifier
  label: string // Display text
  icon: string // UnoCSS icon class
  component: string // Component name to render
}

/**
 * Button styling variants
 * Defines CSS classes for different button types
 */
export interface ButtonVariant {
  primary: string // Main action buttons
  secondary: string // Secondary action buttons
  ghost: string // Minimal styling buttons
  danger: string // Destructive action buttons
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/**
 * Standard API response wrapper
 * Ensures consistent error handling across all API calls
 */
export interface ApiResponse<T> {
  success: boolean // Whether the request succeeded
  data?: T // Response data (if successful)
  error?: string // Error message (if failed)
}

// ============================================================================
// SETTINGS STORE TYPES
// ============================================================================

/**
 * Complete application settings
 * Combines all settings into a single interface for the main store
 */
export interface AppSettings {
  number: NumberSettings // Number practice settings
  date: DateSettings // Date practice settings
  theme: 'light' | 'dark' | 'auto' // UI theme preference
  language: 'en' | 'ja' // Interface language
  soundEnabled: boolean // Whether audio is enabled
} 