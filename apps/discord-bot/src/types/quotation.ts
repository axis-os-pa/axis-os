export const PRICE_TIERS = ["D", "C", "B", "A", "S", "SS"] as const;

export type PriceTier = (typeof PRICE_TIERS)[number];

export type CatalogItemType = "product" | "service";

export type CatalogItem = {
  id: string;
  name: string;
  type: CatalogItemType;
};

export type QuotationCustomer = {
  contactName?: string;
  customerName: string;
  id?: string;
  phone: string;
};

export type QuotationItem = {
  id: string;
  name: string;
  notes: string;
  priceTier: PriceTier;
  productId: string;
  quantity: number;
  type: CatalogItemType;
};

export type QuotationSession = {
  channelId: string;
  contactPhone: string;
  createdAt: number;
  customer: QuotationCustomer;
  guildId: string | null;
  id: string;
  items: QuotationItem[];
  notes: string;
  userId: string;
  username: string;
};

export type DiscordActorPayload = {
  channel_id: string;
  guild_id: string | null;
  user_id: string;
  username: string;
};

export type ContactLookupPayload = {
  command: "crear_cotizacion";
  customer: {
    phone: string;
  };
  discord: DiscordActorPayload;
  source: "discord";
};

export type CreateContactPayload = {
  command: "crear_contacto";
  customer: {
    contact_name: string;
    customer_name: string;
    email?: string;
    notes?: string;
    phone: string;
  };
  discord: DiscordActorPayload;
  source: "discord";
};

export type CreateContactResponse =
  | {
      created: boolean;
      customer?: {
        contact_name?: string;
        customer_name?: string;
        email?: string;
        id?: string;
        phone?: string;
      };
      message?: string;
      ok: true;
    }
  | {
      code?: string;
      message?: string;
      ok: false;
    };

export type ContactLookupResponse =
  | {
      customer: {
        contact_name?: string;
        customer_name?: string;
        email?: string;
        id?: string;
        name?: string;
        phone?: string;
      };
      exists: true;
      ok: true;
    }
  | {
      code?: string;
      exists?: false;
      message?: string;
      ok: false;
    };

export type CreateQuotationPayload = {
  command: "crear_cotizacion";
  customer: {
    phone: string;
  };
  discord: DiscordActorPayload;
  idempotency_key: string;
  quotation: {
    items: Array<{
      name: string;
      notes: string;
      price_tier: PriceTier;
      product_id: string;
      quantity: number;
      type: CatalogItemType;
    }>;
    notes: string;
  };
  source: "discord";
};

export type CreateQuotationResponse =
  | {
      message?: string;
      ok: true;
      idempotency_key?: string;
      quotation_id?: string;
      quotation_number?: string;
    }
  | {
      message?: string;
      ok: false;
    };

export const MOCK_CATALOG: CatalogItem[] = [
  { id: "jersey-sublimado", name: "Jersey sublimado", type: "product" },
  { id: "short-deportivo", name: "Short deportivo", type: "product" },
  { id: "polo-sublimado", name: "Polo sublimado", type: "product" },
  { id: "hoodie", name: "Hoodie", type: "product" },
  { id: "servicio-diseno", name: "Servicio de diseno", type: "service" },
  { id: "envio", name: "Envio", type: "service" }
];
