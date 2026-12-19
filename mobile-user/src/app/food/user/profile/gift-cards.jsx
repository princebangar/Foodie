// /food/user/profile/gift-cards — login required
import Page from '@food/pages/user/profile/GiftCards';
import { protectedRoute } from '@food/components/user/UserRouter';

export default protectedRoute(Page, { fallback: 'loader' });
