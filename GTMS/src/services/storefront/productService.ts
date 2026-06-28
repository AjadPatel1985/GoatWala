import { categories, combos, concerns, products, productTypes } from "@/constants/storefrontData";
import type { Combo, Product, ProductFilter } from "@/types/storefront";

const delay = async () => new Promise((resolve) => setTimeout(resolve, 120));

export const getProducts = async (filter: ProductFilter = {}): Promise<Product[]> => {
  await delay();

  return products.filter((product) => {
    const byCategory = filter.category ? product.category === filter.category : true;
    const byConcern = filter.concern ? product.concern === filter.concern : true;
    const byType = filter.type ? product.type === filter.type : true;
    const byMinPrice = typeof filter.minPrice === "number" ? product.price >= filter.minPrice : true;
    const byMaxPrice = typeof filter.maxPrice === "number" ? product.price <= filter.maxPrice : true;
    const searchText = filter.search?.trim().toLowerCase();
    const bySearch = searchText ? product.name.toLowerCase().includes(searchText) : true;

    return byCategory && byConcern && byType && byMinPrice && byMaxPrice && bySearch;
  });
};

export const getProductById = async (id: number): Promise<Product | null> => {
  await delay();
  return products.find((product) => product.id === id) ?? null;
};

export const getCategories = async (): Promise<string[]> => {
  await delay();
  return categories;
};

export const getConcerns = async (): Promise<string[]> => {
  await delay();
  return concerns;
};

export const getProductTypes = async (): Promise<string[]> => {
  await delay();
  return productTypes;
};

export const getCombos = async (): Promise<Combo[]> => {
  await delay();
  return combos;
};
