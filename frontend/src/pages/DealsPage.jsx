import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProductsByCategory } from '../features/products/productSlice';
import ProductCard from '../components/Product/ProductCard';
import { ChevronRight, Package, Search } from 'lucide-react';

const DealsPage = () => {
  const { category } = useParams();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchProductsByCategory(category));
  }, [category, dispatch]);

  const { items: products, status } = useSelector((state) => state.products);

  const pageTitle = category

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <Package className="w-6 h-6 text-blue-600 animate-pulse" />
            </div>
          </div>
          <p className="text-lg font-medium text-gray-700 animate-pulse">Loading Amazing Deals...</p>
          <p className="text-sm text-gray-500 mt-2">Finding the best products for you</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        {/* Enhanced Breadcrumb */}
        <nav className="flex items-center text-sm mb-8">
          <div className="flex items-center space-x-2 bg-white rounded-full px-4 py-2 shadow-sm border border-gray-200">
            <Link 
              to="/" 
              className="text-gray-500 hover:text-blue-600 transition-colors duration-200 font-medium"
            >
              Home
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-500 font-medium">Deals</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full text-xs">
              {pageTitle}
            </span>
          </div>
        </nav>
        
        {/* Enhanced Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                {pageTitle}
              </h1>
              <p className="text-gray-600 text-lg">
                Discover amazing deals and save big on your favorite products
              </p>
            </div>
            <div className="hidden md:block">
              <div className="bg-white rounded-full p-4 shadow-lg border border-gray-200">
                <Search className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          {/* Results counter */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white rounded-full px-4 py-2 shadow-sm border border-gray-200">
                <span className="text-sm font-medium text-gray-700">
                  {products.length} {products.length === 1 ? 'Product' : 'Products'} Found
                </span>
              </div>
              <div className="hidden sm:block h-6 w-px bg-gray-300"></div>
              <div className="hidden sm:flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-500">Live Deals</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Enhanced Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {products.length > 0 ? (
            products.map((product, index) => (
              <div 
                key={product.id}
                className="transform transition-all duration-300 hover:scale-105"
                style={{
                  animationDelay: `${index * 0.05}s`,
                  animation: 'fadeInUp 0.6s ease-out forwards'
                }}
              >
                <ProductCard product={{...product, id: product.id}} />
              </div>
            ))
          ) : (
            <div className="col-span-full">
              <div className="text-center py-16">
                <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 max-w-md mx-auto">
                  <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    No Products Found
                  </h3>
                  <p className="text-gray-500 mb-6">
                    We couldn't find any products in this category. Try browsing other categories or check back later.
                  </p>
                  <Link
                    to="/"
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors duration-200 font-medium"
                  >
                    Browse All Categories
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Add custom animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default DealsPage;