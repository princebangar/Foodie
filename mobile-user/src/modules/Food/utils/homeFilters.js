// Admin > User App Settings: option ids (quick chips, "Filters and sorting" sheet) -> what Home sends to
// GET /food/restaurant/restaurants.
import { userAPI } from '@food/api';

export const FILTER_PARAMS = {
  under30: { maxDeliveryTime: 30 },
  under45: { maxDeliveryTime: 45 },
  rating35: { minRating: 3.5 },
  rating4: { minRating: 4 },
  rating45: { minRating: 4.5 },
  under1km: { radiusKm: 1 },
  under2km: { radiusKm: 2 },
  priceUnder200: { maxPrice: 200 },
  price200to350: { minPrice: 200, maxPrice: 350 },
  priceAbove350: { minPrice: 350 },
  pureVeg: { pureVeg: 'true' },
  noPackaging: { noPackaging: 'true' },
  greatOffers: { hasOffers: 'true' },
  topRated: { topRated: 'true' },
  trusted: { trusted: 'true' },
  // need the customer's past orders, filled in by applyFilterParams
  previouslyOrdered: {},
  newToYou: {},
};

// sort option id -> API sortBy (null = the default order)
export const SORT_VALUES = {
  relevance: null,
  rating: 'rating-high',
  deliveryTime: 'deliveryTime',
  costLow: 'price-low',
  costHigh: 'price-high',
  distance: 'nearest',
};

export const isSortOption = (id) => Object.prototype.hasOwnProperty.call(SORT_VALUES, id);
export const isFilterOption = (id) => Object.prototype.hasOwnProperty.call(FILTER_PARAMS, id);

let past = { at: 0, owner: '', ids: [] };
async function pastRestaurantIds() {
  const owner = globalThis.localStorage?.getItem('user_accessToken') || '';
  if (!owner) return [];
  if (past.owner === owner && Date.now() - past.at < 60 * 1000) return past.ids;
  const res = await userAPI.getOrders({ page: 1, limit: 100 });
  const d = res?.data?.data;
  const orders = Array.isArray(d) ? d : d?.orders || d?.docs || d?.items || d?.data || [];
  const ids = [
    ...new Set(
      orders
        .map((o) => o?.restaurantId?._id || o?.restaurantId || o?.restaurant?._id || o?.restaurant?.id)
        .filter((x) => typeof x === 'string' && /^[a-f0-9]{24}$/i.test(x)),
    ),
  ];
  past = { at: Date.now(), owner, ids };
  return ids;
}

/** Adds the query params of the selected filters to `params`. */
export async function applyFilterParams(params, selected) {
  if (!selected?.size) return params;
  for (const id of selected) Object.assign(params, FILTER_PARAMS[id] || {});
  if (selected.has('previouslyOrdered') || selected.has('newToYou')) {
    const ids = await pastRestaurantIds().catch(() => []);
    if (selected.has('previouslyOrdered')) params.onlyIds = ids.join(',');
    if (selected.has('newToYou') && ids.length) params.excludeIds = ids.join(',');
  }
  return params;
}

// Used until the first copy of the admin config arrives
export const DEFAULT_QUICK = [
  { id: 'under30', label: 'Under 30 mins' },
  { id: 'pureVeg', label: 'Pure Veg' },
  { id: 'rating4', label: 'Rating 4.0+' },
  { id: 'newToYou', label: 'New to you' },
  { id: 'greatOffers', label: 'Great offers' },
  { id: 'under45', label: 'Under 45 mins' },
];
export const DEFAULT_GROUPS = [
  { id: 'sort', title: 'Sort By', type: 'single', options: [{ id: 'relevance', label: 'Relevance' }, { id: 'rating', label: 'Rating: High to Low' }, { id: 'costLow', label: 'Cost: Low to High' }, { id: 'costHigh', label: 'Cost: High to Low' }] },
  { id: 'time', title: 'Time', type: 'single', options: [{ id: 'under30', label: 'Under 30 mins' }, { id: 'under45', label: 'Under 45 mins' }] },
  { id: 'rating', title: 'Rating', type: 'single', options: [{ id: 'rating35', label: 'Rated 3.5+' }, { id: 'rating4', label: 'Rated 4.0+' }, { id: 'rating45', label: 'Rated 4.5+' }] },
];

const on = (x) => x && x.enabled !== false;

/** Visible groups with only the options this app version understands. */
export function visibleGroups(cms) {
  const groups = cms?.filterSheet?.groups || DEFAULT_GROUPS;
  return groups
    .filter(on)
    .map((g) => ({ ...g, options: (g.options || []).filter((o) => on(o) && (isSortOption(o.id) || isFilterOption(o.id))) }))
    .filter((g) => g.options.length);
}

export function visibleQuick(cms) {
  if (cms?.quickFilters?.enabled === false) return [];
  return (cms?.quickFilters?.items || DEFAULT_QUICK).filter((x) => on(x) && isFilterOption(x.id));
}

/** Toggle one option; in a "single" group the other options of the group are cleared. */
export function toggleOption(selected, id, siblings = []) {
  const next = new Set(selected);
  const had = next.has(id);
  for (const s of siblings) next.delete(s);
  if (had) next.delete(id);
  else next.add(id);
  return next;
}
