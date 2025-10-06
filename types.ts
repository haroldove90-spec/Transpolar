export interface PurchaseOrderItem {
  id: number;
  quantity: number;
  description: string;
  unitPrice: number;
}

export interface PurchaseOrder {
  folio: string;
  area: string;
  authorizedBuyer: string;
  provider: string;
  invoiceType: string;
  solicitationDate: string;
  paymentDeadline: string;
  reference: string;
  company: string;
  items: PurchaseOrderItem[];
}

export type ActiveTab = 'FORMATO' | 'BASE DE DATOS' | 'EVALUACION_SEMESTRE_1' | 'EVALUACION_SEMESTRE_2' | 'EVALUACION_SEMESTRE_3';