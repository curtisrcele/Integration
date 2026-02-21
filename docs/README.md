# Integration Service Docs

## Overview
This service orchestrates provider integrations with dynamic routing, resilience, and audit logging. It follows the same conventions as the staking service (config, logging, error handling, and bootstrap patterns).

## Provider model
- Provider: base config (status, weight, priority, timeout, maxRetry)
- Provider operation: per-operation overrides (enable, weight, priority, rate limits)
- Credentials: API key or token for provider auth

## Routing flow
1. Load enabled providers for the operation
2. Group by priority
3. Pick weighted provider in the highest available priority
4. Enforce rate limits
5. Execute and persist request/response
6. Retry based on config, then fail over to next provider

## WebSocket price ingestion
- Subscriptions are stored in DB and loaded on startup
- Only one worker (id=1) connects to the WebSocket
- Orderbook and candle channels are supported for Nobitex

## Database
See the migration in src/infrastructure/mariadb/migrations for table definitions.

