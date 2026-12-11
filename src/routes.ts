/** Route chunks (code-split). Kept in one place so they can be prefetched. */
export const routes = {
  home: () => import('./pages/Home'),
  shop: () => import('./pages/Shop'),
  product: () => import('./pages/Product'),
  checkout: () => import('./pages/Checkout'),
  shipping: () => import('./pages/Shipping'),
  conditionPricing: () => import('./pages/ConditionPricing'),
  styleguide: () => import('./pages/Styleguide'),
  notFound: () => import('./pages/NotFound'),
};
