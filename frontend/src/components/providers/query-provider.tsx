"use client"

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import { useState } from "react"

import { SESSION_QUERY_KEY } from "@/features/auth/hooks/use-session"
import { ApiError } from "@/lib/api/api-error"

interface QueryProviderProps {
  children: React.ReactNode
}

function createQueryClient() {
  // Any request can reveal that the session has ended
  const handleError = (error: Error) => {
    const isSignedOut =
      error instanceof ApiError &&
      (error.status === 401 ||
        (error.status === 403 && error.message === "Inactive user"))

    if (!isSignedOut) {
      return
    }

    queryClient.setQueryData(SESSION_QUERY_KEY, null)
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== SESSION_QUERY_KEY[0],
    })
  }

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        // Repeating a 4xx response would only give the same answer
        retry: (failureCount, error) => {
          const isClientError =
            error instanceof ApiError &&
            error.status >= 400 &&
            error.status < 500

          return !isClientError && failureCount < 1
        },
      },
    },
  })

  return queryClient
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}