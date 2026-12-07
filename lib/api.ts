import { useAuth } from "@clerk/expo";
import axios from "axios";
import { useEffect } from "react";

/**
 * Simulator hanya membaca IP PC dan tanpa https
 * JANGAN SAMAKAN PORT ! dengan PORT dari emulator expo (exp://...:8081) 
 * Karena akan membuat Expo Go tidak bisa dibuka (bentrok PORT)
 * API_URL dimasukkan dalam .env dibawah hanya preview saja
 */


// const API_URL = "http://192.168.8.111:8114";
// const API_URL = "http://10.52.125.78:8114";
// const API_URL = "https://mobelanja.metaklik.web.id";

const API_URL = process.env.EXPO_PUBLIC_API_URL;


const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// useApi ini yang dipanggil untuk memunculkan kembalian Api
export const useApi = () => {
  const { getToken } = useAuth();

  useEffect(() => {
    // on every single req, we would like have an auth token so that our backend knows that we're authenticated
    const interceptor = api.interceptors.request.use(async (config) => {
      const token = await getToken({ template: 'Template-1' });
      if (token) {
        // we're including the auth token under the auth headers
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // cleanup: remove interceptor when component unmounts
    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, [getToken]); 
  // Selama token belum berubah, interceptor tidak akan dipanggil lagi

  return api;
};