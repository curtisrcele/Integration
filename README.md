# Integration Microservice

Node.js (ESM) microservice that orchestrates external providers with dynamic routing, persistence, and WebSocket price ingestion. Designed to match the staking service architecture and conventions.

## Key behaviors
- Provider routing by operation using DB-configured enable/weight/priority/timeout/maxRetry
- Rate limiting per provider+operation with Redis counters and DB usage tracking
- Request and response persistence for all provider calls
- Reconciliation job for unknown outcomes (e.g. timeouts)
- WebSocket price ingestion with automatic reconnect via Centrifuge SDK
- Admin APIs for providers, credentials, operations, and price subscriptions

## Quick start (Docker)
...

## Local run
- Create DB: use the provided migrate script
- Seed default provider: use the seed script
- Start service: `npm run dev`

## API summary
- Admin: `/admin/providers`, `/admin/providers/:providerCode/operations`, `/admin/providers/:providerCode/credentials`
- Operations: `/operations/:operation`
- Prices: `/prices/latest?symbol=BTCIRT`
- Jobs: `/jobs/reconcile`

