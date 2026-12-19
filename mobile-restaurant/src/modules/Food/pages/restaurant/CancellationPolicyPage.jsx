import CMSPage from "@food/components/user/CMSPage"
import useRestaurantBackNavigation from "@food/hooks/useRestaurantBackNavigation"
import PartnerPolicyCard from "@/shared/components/PartnerPolicyCard"

/** Restaurant cancellation charges (Admin > Partner Onboarding & Rules) + CMS "cancellation_restaurant" text. */
export default function CancellationPolicyPage() {
  const goBack = useRestaurantBackNavigation()
  return (
    <CMSPage
      endpoint="/food/pages/cancellation_restaurant"
      title="Cancellation & Refund Policy"
      module="RESTAURANT"
      goBack={goBack}
      fallbackPath="/food/restaurant"
      topContent={<PartnerPolicyCard kind="restaurant" />}
    />
  )
}
