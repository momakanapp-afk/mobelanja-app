import { useApi } from "@/lib/api";
import { Product } from "@/types";
import { useQuery } from "@tanstack/react-query";

export const useProduct = (productId: string) => {
  const api = useApi();

  const result = useQuery({
    queryKey: ["product", productId], // Id request spesifik berdasar id produk
    queryFn: async () => {
      const { data } = await api.post<{produk:Product}>(`/product.php`,{
        id:productId
      });
      return data;
    },
    // Supaya tidak langsung memanggil data saat parameter id belum ada
    enabled: !!productId,
  });

  return {
    product: result.data?.produk,
    isLoading: result.isLoading,
    isError: result.isError
  };
};
