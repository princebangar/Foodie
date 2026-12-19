// /food/user/profile/feedback — login required
import Page from '@food/pages/user/profile/SendFeedback';
import { protectedRoute } from '@food/components/user/UserRouter';

export default protectedRoute(Page, { fallback: 'loader' });
