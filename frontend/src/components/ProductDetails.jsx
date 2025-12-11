import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useProductStore } from "../stores/useProductStore";
import { useUserStore } from "../stores/useUserStore";
import { useCartStore } from "../stores/useCartStore";
import { ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import PeopleAlsoBought from "./PeopleAlsoBought";

const ProductDetails = () => {
  const { productId } = useParams();
  const location = useLocation();
  const productFromState = location.state?.product;
  const { addToCart } = useCartStore();
  const { user } = useUserStore();

  const { products, fetchProductById, loading } = useProductStore();
  const [product, setProduct] = useState(productFromState || null);
  const [error, setError] = useState("");

  const handleAddToCart = (e) => {
    e.stopPropagation();
    e.preventDefault();

    if (!user) {
      toast.error("Please login to add products to cart", { id: "login" });
      return;
    } else {
      addToCart(product);
    }
  };

  useEffect(() => {
    const pick = async () => {
      try {
        if (productFromState) return;
        const cached =
          products.find((p) => (p._id || p.id) === productId) || null;
        if (cached) return setProduct(cached);

        const fetched = await fetchProductById(productId);
        setProduct(fetched);
      } catch (e) {
        setError(e?.message || "Error loading product");
      }
    };
    pick();
  }, [productFromState, products, productId, fetchProductById]);

  if (loading && !product) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-400">{error}</div>;
  if (!product) return <div className="p-6">Product not found</div>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-auto rounded-xl object-cover"
          />
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
          <p className="text-orange-400 text-2xl font-semibold mb-4">
            ${product.price}
          </p>
          <p className="text-gray-200 leading-7">
            {product.description || "No description provided."}
          </p>
          <button
            className="flex items-center justify-center rounded-lg bg-orange-600 mt-20  px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-300"
            onClick={handleAddToCart}
          >
            <ShoppingCart size={22} className="mr-2" />
            Add to cart
          </button>
        </div>
      </div>
      <PeopleAlsoBought />
    </div>
  );
};

export default ProductDetails;
