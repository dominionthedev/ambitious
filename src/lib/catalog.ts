import { queryOptions } from '@tanstack/react-query';
import { getPublicCatalog } from './prism.functions';
export const catalogQuery=queryOptions({queryKey:['catalog'],queryFn:()=>getPublicCatalog(),staleTime:30000});
