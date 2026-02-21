# Architecture Decision Records

## ADR-001: Provider orchestration and routing
All business logic depends on provider abstractions. Routing is DB-driven per operation with enable flags, weights, and priority tiers. Failover is attempted by priority, then weighted within a priority.

## ADR-002: Request/response persistence
Every provider interaction is logged with request payload, response payload, mapped result, latency, and status for auditing and reconciliation.

## ADR-003: Rate limiting
Rate limits are enforced per provider and operation using Redis with windowed counters. Usage is mirrored to MariaDB for reporting.

## ADR-004: WebSocket ingestion
Price streams are connected using Centrifuge (Nobitex). Subscriptions are driven from DB configuration and auto-reconnects are handled by the SDK.

## ADR-005: Error handling
All thrown errors are mapped to canonical codes; client responses never include raw error messages.

## ADR-006: Observability
We use Pino JSON logs with canonical shapes and mandatory reqId propagated via x-request-id using AsyncLocalStorage.

