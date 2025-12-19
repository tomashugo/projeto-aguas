import { FieldType, TriggerMoment } from './checklist-template-model';

export interface ChecklistFieldResponse {
  id: string;
  value: string;
  checklistTemplateField: {
    id: string;
    label: string;
    fieldType: FieldType;
    order: number;
  };
}

export interface ChecklistResponse {
  id: string;
  checklistTemplateId: string;
  checklistTemplate: {
    id: string;
    name: string;
    triggerMoment: TriggerMoment;
  };
  accountId: string;
  account: {
    id: string;
    name: string;
    email: string;
  };
  orderId: string | null;
  order: {
    id: string;
    number: string;
  } | null;
  serviceBasketId: string | null;
  serviceBasket: {
    id: string;
    plannedDate: string;
    team?: {
      id: string;
      identifier: string;
      carPlate: string;
    } | null;
  } | null;
  createdAt: string;
  fieldResponses: ChecklistFieldResponse[];
}

// Filtros para listagem de respostas
export interface ChecklistResponseFilters {
  startDate?: string;
  endDate?: string;
  checklistTemplateId?: string;
  accountId?: string;
}

