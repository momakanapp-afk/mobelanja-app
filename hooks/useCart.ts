import { useApi } from "@/lib/api";
import { Cart, CartItem, LsToko } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";

type parAddCart = {
  productId: string;
  tokoId: string;
}
type parSync = {
  payload: CartItem[];
  idToko: string;
}
type parUpd = {
  prodId: string;
  tokoId: string;
  qty: number;
}

const useCart = () => 
{
  const api = useApi();
  const queryClient = useQueryClient();
  const prosesAddCart = useRef("");
  const cartReload = useRef<Cart|null>(null);
  const shopReload = useRef<LsToko[]|[]>([]);

  const { data:cart, isLoading, isError } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const { data } = await api.get<{cart:Cart,shop:LsToko[]}>("/cart.php");
      return data;
    },
    // staleTime: 1000 * 60 * 1, // Data dianggap fresh selama 1 menit
  });

  
  const addToCartMutation = useMutation({
    mutationFn: async ({ productId,tokoId }: parAddCart) => {
      prosesAddCart.current = productId;
      const { data } = await api.post<{ cart: Cart }>("/cart.php", {
        'id': productId,
        'tokoId': tokoId,
        'act': 'addCart'
      });
    },
    onSuccess: () => {
      prosesAddCart.current = '';
      queryClient.invalidateQueries({ queryKey: ["cart"], exact:true });
    }
  });
  
  const deleteCartMutation = useMutation({
    mutationFn: async ({ productId,tokoId }: parAddCart) => {
      const { data } = await api.post<{ cart: Cart,shop:LsToko[] }>("/cart.php", {
        'id':  productId,
        'tokoId':  tokoId,
        'act': 'delCart'
      });
    },
  });
  
  // Hanya update backend, tidak perlu mengembalikan data dari server
  const updateCartMutation = useMutation({
    mutationFn: async ({ prodId,tokoId,qty }: parUpd) => {
      const { data } = await api.post<{ cart: Cart }>("/cart.php", {
        'id':  prodId,
        'tokoId':  tokoId,
        'qty': qty,
        'act': 'updCart'
      });
    }
  });


  const loadCartShop = useMutation({
    mutationFn: async (tokoid:string) => {
      const {data} = await api.post<{cart:Cart}>("/cart.php",{
        tokoId: tokoid,
        act: 'loadShop',
      });
      cartReload.current = data.cart;
    },
  })

  const invalidateCart = () => {
    queryClient.invalidateQueries({ queryKey: ["cart"], exact:true });
  }

  return {
    cart: cart,
    cartLoaded: cartReload.current,
    shopLoaded: shopReload.current,
    isLoading,
    isError,
    addToCart: addToCartMutation.mutate,
    reloadCart: loadCartShop.mutate,
    updateCart: updateCartMutation.mutate,
    delCart: deleteCartMutation.mutate,
    isAddingToCart: prosesAddCart.current,
    isReloadCart: loadCartShop.isPending,
    invalidateCart
  };
};
export default useCart;
