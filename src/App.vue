<script setup lang="ts">
import { ref } from 'vue'
import NumberGenerator from '@/components/features/numbers/NumberGenerator.vue'
import DateGenerator from '@/components/features/dates/DateGenerator.vue'
import AboutBox from '@/components/AboutBox.vue'

// Tab configuration - defines the available practice modes
const tabs = [
  {
    id: 'numbers',
    label: 'Numbers',
    icon: 'i-lucide-hash' // UnoCSS icon class for hash symbol
  },
  {
    id: 'dates',
    label: 'Dates & Times',
    icon: 'i-lucide-calendar' // UnoCSS icon class for calendar
  }
]

// Track which tab is currently active (defaults to numbers)
const activeTab = ref('numbers')
</script>

<template>
  <!-- Main app container with gradient background -->
  <div id="app" class="min-h-screen" style="background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);">
    
    <!-- Header with navigation tabs -->
    <header class="shadow-sm border-b" style="background: var(--bg-primary); border-color: var(--border-light);">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Header content with responsive layout -->
        <div class="flex flex-col sm:flex-row justify-between items-center py-4 sm:h-16 gap-4 sm:gap-0">
          
          <!-- App title and subtitle -->
          <div class="flex items-center">
            <h1 class="text-2xl font-bold" style="color: var(--text-primary);">
              Kazu Dojo
            </h1>
            <span class="ml-2 text-sm" style="color: var(--text-muted);">
              Practice Japanese
            </span>
          </div>
          
          <!-- Navigation tabs for switching between practice modes -->
          <nav class="flex space-x-2 sm:space-x-8">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              :class="[
                'px-3 py-2 rounded-md text-sm font-medium transition-all duration-200',
                activeTab === tab.id
                  ? 'shadow-sm' // Active tab has shadow
                  : 'hover:shadow-sm' // Inactive tabs get shadow on hover
              ]"
              :style="activeTab === tab.id
                ? 'background: var(--accent-primary); color: white;' // Active tab styling
                : 'color: var(--text-secondary); background: transparent;' // Inactive tab styling
              "
            >
              <!-- Tab content with responsive text -->
              <div class="flex items-center space-x-2">
                <i :class="tab.icon" class="w-4 h-4"></i>
                <span class="hidden sm:inline">{{ tab.label }}</span> <!-- Full label on desktop -->
                <span class="sm:hidden">{{ tab.label.split(' ')[0] }}</span> <!-- Short label on mobile -->
              </div>
            </button>
          </nav>
        </div>
      </div>
    </header>

    <!-- Main content area -->
    <main class="flex-1">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <!-- Hero section with dynamic content based on active tab -->
        <div class="text-center mb-12">
          <h2 class="text-4xl font-bold mb-4" style="color: var(--text-primary);">
            {{ activeTab === 'numbers' ? 'Practice Japanese Numbers' : 'Practice Japanese Dates & Times' }}
          </h2>
          <p class="text-lg max-w-2xl mx-auto" style="color: var(--text-secondary);">
            {{ activeTab === 'numbers' 
              ? 'Generate random numbers, test your reading skills, and practice with counters.' 
              : 'Generate random dates and times to improve your Japanese reading abilities.' 
            }}
          </p>
        </div>

        <!-- Tab content - conditionally render based on active tab -->
        <div class="space-y-8">
          <!-- Numbers practice component -->
          <div v-if="activeTab === 'numbers'" class="space-y-8">
            <NumberGenerator />
          </div>

          <!-- Dates & Times practice component -->
          <div v-if="activeTab === 'dates'" class="space-y-8">
            <DateGenerator />
          </div>
        </div>
      </div>
    </main>

    <!-- Footer with copyright and tech stack info -->
    <footer class="border-t mt-auto" style="background: var(--bg-primary); border-color: var(--border-light);">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="text-center text-sm" style="color: var(--text-muted);">
          <p>&copy; 2025 Jasper Lommen | Built with Vue 3 + UnoCSS</p>
        </div>
      </div>
    </footer>

    <!-- Floating help/about box component -->
    <AboutBox />
  </div>
</template>

<style scoped>
/* Main app layout - flexbox column for sticky footer */
#app {
  display: flex;
  flex-direction: column;
}

/* Smooth transitions when switching between tabs */
.space-y-8 > div {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

/* Custom scrollbar styling for better user experience */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-tertiary);
}

::-webkit-scrollbar-thumb {
  background: var(--border-medium);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--text-muted);
}

/* Dark mode support - override styles for dark theme */
@media (prefers-color-scheme: dark) {
  #app {
    background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%) !important;
  }
  
  header {
    background: var(--bg-primary) !important;
    border-color: var(--border-light) !important;
  }
  
  footer {
    background: var(--bg-primary) !important;
    border-color: var(--border-light) !important;
  }
}
</style>
