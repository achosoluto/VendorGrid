# Data Model: AI Chat Interface

**Feature**: AI Chat Interface
**Date**: 2025-12-30
**Status**: Complete

## Entities

### Message
- **id**: string (unique identifier)
- **content**: string (the text content of the message)
- **sender**: 'user' | 'ai' (who sent the message)
- **timestamp**: Date (when the message was created)
- **conversationId**: string (reference to parent conversation)

### Conversation
- **id**: string (unique identifier)
- **messages**: Message[] (array of messages in the conversation)
- **createdAt**: Date (when the conversation was started)
- **updatedAt**: Date (when the conversation was last updated)

## Relationships

- A Conversation contains multiple Messages
- Each Message belongs to one Conversation
- Messages are ordered chronologically within a Conversation

## Validation Rules

- Message content must not be empty
- Message sender must be either 'user' or 'ai'
- Conversation must have at least one message to be valid
- Message timestamps must be in chronological order within a conversation

## State Transitions

- Conversation starts when user sends first message
- Conversation updates when new messages are added
- Conversation can be archived but not deleted during session