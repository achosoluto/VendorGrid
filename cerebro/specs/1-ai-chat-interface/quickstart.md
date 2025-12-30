# Quickstart: AI Chat Interface

**Feature**: AI Chat Interface
**Date**: 2025-12-30
**Status**: Complete

## Getting Started

This guide will help you set up and run the AI Chat Interface feature.

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager
- Google Gemini API key

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cerebro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy the example environment file:
     ```bash
     cp .env.example .env.local
     ```
   - Add your Google Gemini API key to the `.env.local` file:
     ```
     GEMINI_API_KEY=your_actual_api_key_here
     ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   - Navigate to `http://localhost:5173`
   - The AI Chat Interface should now be available

### Usage

1. Type your message in the chat input field
2. Press Enter or click the send button
3. Wait for the AI response to appear in the chat history
4. Continue the conversation by typing additional messages

### Troubleshooting

- **API Key Issues**: If you see API errors, verify your GEMINI_API_KEY is correctly set in the .env.local file
- **Connection Issues**: Ensure you have internet connectivity to reach the Gemini API
- **UI Not Loading**: Clear browser cache and restart the development server