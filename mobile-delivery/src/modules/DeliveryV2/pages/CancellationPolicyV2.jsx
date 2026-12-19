import CMSPage from "@food/components/user/CMSPage"
import useDeliveryBackNavigation from "../hooks/useDeliveryBackNavigation"
import PartnerPolicyCard from "@/shared/components/PartnerPolicyCard"

/** Delivery partner cancellation charges (Admin > Partner Onboarding & Rules) + CMS "cancellation_delivery" text. */
export default function CancellationPolicyV2() {
  const goBack = useDeliveryBackNavigation()
  return (
    <CMSPage
      endpoint="/food/pages/cancellation_delivery"
      title="Cancellation & Refund Policy"
      module="DELIVERY"
      goBack={goBack}
      fallbackPath="/food/delivery"
      topContent={<PartnerPolicyCard kind="delivery" />}
    />
  )
}
