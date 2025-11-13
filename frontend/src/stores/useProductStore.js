import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios";

export const useProductStore = create((set, get) => ({
  products: [],
  loading: false,
  error: null,

  setProducts: (products) => set({ products }),

  createProduct: async (productData) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.post("/products", productData);
      const currentProducts = get().products;
      set({
        products: [...currentProducts, res.data],
        loading: false,
      });
      toast.success("Product created successfully!");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create product");
      set({ loading: false, error: error.message });
    }
  },

  fetchAllProducts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get("/products");
      set({ products: response.data.products, loading: false });
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to fetch products");
      set({ loading: false, error: error.message });
    }
  },

  fetchProductsByCategory: async (category) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get(`/products/category/${category}`);
      set({ products: response.data.products, loading: false });
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to fetch products");
      set({ loading: false, error: error.message });
    }
  },

  deleteProduct: async (productId) => {
    set({ loading: true, error: null });
    try {
      await axios.delete(`/products/${productId}`);
      const updatedProducts = get().products.filter((product) => product._id !== productId);
      set({ products: updatedProducts, loading: false });
      toast.success("Product deleted successfully!");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to delete product");
      set({ loading: false, error: error.message });
    }
  },

  toggleFeaturedProduct: async (productId) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.patch(`/products/${productId}`);
      const updatedProducts = get().products.map((product) =>
        product._id === productId ? { ...product, isFeatured: response.data.isFeatured } : product
      );
      set({ products: updatedProducts, loading: false });
      toast.success("Product updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update product");
      set({ loading: false, error: error.message });
    }
  },

  fetchFeaturedProducts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get("/products/featured");
      set({ products: response.data, loading: false });
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to fetch featured products");
      set({ loading: false, error: error.message });
    }
  },
}));
