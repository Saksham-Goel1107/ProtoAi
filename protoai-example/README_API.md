# Gemini AI Chatbot API Setup

## Environment Variables

Create a `.env.local` file in the root directory and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

## Getting Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key and add it to your `.env.local` file

## API Route

The API route is located at: `app/api/chat/route.ts`

### Endpoint
- **URL**: `/api/chat`
- **Method**: `POST`
- **Content-Type**: `application/json`

### Request Body
```json
{
  "messages": [
    {
      "id": 1,
      "text": "Hello, how are you?",
      "from": "user"
    }
  ],
  "model": "gemini-1.5-flash"
}
```

### Response
```json
{
  "text": "I'm doing well, thank you for asking!"
}
```

## Available Models

- `gemini-1.5-flash` (default) - Fast and efficient
- `gemini-1.5-pro` - More capable but slower
- `gemini-pro` - Older model

## Features

- ✅ Conversation history management
- ✅ Error handling
- ✅ Loading states
- ✅ Real-time chat interface
- ✅ Responsive design

## Troubleshooting

### API Key Not Found
If you see "GEMINI_API_KEY is not configured":
1. Make sure you created a `.env.local` file (not `.env`)
2. Restart your development server after adding the key
3. Verify the key is correct

### API Errors
- Check your API key is valid
- Verify you have API access enabled in Google AI Studio
- Check your API quota/limits

