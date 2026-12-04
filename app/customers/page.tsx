import type { Metadata } from "next";
import { CustomersCrm } from "@/components/customers/customers-crm";

export const metadata: Metadata = {
  title: "고객관리",
};

export default function CustomersPage() {
  return <CustomersCrm />;
}
