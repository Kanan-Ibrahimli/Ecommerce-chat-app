import { useEffect } from "react";
import CategoryItem from "../components/CategoryItem";
import { useProductStore } from "../stores/useProductStore";
import FeaturedProducts from "../components/FeaturedProducts";

const categories = [
	{ href: "/jewellery", name: "Jewellery", imageUrl: "/jewellery.jpg" },
	{ href: "/glasses", name: "Glasses", imageUrl: "/glasses.png" },
	{ href: "/watches", name: "Watches", imageUrl: "/watches.jpg" },
	{ href: "/souvenirs", name: "Souvenirs", imageUrl: "/souvenir.jpg" },
	{ href: "/books", name: "Books", imageUrl: "/book.jpeg" },
	{ href: "/clothes", name: "Clothes", imageUrl: "/clothes.jpeg" },
	{ href: "/shoes", name: "Shoes", imageUrl: "/shoes.jpg" },
];

const HomePage = () => {
  const { fetchFeaturedProducts, products, isLoading } = useProductStore();

  useEffect(() => {
    fetchFeaturedProducts();
  }, [fetchFeaturedProducts]);

  return (
    <div className="relative min-h-screen text-white overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-center text-5xl sm:text-6xl font-bold text-orange-400 mb-4">
          Welcome to Our Store
        </h1>
        <p className="text-center text-xl text-gray-200 mb-12">
          Find the perfect gifts for your loved ones or treat yourself to something special!
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <CategoryItem category={category} key={category.name} />
          ))}
        </div>

        {!isLoading && products.length > 0 && (
          <FeaturedProducts featuredProducts={products} />
        )}
      </div>
    </div>
  );
};

export default HomePage;
