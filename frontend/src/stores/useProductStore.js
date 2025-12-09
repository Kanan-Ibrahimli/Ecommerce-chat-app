import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios";

export const useProductStore = create((set, get) => ({
  products: [],
  loading: false,
  filteredProducts: [],
  sortBy: "default",

  setProducts: (products) => set({ products }),

  // Sort products by price
  setSortBy: (sortOption) => {
    set({ sortBy: sortOption });

    const { filteredProducts } = get();
    let sorted = [...filteredProducts];

    if (sortOption === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortOption === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    }
    // if "default", keep current order

    set({ filteredProducts: sorted });
  },

  // Search/filter by product name
  searchProducts: (query) => {
    const { products } = get();

    if (!query.trim()) {
      set({ filteredProducts: products });
      return;
    }

    const filtered = products.filter((product) =>
      product.name.toLowerCase().includes(query.toLowerCase())
    );

    set({ filteredProducts: filtered });
  },

  createProduct: async (productData) => {
    set({ loading: true });
    try {
      const res = await axios.post("/products", productData);
      set((prevState) => ({
        products: [...prevState.products, res.data],
        loading: false,
      }));
    } catch (error) {
      toast.error(error.response.data.error);
      set({ loading: false });
    }
  },

  fetchAllProducts: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/products");
      set({
        products: response.data.products,
        filteredProducts: response.data.products,
        loading: false,
        sortBy: "default",
      });
    } catch (error) {
      set({ error: "Failed to fetch products", loading: false });
      toast.error(error.response.data.error || "Failed to fetch products");
    }
  },

  fetchProductsByCategory: async (category) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/products/category/${category}`);
      set({
        products: response.data.products,
        filteredProducts: response.data.products,
        loading: false,
        sortBy: "default",
      });
    } catch (error) {
      set({ error: "Failed to fetch products", loading: false });
      toast.error(error.response.data.error || "Failed to fetch products");
    }
  },

  deleteProduct: async (productId) => {
    set({ loading: true });
    try {
      await axios.delete(`/products/${productId}`);
      set((prevProducts) => ({
        products: prevProducts.products.filter(
          (product) => product._id !== productId
        ),
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      toast.error(error.response.data.error || "Failed to delete product");
    }
  },

  toggleFeaturedProduct: async (productId) => {
    set({ loading: true });
    try {
      const response = await axios.patch(`/products/${productId}`);
      set((prevProducts) => ({
        products: prevProducts.products.map((product) =>
          product._id === productId
            ? { ...product, isFeatured: response.data.isFeatured }
            : product
        ),
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      toast.error(error.response.data.error || "Failed to update product");
    }
  },

  fetchFeaturedProducts: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/products/featured");
      set({
        products: response.data,
        filteredProducts: response.data,
        loading: false,
        sortBy: "default",
      });
    } catch (error) {
      set({ error: "Failed to fetch products", loading: false });
      console.log("Error fetching featured products:", error);
    }
  },

  fetchProductById: async (id) => {
    const { products } = get();

    const cached = products.find(p => p._id === id || p.id === id);
    if (cached) return cached;

    set({ loading: true });
    try {
      const res = await axios.get(`/products/${id}`);
      const fetched = res.data;

      set(prev => ({
        products: [...prev.products.filter(p => (p._id || p.id) !== (fetched._id || fetched.id)), fetched],
        loading: false,
      }));

      return fetched;
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.error || "Failed to fetch product");
      throw error;
    }
  },
}));
