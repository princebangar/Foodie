import PolicyEditor from "@food/components/admin/PolicyEditor"
import { REFUND_SAMPLE, REFUND_GLANCE_SAMPLE } from "@food/constants/policySamples"

export default function RefundPolicy() {
  return <PolicyEditor baseKey="refund" label="Refund Policy" withGlance sample={REFUND_SAMPLE} glanceSample={REFUND_GLANCE_SAMPLE} />
}
