import type {
  DeliveryType,
  DesignType,
  OrderStatus,
  OrderStatusGroup,
  OrderType,
  PaymentMethod,
  SelectOption
} from "./types";

export const ORDER_STATUS_GROUPS = [
  {
    name: "commercial",
    label: "Comercial",
    statuses: ["lead_nuevo", "cotizacion_enviada", "esperando_abono", "abono_confirmado"]
  },
  {
    name: "design",
    label: "Diseno",
    statuses: ["esperando_diseno", "diseno_en_proceso", "esperando_aprobacion_cliente", "diseno_aprobado"]
  },
  {
    name: "validation",
    label: "Validacion",
    statuses: ["esperando_listado", "esperando_requisitos", "lista_para_produccion", "bloqueada_produccion"]
  },
  {
    name: "production",
    label: "Produccion",
    statuses: ["en_produccion", "impresion", "costura", "control_calidad"]
  },
  {
    name: "logistics",
    label: "Logistica",
    statuses: ["lista_entrega", "programada_entrega", "contra_entrega", "enviada", "entregada"]
  },
  {
    name: "completion",
    label: "Finalizacion",
    statuses: ["completada", "cancelada"]
  }
] as const satisfies OrderStatusGroup[];

export const ORDER_STATUSES = ORDER_STATUS_GROUPS.flatMap((group) => group.statuses) as OrderStatus[];

export const PAYMENT_METHODS = [
  { value: "yappy", label: "Yappy" },
  { value: "transferencia_bancaria", label: "Transferencia bancaria" },
  { value: "efectivo", label: "Efectivo" },
  { value: "tarjeta", label: "Tarjeta" },
  { value: "pos", label: "POS" },
  { value: "cheque", label: "Cheque" },
  { value: "stripe", label: "Stripe" },
  { value: "contra_entrega", label: "Contra entrega" }
] as const satisfies SelectOption<PaymentMethod>[];

export const ORDER_TYPES = [
  { value: "nuevo_diseño", label: "Nuevo diseño" },
  { value: "usar_codigo_existente", label: "Usar codigo existente" },
  { value: "variante_de_codigo", label: "Variante de codigo" }
] as const satisfies SelectOption<OrderType>[];

export const DESIGN_TYPES = [
  { value: "sin_personalizacion", label: "Sin personalizacion" },
  { value: "personalizado", label: "Personalizado" }
] as const satisfies SelectOption<DesignType>[];

export const DELIVERY_TYPES = [
  { value: "estandar", label: "Estandar" },
  { value: "fragil", label: "Fragil" },
  { value: "contra_entrega", label: "Contra entrega" }
] as const satisfies SelectOption<DeliveryType>[];

export const DESIGN_CODE_RULES = {
  newDesign: {
    depositRequirement: "No se crea orden de diseno sin deposito de $10 o 50% abonado.",
    depositCredit: "El deposito de $10 no es reembolsable, pero se acredita a la factura final."
  },
  existingCode: {
    paymentRequirement:
      "Si el cliente usa codigo de diseno existente, no se acepta deposito de $10; minimo 50% o pago total."
  },
  variant: {
    depositRequirement: "Si es variante, se acepta deposito de $10 o 50%."
  },
  shared: {
    singleDesignPolicy: "No se hacen multiples propuestas de diseno. Se hace un diseno y modificaciones ilimitadas hasta aprobacion.",
    changeLimit: "Maximo 10 cambios al dia."
  }
} as const;
