export interface BusinessPartnerModel {
  id: string;
  name: string;
  cpf: string | null;
  cnpj: string | null;
  birthDate: string | null;
  address: string | null;
  cep: string | null;
  email: string | null;
  phone: string | null;
  contractId: string;
  contract: {
    id: string;
    number: string;
    contractor: string;
  };
  createdAt: string;
  updatedAt: string;
}
