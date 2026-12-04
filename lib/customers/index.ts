export {
  CONSULTATION_TYPES,
  CONTRACT_STATUSES,
  CONTRACT_STYLES,
  CUSTOMER_GRADES,
  CUSTOMER_STATUSES,
  GRADE_STYLES,
  STATUS_STYLES,
  formatDate,
  formatPremium,
} from "@/lib/customers/types";

export type {
  Consultation,
  ConsultationType,
  ContractStatus,
  CreateConsultationInput,
  CreateCustomerInput,
  Customer,
  CustomerGrade,
  CustomerStatus,
  UpdateCustomerInput,
} from "@/lib/customers/types";

export {
  CustomersRepositoryError,
  createConsultation,
  createCustomer,
  deleteCustomer,
  getCustomer,
  listConsultations,
  listCustomers,
  refreshCustomer,
  updateCustomer,
} from "@/lib/customers/repository";

export type { CustomersClient } from "@/lib/customers/repository";
