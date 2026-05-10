import "dotenv/config";

export type BotConfig = {
  discordClientId: string;
  discordGuildId?: string;
  discordLogsChannelId?: string;
  discordQuotationsChannelId?: string;
  discordTestChannelId?: string;
  discordToken: string;
  n8nCreateContactWebhookUrl: string;
  n8nCreateQuotationWebhookUrl: string;
  n8nCatalogWebhookUrl: string;
  n8nQuotationContactLookupWebhookUrl: string;
  n8nInvoiceLookupWebhookUrl: string;
  n8nInvoiceActionWebhookUrl: string;
  n8nOrderQueryWebhookUrl: string;
  n8nQuotationLookupWebhookUrl: string;
  n8nQuotationActionWebhookUrl: string;
  n8nFiscalPendingWebhookUrl: string;
  n8nWebhookTimeoutMs: number;
  redisUrl?: string;
};

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function optionalEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function parseTimeout(value: string | undefined): number {
  if (!value) return 5_000;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5_000;
}

export function loadConfig(): BotConfig {
  return {
    discordClientId: requiredEnv("DISCORD_CLIENT_ID"),
    discordGuildId: optionalEnv("DISCORD_GUILD_ID"),
    discordLogsChannelId: optionalEnv("DISCORD_LOGS_CHANNEL_ID"),
    discordQuotationsChannelId: optionalEnv("DISCORD_QUOTATIONS_CHANNEL_ID"),
    discordTestChannelId: optionalEnv("DISCORD_TEST_CHANNEL_ID"),
    discordToken: requiredEnv("DISCORD_TOKEN"),
    n8nCreateContactWebhookUrl:
      optionalEnv("N8N_CREATE_CONTACT_WEBHOOK_URL") ??
      "http://127.0.0.1:5678/webhook/discord/create-contact",
    n8nCreateQuotationWebhookUrl:
      optionalEnv("N8N_CREATE_QUOTATION_WEBHOOK_URL") ??
      "http://127.0.0.1:5678/webhook/discord/create-quotation",
    n8nCatalogWebhookUrl:
      optionalEnv("N8N_CATALOG_WEBHOOK_URL") ?? "http://127.0.0.1:5678/webhook/discord/catalog",
    n8nQuotationContactLookupWebhookUrl:
      optionalEnv("N8N_QUOTATION_CONTACT_LOOKUP_WEBHOOK_URL") ??
      "http://127.0.0.1:5678/webhook/discord/quotation-contact-lookup",
    n8nInvoiceLookupWebhookUrl:
      optionalEnv("N8N_INVOICE_LOOKUP_WEBHOOK_URL") ?? "http://127.0.0.1:5678/webhook/discord/invoice-lookup",
    n8nInvoiceActionWebhookUrl:
      optionalEnv("N8N_INVOICE_ACTION_WEBHOOK_URL") ?? "http://127.0.0.1:5678/webhook/discord/invoice-action",
    n8nOrderQueryWebhookUrl:
      optionalEnv("N8N_ORDER_QUERY_WEBHOOK_URL") ?? "http://127.0.0.1:5678/webhook/discord/order-query",
    n8nQuotationLookupWebhookUrl:
      optionalEnv("N8N_QUOTATION_LOOKUP_WEBHOOK_URL") ?? "http://127.0.0.1:5678/webhook/discord/quotation-lookup",
    n8nQuotationActionWebhookUrl:
      optionalEnv("N8N_QUOTATION_ACTION_WEBHOOK_URL") ?? "http://127.0.0.1:5678/webhook/discord/quotation-action-sot",
    n8nFiscalPendingWebhookUrl:
      optionalEnv("N8N_FISCAL_PENDING_WEBHOOK_URL") ?? "http://127.0.0.1:5678/webhook/discord/fiscal-pending",
    n8nWebhookTimeoutMs: parseTimeout(process.env.N8N_WEBHOOK_TIMEOUT_MS),
    redisUrl: optionalEnv("REDIS_URL")
  };
}
