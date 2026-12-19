// /food/restaurant/growth?tab=offers|promote|packaging|charges
import { protectedRoute } from '@food/components/restaurant/restaurantRoutes';
import GrowthPage from '@food/pages/restaurant/GrowthPage';

export default protectedRoute(GrowthPage);
