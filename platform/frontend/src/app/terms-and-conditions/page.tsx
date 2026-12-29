import Link from "next/link";
import { termsAndConditions } from "@/content/terms-and-conditions";
import { PolicyContent } from "@/presentation/components/policy-content";
import { PageHeading } from "@/presentation/components/ui/page-heading";

export const metadata = { title: "Terms and Conditions" };

export default function TermsAndConditionsPage() {
  return <>
    <PageHeading eyebrow="Policies" title="Terms and" accent="Conditions" description="The terms governing use of the cooperative’s website and electronic membership applications." />
    <section className="container section prose narrow">
      <PolicyContent blocks={termsAndConditions} />
      <p><Link href="/contact">Contact us</Link></p>
      <nav aria-label="Related policies">
        <p><Link href="/privacy">Privacy Policy</Link> · <Link href="/payment-refund-terms">Payment &amp; Refund Terms</Link></p>
      </nav>
    </section>
  </>;
}
