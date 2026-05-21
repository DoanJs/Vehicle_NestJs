// // src/graphql/apolloClient.ts

// import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

// export const apolloClient = new ApolloClient({
//   link: new HttpLink({
//     uri: "http://localhost:5000/graphql",
//   }),
//   cache: new InMemoryCache(),
// });

// src/graphql/apolloClient.ts
// src/graphql/apolloClient.ts

// import { ApolloClient, ApolloLink, HttpLink } from "@apollo/client";
// import cache from "./cache";

// const httpLink = new HttpLink({
//   uri: "http://localhost:5000/graphql",
// });

// const authLink = new ApolloLink((operation, forward) => {
//   const access_token = localStorage.getItem("access_token");

//   operation.setContext(({ headers = {} }) => ({
//     headers: {
//       ...headers,
//       ...(access_token && {
//         Authorization: `Bearer ${access_token}`,
//       }),
//     },
//   }));

//   return forward(operation);
// });

// export const apolloClient = new ApolloClient({
//   link: authLink.concat(httpLink),
//   cache,
// });

import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
  Observable,
} from "@apollo/client";

const GRAPHQL_URL = "http://localhost:5000/graphql";
const REFRESH_TOKEN_URL = "http://localhost:5000/refresh_token";

const httpLink = new HttpLink({
  uri: GRAPHQL_URL,
  credentials: "include",
});

const cache = new InMemoryCache();

export const refreshAccessToken = async (): Promise<string> => {
  const response = await fetch(REFRESH_TOKEN_URL, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Refresh token failed");
  }

  const data = await response.json();

  localStorage.setItem("access_token", data.access_token);

  return data.access_token;
};

const isUnauthorizedError = (error: unknown): boolean => {
  const message = JSON.stringify(error).toLowerCase();

  return (
    message.includes("401") ||
    message.includes("unauthorized") ||
    message.includes("jwt expired")
  );
};

const authLink = new ApolloLink((operation, forward) => {
  const accessToken = localStorage.getItem("access_token");

  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      ...(accessToken
        ? {
            Authorization: `Bearer ${accessToken}`,
          }
        : {}),
    },
  }));

  return forward(operation);
});

const refreshLink = new ApolloLink((operation, forward) => {
  return new Observable((observer) => {
    let sub: any;
    let isRetrying = false;

    const retryRequest = async () => {
      isRetrying = true;

      const newAccessToken = await refreshAccessToken();

      operation.setContext(({ headers = {} }) => ({
        headers: {
          ...headers,
          Authorization: `Bearer ${newAccessToken}`,
        },
      }));

      sub = forward(operation).subscribe({
        next: (result) => {
          observer.next(result);
        },
        error: (error) => {
          observer.error(error);
        },
        complete: () => {
          observer.complete();
        },
      });
    };

    sub = forward(operation).subscribe({
      next: async (result) => {
        if (result.errors && isUnauthorizedError(result.errors)) {
          try {
            await retryRequest();
          } catch (error) {
            localStorage.removeItem("access_token");
            window.location.href = "/login";
            observer.error(error);
          }

          return;
        }

        observer.next(result);
      },

      error: async (error) => {
        if (!isUnauthorizedError(error)) {
          observer.error(error);
          return;
        }

        try {
          await retryRequest();
        } catch (refreshError) {
          localStorage.removeItem("access_token");
          window.location.href = "/login";
          observer.error(refreshError);
        }
      },

      complete: () => {
        if (!isRetrying) {
          observer.complete();
        }
      },
    });

    return () => {
      sub?.unsubscribe?.();
    };
  });
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([authLink, refreshLink, httpLink]),
  cache,
});
