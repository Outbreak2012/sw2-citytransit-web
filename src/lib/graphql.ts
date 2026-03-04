import { GraphQLClient } from 'graphql-request'
import { useAuthStore } from '@/store/authStore'

const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:8080/graphql'

export const graphqlClient = new GraphQLClient(GRAPHQL_URL, {
  headers: () => {
    const token = useAuthStore.getState().accessToken
    return {
      Authorization: token ? `Bearer ${token}` : '',
    }
  },
})

export const gql = String.raw
