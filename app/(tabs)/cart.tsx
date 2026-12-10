import SafeScreen from "@/components/SafeScreen";
import TextInputCart from "@/components/TextInputCart";
import useCart from "@/hooks/useCart";
import { useApi } from "@/lib/api";
import { formatRupiah } from "@/lib/utils";
import { CartItem, LsToko } from "@/types";
import { useAuth } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { ToastContainer } from "rn-toastify";

type parUpd = {
  prodId: string;
  tokoId: string;
  qty: number;
}

// +++++++++ MAIN SCREEN EXPORT
const CartScreen = () => {
  
  const { isLoaded, isSignedIn } = useAuth();

  const {cart,isLoading,isError,cartLoaded,isReloadCart,shopLoaded,invalidateCart,
    updateCart,reloadCart,delCart, } = useCart();

  const [CartItems,setCartItems] = useState<CartItem[] | []>([]);
  const [selectedShop,setselectedShop] = useState("");
  const [listShop,setlistShop] = useState<LsToko | []>([]);
  const itemDiupdate = useRef<parUpd>(null)

  const api = useApi();

  // render ulang 
  useEffect(()=>{
    if (isReloadCart) return;
    if (cartLoaded===null) return;
    setCartItems(cartLoaded.items);
    console.log("useEffect RELOAD render !");
  },[cartLoaded])

  // Init render
  useEffect(()=>{
    if (Array.isArray(cart?.cart?.items)) {
      setCartItems(cart.cart.items); 
      if (cart?.cart) setselectedShop(cart.cart.tokoId);
      console.log("useEffect INIT render !");
    }
  },[cart]);

  // Operasi SUM perkalian antar properti (price * qty)
  // acc: accumulator
  const total = (CartItems ?? []).reduce(
    (acc, item) => acc + item.product.price * item.quantity, 0
  );

  // Gunakan pergerakan total untuk sync server (ERROR SYNC DELETE)
  // useEffect(()=>{
  //   if (CartItems) syncCart({payload:CartItems,idToko:selectedShop})
  // },[total]);

  const jmlTotal = CartItems?.length ?? 0

  // Dynamic event kiriman kontrol TextInputCart
  const handleDynEvent = (ev:string, pid:string, qty:number)=> {
    if (ev==='removeFromCart') {
      locRemoveFromCart(pid);
      delCart({productId:pid,tokoId:selectedShop});
    }
    if (ev==='updateQuantity') {
      locUpdateQuantity({productId:pid,quantity:qty});
      // Rapid upd counter
      if (selectedShop!=="") {
        itemDiupdate.current = {prodId:pid,tokoId:selectedShop,qty:qty};
      }
    }
  }

  // Gunakan pergerakan total mencegah too rapid sync
  useEffect(()=>{
    if (itemDiupdate.current) {
      updateCart(itemDiupdate.current);
      console.log("Upd qty sync to backend !");
    } 
  },[total]);

  // Radar keranjang kosong (reload/invalidate)
  useEffect(()=>{
    if (CartItems.length===0) {
      invalidateCart();
    }
      
  },[CartItems]);


  // Update qty local state (contoh parameter json)
  const locUpdateQuantity = ({productId,quantity}:{productId:string;quantity:number})=> 
  {
    let updatedItem : CartItem | undefined;
     
    // Operasi edit pada local collection
    setCartItems((prev) =>
      // Coalesce operator (??) jika prev undefinded
      (prev ?? []).map((item) => {
        if (item.product._id === productId) {
          // Salin item lama, ubah dengan new value
          updatedItem = {...item, quantity: quantity};
          return updatedItem;
        }
        return item; // Item lain tetap seperti semula
      })
    );
  }

  // remove cart local state (parameter langsung)
  const locRemoveFromCart = (prodId:string) => {
    setCartItems((prev) => (prev??[])
    .filter((item) => item.product._id !== prodId));
  }


  const renderToko = useCallback ( ({item}:{item:LsToko}) => 
    {
      const isSelected = selectedShop===item._id
      const handleSelectToko = async (idtoko:string) => {
        setselectedShop(idtoko);
        await reloadCart(idtoko);
      }
      return ( 
      <TouchableOpacity
        key={item._id}
        disabled = {isSelected}
        onPress={() => handleSelectToko(item._id)}
      >
        <View className={`mr-2 p-2 items-left rounded-xl border-2 
        max-w-[150px]  h-[50px] flex-row items-center 
          ${isSelected ? "border-primary bg-primary/25" : 
            "border-surface bg-surface"}`}
        >
          <Image source={{uri:item.image}} 
          className="bg-background-lighter" 
          style = {{ width: 40, height: 40, borderRadius: 20 }}
          contentFit="cover" />
          <Text className={`text-sm leading-tight ml-2 
          ${isSelected ? 'text-[#faa96f]' : 'text-text-primary' } `}
          numberOfLines={2}
          >{item.name}</Text> 
        </View>
      </TouchableOpacity> 
    )},[selectedShop] );

 
  /**
   * INGAT !!!!
   * Letakkan UI yang bersifat blok/mengganti UI utama karena state tertentu 
   * di POSISI PALING BAWAH persis diatas return utama untuk menghindari 
   * prev - next render error
   */
  if (!isLoaded)  return <LoadingUI />;
  if ( isLoaded && !isSignedIn) {
    return <Mustlogin />;
  }
  if (isLoading) return <LoadingUI />;
  if (isError) {
    return <ErrorUI />;
  }
  if (CartItems===undefined) {
    console.log("CartItems undefined");
    return <EmptyUI />;
  }
  if (CartItems.length === 0) return <EmptyUI />;
  

  return (
    <SafeScreen>

      <View className="px-6 py-4 border-b border-surface flex-row items-center">
        <Text className="text-primary text-xl font-bold">Keranjang Belanja</Text>
      </View>

      {/* DAFTAR TOKO */}
      <View className="px-6 my-5"> 
        <FlatList
          data={cart?.shop}
          renderItem={renderToko}
          keyExtractor={(item) => item._id}
          horizontal={true} 
          showsHorizontalScrollIndicator={false}
          contentContainerClassName='mb-2'
        />
      </View>

      { !isReloadCart ? (
      
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 240 }}
      >
        <View className="px-6 gap-2">

          { CartItems.map((item) => {
          
            return (
              <View key={item._id} className="bg-surface rounded-3xl overflow-hidden ">

                {/* BLOK IMAGE */}
                <View className="p-4 flex-row">
                  {/* product image */}
                  <View className="relative">
                    <Image
                      source={item.product.image}
                      className="bg-background-lighter"
                      contentFit="cover"
                      style={{ width: 112, height: 112, borderRadius: 16 }}
                    />
                    <View className="absolute top-2 right-2 bg-accent rounded-full px-2 py-0.5">
                      <Text className="text-background text-xs font-bold">×{item.quantity}</Text>
                    </View>
                  </View>

                  {/* BLOK SAMPING IMAGE */}
                  <View className="flex-1 ml-4">
                    {/* NAMA ITEM */}
                    <View>
                      <Text
                        className="text-text-primary font-bold text-lg leading-tight"
                        numberOfLines={2}
                      >
                        {item.product.name}
                      </Text>
                      {/* HARGA */}
                      <View className="mt-2">
                        <Text className="text-primary font-bold text-lg text-left">
                          {formatRupiah(item.product.price * item.quantity)}
                        </Text>
                      </View>
                    </View>
                    {/* EDITOR QTY BARANG */}
                    <TextInputCart 
                      defVal={String(item.quantity)}
                      prodId={item.product._id}
                      namaBrg={item.product.name}
                      dynEvent={handleDynEvent}
                    />

                    <View>
                      <Text className="text-text-secondary text-sm">
                        {formatRupiah(item.product.price)} /pcs 
                      </Text>
                    </View>


                  </View>
                </View>
              </View>
            )
          })}
        </View>

      </ScrollView>

      ) : (
        <LoadingUI />
      ) }

      <View
        className="absolute bottom-0 left-0 right-0 bg-background/95 border-t
       border-surface pt-4 pb-32 px-6"
      >
        {/* Quick Stats */}
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <Ionicons name="cart" size={20} color="#1DB954" />
            <Text className="text-text-secondary ml-2">
              {jmlTotal} Item
            </Text>
          </View>
          <View className="flex-row items-center">
            <Text className="text-text-primary font-bold text-xl">
              {formatRupiah(total)}
            </Text>
          </View>
        </View> 

        {/* Checkout Button */}
        <TouchableOpacity
          className="bg-primary rounded-2xl overflow-hidden"
          activeOpacity={0.9}
          // onPress={handleCheckout}
        >
          <View className="py-4 flex-row items-center justify-center">
            <Text className="text-background font-bold text-lg mr-3">Checkout</Text>
            <Ionicons name="arrow-forward" size={28} color="#121212" />
          </View>
        </TouchableOpacity>
      </View>

      {/* <AddressSelectionModal
        visible={addressModalVisible}
        onClose={() => setAddressModalVisible(false)}
        onProceed={handleProceedWithPayment}
        isProcessing={false}
      /> */}

      <ToastContainer maxVisible={3} />
    </SafeScreen>
  );
};

