# API Contract: AI Chat Interface

**Feature**: AI Chat Interface
**Date**: 2025-12-30
**Status**: Draft

## Overview

This document defines the API contracts for the AI Chat Interface feature. These contracts specify how the frontend communicates with backend services (or directly with the Gemini API in this case).

## Endpoints

### POST /api/chat/send

Send a message to the AI and receive a response.

**Request**:
```json
{
  "message": "string (the user's message)",
  "conversationId": "string (optional, for continuing a conversation)"
}
```

**Response (Success)**:
```json
{
  "response": "string (the AI-generated response)",
  "conversationId": "string (ID of the conversation)",
  "timestamp": "string (ISO date string)"
}
```

**Response (Error)**:
```json
{
  "error": "string (error message)",
  "code": "number (error code)"
}
```

**Authentication**: Requires GEMINI_API_KEY in environment

### GET /api/chat/history/:conversationId

Retrieve the history of messages for a specific conversation.

**Path Parameters**:
- conversationId: string (ID of the conversation to retrieve)

**Response (Success)**:
```json
{
  "messages": [
    {
      "id": "string",
      "content": "string",
      "sender": "string (user or ai)",
      "timestamp": "string (ISO date string)",
      "conversationId": "string"
    }
  ],
  "conversationId": "string"
}
```

**Response (Error)**:
```json
{
  "error": "string (error message)",
  "code": "number (error code)"
}
```

## Error Codes

- 400: Bad Request (invalid input)
- 401: Unauthorized (missing or invalid API key)
- 429: Rate Limited (too many requests to Gemini API)
- 500: Internal Server Error (API failure)