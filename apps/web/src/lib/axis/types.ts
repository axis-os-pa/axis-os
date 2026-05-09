export type OrderStatus =
  | "lead_nuevo"
  | "cotizacion_enviada"
  | "esperando_abono"
  | "abono_confirmado"
  | "esperando_diseno"
  | "diseno_en_proceso"
  | "esperando_aprobacion_cliente"
  | "diseno_aprobado"
  | "esperando_listado"
  | "esperando_requisitos"
  | "lista_para_produccion"
  | "bloqueada_produccion"
  | "en_produccion"
  | "impresion"
  | "costura"
  | "control_calidad"
  | "lista_entrega"
  | "programada_entrega"
  | "contra_entrega"
  | "enviada"
  | "entregada"
  | "completada"
  | "cancelada";

export type PaymentMethod =
  | "yappy"
  | "transferencia_bancaria"
  | "efectivo"
  | "tarjeta"
  | "stripe"
  | "contra_entrega";

export type DeliveryType = "estandar" | "fragil" | "contra_entrega";

export type OrderType = "nuevo_diseño" | "usar_codigo_existente" | "variante_de_codigo";

export type DesignType = "sin_personalizacion" | "personalizado";

export type ListingType = "bulk_sizes" | "personalized";

export type BulkSizeRow = {
  id: string;
  qty: string;
  size: string;
};

export type PersonalizedRow = {
  customFields: Record<string, string>;
  id: string;
  nickname: string;
  number: string;
  size: string;
};

export type SelectOption<TValue extends string> = {
  label: string;
  value: TValue;
};

export type OrderStatusGroup = {
  label: string;
  name: string;
  statuses: OrderStatus[];
};
