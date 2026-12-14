import { commerce, type ProductQuery } from '../commerce';
import { useAsync } from './useAsync';

export const useCollections = () => useAsync(() => commerce.listCollections(), []);

export const useProducts = (query: ProductQuery = {}) =>
  useAsync(() => commerce.listProducts(query), [query.search, query.category, query.sort]);
