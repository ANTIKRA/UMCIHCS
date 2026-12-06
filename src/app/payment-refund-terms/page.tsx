import { paymentTerms } from "@/content/policies";
import { PolicyContent } from "@/presentation/components/policy-content";
import { PageHeading } from "@/presentation/components/ui/page-heading";
export const metadata = { title: "Payment & Refund Terms" };
export default function PaymentRefundTermsPage() { return <><PageHeading eyebrow="Membership" title="Payment &" accent="Refund Terms." description="The membership payment and refund terms for Ordinary and Business applications."/><section className="container section prose narrow"><PolicyContent blocks={paymentTerms}/></section></>; }
