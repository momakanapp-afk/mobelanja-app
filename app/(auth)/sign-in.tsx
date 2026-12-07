import { useLocalConf } from '@/hooks/useLocalConf';
import useSocialAuth from '@/hooks/useSocialAuth';
import { useWarmUpBrowser } from '@/hooks/useWarmUpBrowser';
import { useClerk, useSignIn } from '@clerk/expo';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Image,
  KeyboardAvoidingView, Platform,
  Text, TouchableOpacity, View
} from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import "../global.css";

export interface fkonf {
  eml:string;
  pww: string;
}

const AuthScreen = () => {
  
  useWarmUpBrowser();
  const { loadingStrategy, handleSocialAuth } = useSocialAuth();
  const router = useRouter();

  const { signIn } = useSignIn();
  const { setActive } = useClerk();

  const {getVari}  = useLocalConf();
  
  const [vemail,setVemail] = useState("");
  const [vpww,setVpww] = useState("");
  const [ procLogin, setprocLogin ] = useState(false);

  const handleLoginAct = async () => 
  {
    const emailAddress = vemail.trim();
    const password = vpww.trim();
    if (emailAddress==='') {
      Alert.alert("Error", "Email tidak boleh kosong");
      return;
    }
    if (password==='') {
      Alert.alert("Error", "Password belum diisi");
      return;
    }
    setprocLogin(true);

    await signIn.create({
      identifier: emailAddress, password,
    });

    if (signIn.status === 'complete') {
      if (setActive) {
        await setActive({ session: signIn.createdSessionId });
      } 
      setprocLogin(false);
      router.push('/(tabs)/profile');
    }
  };

  const loadKonfLogin = (async ()=>{
    const eml = await getVari("v_msk_eml");
    const paww = await getVari("v_msk_pww");

    if (eml!==null) {
      setVemail(eml);
    }
    if (paww!==null) {
      setVpww(paww);
    }
  });
  
  useEffect(()=>{
    loadKonfLogin();
    
  },[]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{flex:1}}
    >
    <View className='flex-1 justify-center items-center bg-white'>
      <Image 
      source={require("../../assets/images/auth_logo_new.png")} 
      className='size-48' 
      resizeMode="contain"
      />

      <View className='gap-2 mt-12'>
        {/* GOOGLE SIGN IN */}
        <TouchableOpacity
          className="flex-row items-center justify-center bg-white border border-gray-300 rounded-full px-6 py-2"
          onPress={() => handleSocialAuth("oauth_google")}
          disabled={loadingStrategy !== null}
          style={{
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            elevation: 2, // this is for android
          }}
        >
          {loadingStrategy === "oauth_google" ? (
            <ActivityIndicator size={"small"} color={"#4285f4"} />
          ) : (
            <View className="flex-row items-center justify-center">
              <Image
                source={require("../../assets/images/google.png")}
                className="size-10 mr-3"
                resizeMode="contain"
              />
              <Text className="text-black font-medium text-base">Masuk dengan Google</Text>
            </View>
          )}
        </TouchableOpacity>

      </View>

    <View className='gap-2 mt-10'>
      {/* ISI EMAIL */}
      <View className="mb-3 w-80">
        <Text className="text-black font-semibold mb-2">Email</Text>
        <TextInput
          className="bg-white text-black px-4 py-4 rounded-2xl text-lg border border-black"
          placeholder="alamat@email.com"
          placeholderTextColor="#666"
          autoCapitalize="none"
          value= {vemail}
          onChangeText={(email) => setVemail(email)}
        />
      </View>

      {/* ISI PASSWORD */}
      <View className="mb-3 w-80">
        <Text className="text-black font-semibold mb-2">Password</Text>
        <TextInput
          className="bg-white text-black px-4 py-4 rounded-2xl text-lg border border-black"
          placeholder="Masukkan password"
          secureTextEntry={true}
          autoCapitalize="none"
          autoCorrect={false}
          value= {vpww}
          onChangeText={(pww) => setVpww(pww)}
        />
      </View>

        <TouchableOpacity
          className="bg-primary-light rounded-xl overflow-hidden py-3 px-10 mb-5"
          activeOpacity={0.5}
          disabled = {procLogin}
          onPress={handleLoginAct}
        >
          { !procLogin ? (
            <Text className="text-black text-xl font-bold text-center">Masuk</Text>
          ) : (
            <View className='flex-row gap-4 justify-center'>
              <ActivityIndicator size={"small"} color="#fff" />
              <Text className="text-black text-xl text-center">Memproses...</Text>
            </View>
          ) } 
        </TouchableOpacity>

      <View className='flex-row justify-between items-center'>
        <Text className='text-lg'>Belum punya akun ?</Text>
        <TouchableOpacity
          className="bg-white border border-sky-700 rounded-lg overflow-hidden py-3 px-2"
          activeOpacity={0.5}
          onPress={()=>{router.push("/sign-up")}}
        >
          <Text className="text-sky-700 text-lg font-bold text-center">Mendaftar</Text>
        </TouchableOpacity>

      </View>
    </View>
      <Text className="text-center text-gray-500 text-xs leading-4 mt-6 px-8">
        Dengan Mendaftar berarti anda setuju dengan  <Text className="text-blue-500">Ketentuan</Text>
        {" dan "}
        <Text className="text-blue-500">Kebijakan Privasi Kami</Text>
        {", termasuk "}
        <Text className="text-blue-500">Penggunaan Cookie</Text>
      </Text>
    </View>

    </KeyboardAvoidingView>

  )
}

export default AuthScreen