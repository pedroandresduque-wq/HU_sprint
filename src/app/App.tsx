import React from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import { AuthProvider } from "./context/AuthContext";
import { AccountsProvider } from "./context/AccountsContext";
import { CategoriesProvider } from "./context/CategoriesContext";
import { Toaster } from "sonner";

export default function App() {
  return (
    <AuthProvider>
      <AccountsProvider>
        <CategoriesProvider>
          <RouterProvider router={router} />
          <Toaster richColors position="top-right" />
        </CategoriesProvider>
      </AccountsProvider>
    </AuthProvider>
  );
}