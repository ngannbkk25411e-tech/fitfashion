import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';

import pricingPolicyIcon from '@/lib/pricing_policy.png';
import privacyPolicyIcon from '@/lib/privacy_policy.png';
import paymentPolicyIcon from '@/lib/payment_policy.png';
import returnRefundPolicyIcon from '@/lib/return&refund_policy.png';
import shippingPolicyIcon from '@/lib/shipping_policy.png';
import conditionsRestrictionsIcon from '@/lib/condition&restrictions.png';
import complaintResolutionIcon from '@/lib/complaint_resolution.png';

type PolicySectionProps = {
  id: string;
  number: string;
  title: string;
  icon: StaticImageData;
  children: ReactNode;
};

function PolicySection({ id, number, title, icon, children }: PolicySectionProps) {
  return (
    <section className="policy-card" id={id}>
      <details className="policy-details">
        <summary className="policy-summary">
          <span className="policy-icon-wrap">
            <Image src={icon} alt="" aria-hidden="true" width={60} height={60} className="policy-icon-image" />
          </span>
          <span className="policy-summary-title"><span className="policy-number">{number}.</span> {title}</span>
          <span className="policy-toggle" aria-hidden="true" />
        </summary>
        <div className="policy-content">{children}</div>
      </details>
    </section>
  );
}

