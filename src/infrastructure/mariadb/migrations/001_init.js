/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.schema.createTable("providers", (t) => {
    t.string("id", 36).primary();
    t.string("code", 64).notNullable().unique();
    t.string("name", 128).notNullable();
    t.enu("status", ["ENABLED", "DISABLED"]).notNullable();
    t.integer("weight").notNullable().defaultTo(1);
    t.integer("priority").notNullable().defaultTo(0);
    t.integer("max_retry").notNullable().defaultTo(0);
    t.integer("timeout_ms").notNullable().defaultTo(8000);
    t.dateTime("created_at", { precision: 6 }).notNullable();
    t.dateTime("updated_at", { precision: 6 }).notNullable();
  });

  await knex.schema.createTable("provider_operations", (t) => {
    t.string("id", 36).primary();
    t.string("provider_id", 36).notNullable();
    t.string("operation", 64).notNullable();
    t.boolean("enabled").notNullable().defaultTo(true);
    t.integer("weight").notNullable().defaultTo(1);
    t.integer("priority").notNullable().defaultTo(0);
    t.integer("max_retry").notNullable().defaultTo(0);
    t.integer("timeout_ms").notNullable().defaultTo(8000);
    t.integer("rate_limit").notNullable().defaultTo(0);
    t.integer("rate_window_sec").notNullable().defaultTo(60);
    t.dateTime("created_at", { precision: 6 }).notNullable();
    t.dateTime("updated_at", { precision: 6 }).notNullable();
    t.unique(["provider_id", "operation"], "uniq_provider_operation");
    t
      .foreign("provider_id", "fk_provider_ops_provider")
      .references("providers.id")
      .onDelete("CASCADE");
    t.index(["operation"], "idx_provider_ops_operation");
  });

  await knex.schema.createTable("provider_credentials", (t) => {
    t.string("id", 36).primary();
    t.string("provider_id", 36).notNullable();
    t.enu("auth_type", ["API_KEY", "TOKEN"]).notNullable();
    t.text("public_key").nullable();
    t.text("private_key").nullable();
    t.text("token").nullable();
    t.dateTime("created_at", { precision: 6 }).notNullable();
    t.dateTime("updated_at", { precision: 6 }).notNullable();
    t.unique(["provider_id", "auth_type"], "uniq_provider_credentials");
    t
      .foreign("provider_id", "fk_provider_creds_provider")
      .references("providers.id")
      .onDelete("CASCADE");
  });

  await knex.schema.createTable("provider_request_logs", (t) => {
    t.string("id", 36).primary();
    t.string("provider_id", 36).notNullable();
    t.string("operation", 64).notNullable();
    t.text("request_payload", "longtext").notNullable();
    t.text("response_payload", "longtext").nullable();
    t.text("mapped_result", "longtext").nullable();
    t.enu("status", ["SUCCESS", "FAILED", "UNKNOWN"]).notNullable();
    t.integer("retry_count").notNullable().defaultTo(0);
    t.integer("latency_ms").notNullable().defaultTo(0);
    t.string("error_code", 64).nullable();
    t.text("error_message").nullable();
    t.dateTime("created_at", { precision: 6 }).notNullable();
    t.dateTime("updated_at", { precision: 6 }).notNullable();
    t
      .foreign("provider_id", "fk_provider_logs_provider")
      .references("providers.id")
      .onDelete("CASCADE");
    t.index(["provider_id", "operation"], "idx_provider_logs_provider_op");
    t.index(["status"], "idx_provider_logs_status");
  });

  await knex.schema.createTable("provider_rate_usage", (t) => {
    t.string("id", 36).primary();
    t.string("provider_id", 36).notNullable();
    t.string("operation", 64).notNullable();
    t.dateTime("window_start", { precision: 6 }).notNullable();
    t.integer("count").notNullable().defaultTo(0);
    t.dateTime("created_at", { precision: 6 }).notNullable();
    t.dateTime("updated_at", { precision: 6 }).notNullable();
    t.unique(["provider_id", "operation", "window_start"], "uniq_provider_rate_usage");
    t
      .foreign("provider_id", "fk_provider_rate_usage_provider")
      .references("providers.id")
      .onDelete("CASCADE");
  });

  await knex.schema.createTable("price_subscriptions", (t) => {
    t.string("id", 36).primary();
    t.string("provider_id", 36).notNullable();
    t.string("symbol", 32).notNullable();
    t.enu("channel_type", ["ORDERBOOK", "CANDLE"]).notNullable();
    t.string("resolution", 16).nullable();
    t.boolean("enabled").notNullable().defaultTo(true);
    t.dateTime("created_at", { precision: 6 }).notNullable();
    t.dateTime("updated_at", { precision: 6 }).notNullable();
    t.unique([
      "provider_id",
      "symbol",
      "channel_type",
      "resolution"
    ], "uniq_price_subscriptions");
    t
      .foreign("provider_id", "fk_price_sub_provider")
      .references("providers.id")
      .onDelete("CASCADE");
  });

  await knex.schema.createTable("price_ticks", (t) => {
    t.string("id", 36).primary();
    t.string("provider_id", 36).notNullable();
    t.string("symbol", 32).notNullable();
    t.dateTime("ts", { precision: 6 }).notNullable();
    t.decimal("price", 36, 18).nullable();
    t.decimal("bid", 36, 18).nullable();
    t.decimal("ask", 36, 18).nullable();
    t.decimal("last_trade", 36, 18).nullable();
    t.text("raw", "longtext").nullable();
    t.dateTime("created_at", { precision: 6 }).notNullable();
    t
      .foreign("provider_id", "fk_price_ticks_provider")
      .references("providers.id")
      .onDelete("CASCADE");
    t.index(["symbol", "ts"], "idx_price_ticks_symbol_ts");
    t.index(["provider_id", "symbol", "ts"], "idx_price_ticks_provider_symbol_ts");
  });
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.schema.dropTableIfExists("price_ticks");
  await knex.schema.dropTableIfExists("price_subscriptions");
  await knex.schema.dropTableIfExists("provider_rate_usage");
  await knex.schema.dropTableIfExists("provider_request_logs");
  await knex.schema.dropTableIfExists("provider_credentials");
  await knex.schema.dropTableIfExists("provider_operations");
  await knex.schema.dropTableIfExists("providers");
}
