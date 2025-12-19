import { ContractModel } from './contract-model';

export type TriggerMoment = 'SHIFT_START' | 'BEFORE_SERVICE' | 'AFTER_SERVICE';
export type FieldType = 'BOOLEAN' | 'LIST' | 'TEXT';

export interface ChecklistTemplateField {
  id: string;
  label: string;
  fieldType: FieldType;
  options: string[];
  order: number;
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  triggerMoment: TriggerMoment;
  isRequired: boolean;
  contractId: string;
  contract?: ContractModel;
  createdAt: string;
  updatedAt: string;
  fields: ChecklistTemplateField[];
}

// Labels para exibicao em portugues
export const TRIGGER_MOMENT_LABELS: Record<TriggerMoment, string> = {
  SHIFT_START: 'Início do Turno',
  BEFORE_SERVICE: 'Antes de Iniciar Serviço',
  AFTER_SERVICE: 'Antes de Finalizar Serviço',
};

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  BOOLEAN: 'Sim/Não',
  LIST: 'Lista de Opções',
  TEXT: 'Texto Livre',
};

// Payload para criacao/edicao de template
export interface ChecklistTemplateData {
  name: string;
  triggerMoment: TriggerMoment;
  isRequired: boolean;
  contractId?: string;
  fields: Omit<ChecklistTemplateField, 'id'>[];
}

