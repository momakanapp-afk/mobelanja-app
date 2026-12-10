import { useApi } from "@/lib/api";
import { CartItem } from "@/types";
import { useQuery } from "@tanstack/react-query";


export const useCheckout = (tokoId: string) => {
  const api = useApi();

  const qcheckout = useQuery({
    queryKey: ["cart",tokoId], 
    queryFn: async () => {
      const { data } = await api.post<{cartlist:CartItem[]}>(`/checkout.php`,{
        id:tokoId
      });
      // pertahankan multi result jika nanti ingin menambahkan result lain 
      // seperti daftar pengiriman dan pembayaran
      return data; 
    },
    // Supaya tidak langsung memanggil data saat parameter id belum ada
    enabled: !!tokoId,
  });

  return {
    cartlist: qcheckout.data?.cartlist,
    isLoading: qcheckout.isLoading,
    isSuccess: qcheckout.isSuccess,
  };
};