function LoadingUI() {
  return (
    <View className="flex-1 bg-background items-center justify-center">
      <ActivityIndicator size="large" color="#00D9FF" />
      <Text className="text-text-secondary mt-4">Memuat keranjang belanja</Text>
    </View>
  );
}

function ErrorUI() {
  return (
    <View className="flex-1 bg-background items-center justify-center px-6">
      <Ionicons name="alert-circle-outline" size={64} color="#FF6B6B" />
      <Text className="text-text-primary font-semibold text-xl mt-4">Gagal memuat data</Text>
      <Text className="text-text-secondary text-center mt-2">
        Cek kembali koneksi anda
      </Text>
    </View>
  );
}

function EmptyUI() {
  return (
    <View className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-6">
        <Ionicons name="cart-outline" size={80} color="#666" />
        <Text className="text-text-primary font-semibold text-xl mt-4">Keranjangmu masih kosong</Text>
        <Text className="text-text-secondary text-center mt-2">
          Tambahkan produk untuk mulai berbelanja
        </Text>
      </View>
    </View>
  );
}

function Mustlogin() {
  const router = useRouter();
  return (
    <View className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-6">
        <Ionicons name="cart-outline" size={80} color="#666" />
        <Text className="text-text-primary font-semibold text-xl mt-4">
        Masuk untuk Melanjutkan</Text>
        <Text className="text-text-secondary text-center mt-2">
          Masuk (login) untuk mulai berbelanja
        </Text>

          <TouchableOpacity
            className="mx-10 px-20 mb-3 mt-16 bg-surface rounded-2xl py-4 flex-row 
            items-center justify-center border-2 border-red-500/20"
            activeOpacity={0.8} onPress={()=>{
              router.push("/sign-in");
            }} 
          >
            <Ionicons name="log-out-outline" size={28} color="#ff7f23" />
            <Text className="text-primary text-xl font-bold ml-3">Masuk</Text>
          </TouchableOpacity>
      </View>
    </View>
  );
}


export default CartScreen;

