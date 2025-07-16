# Google Text-to-Speech API Setup

This Vue app now uses Google's Text-to-Speech API directly instead of the browser's built-in speech synthesis for better Japanese pronunciation.

## Setup Instructions

### 1. Get a Google Cloud API Key

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Cloud Text-to-Speech API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Cloud Text-to-Speech API"
   - Click on it and press "Enable"
4. Create credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy the generated API key

### 2. Configure the API Key

1. Create a `.env` file in the `front/kazu-dojo-vue/` directory
2. Add your API key to the file:

```env
VITE_GOOGLE_API_KEY=your_actual_api_key_here
```

3. Replace `your_actual_api_key_here` with the API key you copied from Google Cloud Console

### 3. Security Notes

- The API key will be visible in the frontend code, so it's recommended to:
  - Restrict the API key to only the Cloud Text-to-Speech API
  - Set up HTTP referrer restrictions to only allow requests from your domain
  - Monitor usage in the Google Cloud Console

### 4. Features

The TTS service includes:
- **Rate limiting**: 3-second cooldown between requests (same as the Go backend)
- **Audio caching**: Generated audio is cached to prevent duplicate API calls
- **Audio interruption**: Automatically stops any currently playing audio before starting new audio
- **Component-aware**: Date/time readings and audio only include selected components (year, month, day, hour, minute, second)
- **Fallback**: If the Google TTS fails, it falls back to browser speech synthesis
- **Japanese voice**: Uses `ja-JP-Wavenet-D` for high-quality Japanese pronunciation
- **Audio format**: MP3 with 0.8x speaking rate for clear pronunciation

### 5. Troubleshooting

If you see a warning in the console about the API key not being found:
1. Make sure the `.env` file is in the correct location
2. Restart your development server after adding the `.env` file
3. Check that the environment variable name is exactly `VITE_GOOGLE_API_KEY`

If TTS requests fail:
1. Verify the API key is correct
2. Check that the Cloud Text-to-Speech API is enabled
3. Review the API usage and quotas in Google Cloud Console 