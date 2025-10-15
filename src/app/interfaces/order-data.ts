export interface OrderData {
  number: string;
  openedAt: string | null;
  openedHour: string | null;
  closedAt: string | null;
  closedHour: string | null;
  origin: string | null;
  note: string | null;
  attachments: string[];
  contractId: string;
  consumerUnitId: string | null;
  serviceTypeId: string | null;
  statusId: string | null;
}
