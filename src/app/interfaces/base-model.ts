export interface BaseModel {
  id: string;
  name: string;
  street: string | null;
  number: string | null;
  complement: string | null;
  zipCode: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  latitude: number | null;
  longitude: number | null;
  contractId: string;
  createdAt: string;
  updatedAt: string;
}

