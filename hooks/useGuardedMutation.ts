"use client";

import {
  type DefaultError,
  type MutateOptions,
  useMutation,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { useCallback, useRef } from "react";

/**
 * `useMutation` whose `mutate` ignores calls while a request is still running. React Query
 * re-renders `isPending` a tick later, so a fast double click could otherwise send the same
 * request twice (two "add to bag", two deletes…).
 */
export function useGuardedMutation<
  TData = unknown,
  TError = DefaultError,
  TVariables = void,
  TContext = unknown,
>(options: UseMutationOptions<TData, TError, TVariables, TContext>) {
  const inFlight = useRef(false);
  const mutation = useMutation<TData, TError, TVariables, TContext>({
    ...options,
    onSettled: (...args) => {
      inFlight.current = false;
      return options.onSettled?.(...args);
    },
  });

  const { mutate: rawMutate } = mutation;
  const mutate = useCallback(
    (variables: TVariables, opts?: MutateOptions<TData, TError, TVariables, TContext>) => {
      if (inFlight.current) return;
      inFlight.current = true;
      rawMutate(variables, opts);
    },
    [rawMutate],
  );

  return { ...mutation, mutate };
}
