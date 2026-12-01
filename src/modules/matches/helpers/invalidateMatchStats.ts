import type { ApolloCache } from '@apollo/client';

export function invalidateMatchStats(cache: ApolloCache) {
  cache.evict({ id: 'ROOT_QUERY', fieldName: 'MATCHES_STATS' });
}
