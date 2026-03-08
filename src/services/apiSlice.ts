// src/services/apiSlice.ts
"use client";

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = process.env.NEXT_PUBLIC_API_URL ;

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth?.token;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
    tagTypes: ["Drivers", "Users","Routes"],
  endpoints: (builder) => ({
 
    login: builder.mutation({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
    }),

   
    getDrivers: builder.query({
      query: () => "/auth/users?role=driver",
       providesTags: ["Drivers"],
    }),
    getUsers: builder.query({
      query: () => "/auth/users?role=user",
       providesTags: ["Users"],
    }),

updateDriverStatus: builder.mutation({
  query: ({ id, driver_status }) => ({
    url: "/auth/driver/status",
    method: "PUT",
    body: { id, driver_status },
  }),
  invalidatesTags: ["Drivers"],
}),
deleteUser: builder.mutation({
  query: (id) => ({
    url: `/auth/users/${id}`,
    method: "DELETE",
  }),
  invalidatesTags: ["Users"],
}),

    
updateUser: builder.mutation({
  query: ({ id, firstName, lastName, phone, driver_status }) => ({
    url: `/auth/users/${id}`,
    method: "PUT",
    body: {
      firstName: firstName || "Unknown",
      lastName: lastName || "Unknown",
      phone: phone || "N/A",
      driver_status: driver_status || "disabled",
    },
  }),
   invalidatesTags: ["Users"],
}),

registerUser: builder.mutation({
  query: (body) => ({
    url: "/auth/signin",   
    method: "POST",
    body,
  }),
  invalidatesTags: ["Users"], 
}),

getWalletUsers: builder.query({
  query: () => "/wallet/users",
  providesTags: ["Users"], 
}),



registerDriver: builder.mutation({
  query: (body) => ({
    url: "/auth/driver/register", 
    method: "POST",
    body,
  }),
  invalidatesTags: ["Drivers"],
}),
createRoute: builder.mutation({
  query: (payload) => ({
    url: "/route",
    method: "POST",
    body: payload,
  }),
   invalidatesTags: ["Routes"],
}),
   getRoutes: builder.query({
      query: () => ({
        url: "/route",
        method: "GET",
      }),
      providesTags: ["Routes"],
    }),
      updateRoute: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/route/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Routes"],
    }),
    
    deleteRoute: builder.mutation({
      query: (id: number | string) => ({
        url: `/route/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Routes"],
    }),
updateWalletAmount: builder.mutation({
  query: ({ id, data }) => ({
    url: `/wallet/users/${id}/amount`,
    method: "PATCH",
    body: data,
  }),
  invalidatesTags: ["Users"], 
}),








  }),
});

export const { useLoginMutation,useUpdateWalletAmountMutation,useGetWalletUsersQuery,useDeleteRouteMutation,useGetRoutesQuery,useUpdateRouteMutation,useRegisterDriverMutation,useCreateRouteMutation,useRegisterUserMutation, useGetDriversQuery, useGetUsersQuery,useUpdateDriverStatusMutation,useUpdateUserMutation,useDeleteUserMutation } =
  apiSlice;