export default function PoliciesPage() {
  return (
    <main className="policy-page">
      <div className="policy-page-inner">
        <nav className="policy-breadcrumb" aria-label="Breadcrumb">
          <span>FITFASHION</span><span className="policy-breadcrumb-separator">/</span><span>SUPPORT &amp; POLICIES</span>
        </nav>

        <div className="page-intro">
          <h1>Support &amp; <i>Policies.</i></h1>
          <p>Everything you need to know for a more confident and comfortable shopping experience with Fitfashion.</p>
          <span className="policy-intro-underline" aria-hidden="true" />
        </div>

        <div className="policy-accordion">
        <PolicySection id="pricing" number="01" title="Pricing Policy" icon={pricingPolicyIcon}>
          <h3>Currency</h3>
          <p>All product prices listed on the Fitfashion website are calculated in Vietnamese Dong (VND).</p>

          <h3>Taxes and Surcharges</h3>
          <ul>
            <li>The selling price displayed on each product is the final retail price inclusive of VAT.</li>
            <li>Product prices do not include shipping fees. Delivery fees will be automatically calculated by the system and clearly displayed at the checkout step before the customer confirms the order.</li>
            <li>The shop commits not to charge any additional packaging fees or hidden costs beyond the confirmed total order value.</li>
          </ul>
        </PolicySection>

        <PolicySection id="privacy" number="02" title="Privacy Policy" icon={privacyPolicyIcon}>
          <h3>1. Purpose and Scope of Information Collection</h3>
          <p>We only collect necessary information to process orders and provide customer care, including:</p>
          <p>Full name, phone number, email, and shipping address. Customers are solely responsible for the accuracy of the provided information.</p>

          <h3>2. Scope of Information Use</h3>
          <p>Customer information is strictly used internally within the operational scope of Fitfashion to:</p>
          <ul>
            <li>Confirm orders, deliver goods, and support product returns/exchanges.</li>
            <li>Contact customers to resolve complaints or notify them of order changes.</li>
            <li>Send promotional information and new collections (only when the customer subscribes to newsletters).</li>
          </ul>

          <h3>3. Information Storage Period</h3>
          <p>Customers' personal data will be stored on our secure system until a cancellation request is made by the customer or when the shop ceases operations.</p>

          <h3>4. Address of the Unit Collecting and Managing Personal Information</h3>
          <ul>
            <li><strong>Business Entity:</strong> [Company Name / Business Household on license]</li>
            <li><strong>Address:</strong> [Registered Head Office Address]</li>
            <li><strong>Hotline:</strong> [Phone Number]</li>
            <li><strong>Email:</strong> [Contact Email]</li>
          </ul>

          <h3>5. Means and Tools for Users to Access and Edit Personal Data</h3>
          <p>Customers have the right to self-check, update, adjust, or request the deletion of their personal information by logging into their account on the website or contacting the shop directly via hotline/email for support within 24 hours.</p>

          <h3>6. Commitment to Protecting Customer Personal Information</h3>
          <p>We are committed to never selling, sharing, or exchanging customers' personal information with any third party, except for providing the name, phone number, and address to the shipping carrier to execute delivery, or upon request by competent legal authorities.</p>
        </PolicySection>

        <PolicySection id="payment" number="03" title="Payment Policy" icon={paymentPolicyIcon}>
          <p>Customers shopping at Fitfashion can choose one of the following payment methods:</p>

          <h3>1. Cash on Delivery (COD)</h3>
          <p>Customers pay cash directly to the delivery staff upon receiving and inspecting the package.</p>

          <h3>2. Bank Transfer</h3>
          <p>Customers transfer money according to the account details displayed at checkout with the transfer note: [Order ID] + [Phone Number]. The order will be processed immediately once the system records the payment.</p>

          <h3>3. Online Payment via Card / E-wallet</h3>
          <p>Supports domestic ATM cards, international cards (Visa/Mastercard), and e-wallets [MoMo / VNPay / ZaloPay - if applicable].</p>

          <h3>Payment Security Commitment</h3>
          <p>All online payment transactions are processed through intermediary payment gateways that meet international security standards. The website does not store customers' card numbers or CVV codes.</p>
        </PolicySection>

        <PolicySection id="returns" number="04" title="Return &amp; Refund Policy" icon={returnRefundPolicyIcon}>
          <h3>1. Return/Exchange Period</h3>
          <p>Customers are supported with product exchanges within 7 days from the date of successful delivery (based on the shipping carrier's tracking status).</p>

          <h3>2. Eligible Product Conditions</h3>
          <p>Products must still have original tags, labels, and the shop's original packaging intact. Clothing must be unused, unwashed, unironed, free of stains, free of strange odors (perfume, sweat, cigarette smoke, lipstick, makeup, etc.), and undamaged by customer impact. A purchase invoice or order information on the system is required for verification.</p>
          <p><strong>Note:</strong> Returns/exchanges do not apply to underwear, socks, accessories, or items in promotional discount programs, except in cases of manufacturer defects.</p>

          <h3>3. Return/Exchange Shipping Cost Regulations</h3>
          <p>100% free two-way shipping if the product has a manufacturing defect (torn, loose stitching, abnormal fading), or if the wrong model, color, or size was delivered compared to the order. Customers cover the shipping fees if they wish to exchange for a different size or model due to personal preference (applicable only to products of equal or higher value than the purchased item).</p>

          <h3>4. Refund Process &amp; Timeline</h3>
          <p>Customers message their order details via Chatbot or call the hotline [Phone Number] along with an unboxing video and photos of the product for verification. The shop only issues refunds if the product is defective and out of stock for exchange, or if a prepaid order is out of stock. Refunds via bank transfer take 1 - 3 business days from the date the shop receives the returned goods.</p>
        </PolicySection>

        <PolicySection id="shipping" number="05" title="Shipping Policy" icon={shippingPolicyIcon}>
          <h3>1. Delivery Scope</h3>
          <p>Nationwide delivery through reputable shipping partners: Giao Hang Nhanh (GHN), Giao Hang Tiet Kiem (GHTK), and Viettel Post.</p>

          <h3>2. Estimated Delivery Time</h3>
          <ul>
            <li>Inner city [Ho Chi Minh City / Hanoi]: 1 - 2 business days.</li>
            <li>Other provinces and cities: 3 - 5 business days (excluding Sundays and public holidays).</li>
          </ul>

          <h3>3. Shipping Fees</h3>
          <ul>
            <li>Calculated based on the actual rate table of the shipping carrier displayed at checkout.</li>
            <li>Free shipping (Freeship) for orders valued at 1,000,000 VND or more.</li>
          </ul>

          <h3>4. Responsibilities Upon Delivery and Receipt</h3>
          <p>The shipping carrier is responsible for providing complete delivery documents (waybill code, delivery note). In case of delivery delays beyond the estimated timeframe, the shop will proactively notify the customer; customers will receive a voucher or discount offer if the delivery is delayed by more than 5 days compared to the initial commitment.</p>
        </PolicySection>

        <PolicySection id="conditions" number="06" title="Conditions &amp; Restrictions" icon={conditionsRestrictionsIcon}>
          <h3>1. Inspection Regulations (Co-inspection)</h3>
          <ul>
            <li>The shop encourages customers to visually inspect the package alongside the delivery staff (checking for the correct model, color, size, and quantity).</li>
            <li>To ensure maximum protection of rights, please record a continuous, clear unboxing video to serve as evidence for comparison in case of missing items or manufacturing defects.</li>
          </ul>

          <h3>2. Service Provision Restrictions</h3>
          <ul>
            <li>The shop reserves the right to refuse or cancel orders in cases where incorrect delivery information is provided, the customer cannot be contacted after 3 attempts, or the customer has a history of refusing deliveries multiple times without a valid reason.</li>
            <li>The maximum order quantity per promotional product code is [5] items/customer to ensure fairness for all buyers.</li>
          </ul>

          <h3>3. Note on Product Colors</h3>
          <p>The actual color of the clothing may differ by approximately 3% - 5% compared to the images on the website due to lighting conditions during photography and the screen resolution of the viewer's device.</p>
        </PolicySection>

        <PolicySection id="complaints" number="07" title="Complaint Resolution" icon={complaintResolutionIcon}>
          <h3>Step 1: Receiving Complaints</h3>
          <p>Customers submit feedback via Hotline [Phone Number] or Email [Support Email].</p>
          <p><strong>Working hours:</strong> 8:00 AM - 10:00 PM daily.</p>

          <h3>Step 2: Verification &amp; Response</h3>
          <p>Within 24 business hours of receiving the information, the Customer Service department will contact the customer to verify the order status and propose a specific resolution such as replacement, refund, or supplementary delivery.</p>

          <h3>Step 3: Final Resolution</h3>
          <p>The maximum time to complete complaint handling shall not exceed 3 - 5 business days.</p>

          <h3>Step 4: Dispute Resolution</h3>
          <p>All disagreements will be prioritized for resolution through negotiation and mediation in the spirit of protecting consumer rights. If the two parties fail to reach an agreement, the matter will be brought before the competent People's Court in [Province/City where the shop is headquartered] for resolution in accordance with Vietnamese law.</p>
        </PolicySection>
      </div>

        <div className="policy-bottom-banner">
          <div className="policy-bottom-copy">
            <strong>Shop with confidence, feel good with Fitfashion!</strong>
            <span>We are here to make every shopping experience feel easy, thoughtful, and personal.</span>
          </div>
          <span className="policy-bottom-ribbon" aria-hidden="true" />
        </div>
      </div>
    </main>
  );
}
