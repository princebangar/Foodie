// Explore > FAQs: only the restaurant FAQs (Admin > Help & Support for restaurants), opened straight on the questions.
import CMSPage from "@food/components/user/CMSPage"
import { API_ENDPOINTS } from "@food/api/config"
import useRestaurantBackNavigation from "@food/hooks/useRestaurantBackNavigation"

export default function RestaurantFaqPage() {
  const goBack = useRestaurantBackNavigation()
  return (
    <CMSPage
      endpoint={API_ENDPOINTS.ADMIN.SUPPORT_RESTAURANT_PUBLIC}
      title="FAQs"
      module="RESTAURANT"
      goBack={goBack}
      fallbackPath="/food/restaurant"
      faqOnly
    />
  )
}
