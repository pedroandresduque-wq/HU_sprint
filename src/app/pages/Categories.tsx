import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { AlertTriangle, Edit2, Plus, Trash2, X } from "lucide-react";
import { Category, useCategories } from "../context/CategoriesContext";

type CategoryFormValues = {
  name: string;
  description: string;
};

export function Categories() {
  const { categories, createCategory, updateCategory, deleteCategory } = useCategories();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>();

  const openModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      reset({
        name: category.name,
        description: category.description ?? "",
      });
    } else {
      setEditingCategory(null);
      reset({
        name: "",
        description: "",
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const onSubmit = (data: CategoryFormValues) => {
    const ok = editingCategory
      ? updateCategory(editingCategory.id, data.name, data.description)
      : createCategory(data.name, data.description);

    if (ok) closeModal();
  };

  const handleDelete = (category: Category) => {
    if (
      window.confirm(
        `¿Estás seguro que deseas eliminar la categoría "${category.name}"?`
      )
    ) {
      deleteCategory(category.id);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestión de Categorías</h1>
            <p className="mt-2 text-gray-600">
              Crea y administra categorías para organizar tus gastos.
            </p>
          </div>

          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white shadow transition-colors hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Nueva categoría
          </button>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-gray-600">No tienes categorías registradas aún.</p>
            <button
              onClick={() => openModal()}
              className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-white"
            >
              Crear primera categoría
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl bg-white shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Nombre
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Descripción
                  </th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{category.name}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {category.description || "Sin descripción"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => openModal(category)}
                          className="text-emerald-600 hover:text-emerald-800"
                          title="Editar categoría"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          className="text-red-600 hover:text-red-800"
                          title="Eliminar categoría"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingCategory ? "Editar categoría" : "Nueva categoría"}
                </h2>
                <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Nombre
                  </label>
                  <input
                    {...register("name", {
                      required: "El nombre es obligatorio",
                      maxLength: {
                        value: 50,
                        message: "Máximo 50 caracteres",
                      },
                    })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-emerald-500"
                    placeholder="Ej: Alimentación"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Descripción
                  </label>
                  <textarea
                    {...register("description", {
                      maxLength: {
                        value: 120,
                        message: "Máximo 120 caracteres",
                      },
                    })}
                    className="min-h-24 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-emerald-500"
                    placeholder="Opcional"
                  />
                  {errors.description && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4" />
                  <span>Las categorías no pueden repetirse con el mismo nombre.</span>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
                  >
                    {editingCategory ? "Guardar cambios" : "Crear categoría"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}