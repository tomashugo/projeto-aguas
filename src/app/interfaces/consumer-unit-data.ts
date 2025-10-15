export interface ConsumerUnitData {
  installation: string;
  address: string | null;
  cep: string | null;
  latitude: number | null;
  longitude: number | null;
  meter: string | null;
  contractId: string;
  partnerId: string | null;
}
