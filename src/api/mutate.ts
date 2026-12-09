import { MutationObserver, type MutationObserverOptions } from '@tanstack/react-query';

import { queryClient } from './query-client';

/**
 * Runs a mutation outside a component. Session and shop actions are plain async functions that screens
 * call directly, so they cannot use the `useMutation` hook; a MutationObserver is the same machinery
 * (retries, cache entry, onMutate/onError/onSettled) without React.
 */
export function runMutation<TData, TVariables, TContext = unknown>(
  options: MutationObserverOptions<TData, Error, TVariables, TContext>,
  variables: TVariables,
): Promise<TData> {
  return new MutationObserver(queryClient, options).mutate(variables);
}
