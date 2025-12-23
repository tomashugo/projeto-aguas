export interface BaseData {
  name: string;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  zipCode?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  contractId: string;
}

