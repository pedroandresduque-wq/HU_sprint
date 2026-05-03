import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "./AuthContext";

export type Category = {
  id: string;
  userId: string;
  name: string;
  description: string;
  active: boolean;
};

type CategoriesContextType = {
  categories: Category[];
  createCategory: (name: string, description?: string) => boolean;
  updateCategory: (id: string, name: string, description?: string) => boolean;
  deleteCategory: (id: string) => boolean;
};

const CategoriesContext = createContext<CategoriesContextType | undefined>(undefined);

const STORAGE_KEY = "app_categories";

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function CategoriesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [allCategories, setAllCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allCategories));
  }, [allCategories]);

  const categories = useMemo(() => {
    return allCategories.filter((category) => category.userId === user?.id && category.active);
  }, [allCategories, user?.id]);

  const createCategory = (name: string, description = "") => {
    if (!user) return false;

    const cleanName = name.trim();
    if (!cleanName) {
      toast.error("El nombre de la categoría es obligatorio");
      return false;
    }

    const duplicate = categories.some(
      (category) => normalize(category.name) === normalize(cleanName)
    );

    if (duplicate) {
      toast.error("Ya existe una categoría con ese nombre");
      return false;
    }

    const newCategory: Category = {
      id: crypto.randomUUID(),
      userId: user.id,
      name: cleanName,
      description: description.trim(),
      active: true,
    };

    setAllCategories((prev) => [...prev, newCategory]);
    toast.success("Categoría creada exitosamente");
    return true;
  };

  const updateCategory = (id: string, name: string, description = "") => {
    const cleanName = name.trim();
    if (!cleanName) {
      toast.error("El nombre de la categoría es obligatorio");
      return false;
    }

    const duplicate = categories.some(
      (category) => category.id !== id && normalize(category.name) === normalize(cleanName)
    );

    if (duplicate) {
      toast.error("Ya existe una categoría con ese nombre");
      return false;
    }

    setAllCategories((prev) =>
      prev.map((category) =>
        category.id === id
          ? { ...category, name: cleanName, description: description.trim() }
          : category
      )
    );

    toast.success("Categoría actualizada");
    return true;
  };

  const deleteCategory = (id: string) => {
    setAllCategories((prev) =>
      prev.map((category) => (category.id === id ? { ...category, active: false } : category))
    );
    toast.success("Categoría eliminada");
    return true;
  };

  return (
    <CategoriesContext.Provider
      value={{
        categories,
        createCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories() {
  const context = useContext(CategoriesContext);
  if (!context) {
    throw new Error("useCategories must be used within a CategoriesProvider");
  }
  return context;
}