import CMSPage from "@food/components/user/CMSPage"
import { API_ENDPOINTS } from "@food/api/config"
import useAppBackNavigation from "@food/hooks/useAppBackNavigation"

export default function Cancellation() {
  const goBack = useAppBackNavigation()
  return (
    <CMSPage
      endpoint={API_ENDPOINTS.ADMIN.CANCELLATION_PUBLIC}
      title="Cancellation Policy"
      module="USER"
      goBack={goBack}
      fallbackPath="/food/user"
    />
  )
}
