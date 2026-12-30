# Messaging Architecture

## Persistence

Conversations, participants and messages are stored in PostgreSQL. Messages use encrypted storage fields and remain participant-authorized.

## API behavior

- Conversation creation requires a valid recipient username.
- Conversation listing is limited to active participant membership.
- Opening a conversation verifies membership and updates the participant read state.
- Sending a message verifies membership, validates message length and creates an unread notification for the recipient.
- Hidden conversations remain hidden for the participant that requested hiding.

## Current boundaries

- No end-to-end encryption claim.
- No real-time WebSocket transport claim.
- No message attachment claim.
- No group-conversation claim.

These boundaries must be removed only after implementation and verification.
