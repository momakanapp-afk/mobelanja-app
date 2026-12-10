import { useLocalConf } from '@/hooks/useLocalConf';
import useSocialAuth from '@/hooks/useSocialAuth';
import { useWarmUpBrowser } from '@/hooks/useWarmUpBrowser';
import { useClerk, useSignIn } from '@clerk/expo';
import type { SignInSecondFactor } from '@clerk/expo/types';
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

type EmailCodeSecondFactor = Extract<SignInSecondFactor, { strategy: 'email_code' }>;

const AuthScreen = () => {
  
  useWarmUpBrowser();
  const { loadingStrategy, handleSocialAuth } = useSocialAuth();
  const router = useRouter();

  const { signIn } = useSignIn();
  const { setActive } = useClerk();

  const {getVari,setVari}  = useLocalConf();
  
  const [vemail,setVemail] = useState("");
  const [vpww,setVpww] = useState("");
  const [ procLogin, setprocLogin ] = useState(false);

  const [ Veriotp, setVeriotp ] = useState(false);
  const [ Prosesverifikasi, setProsesverifikasi ] = useState(false);
  const [ Emailotp, setEmailotp ] = useState<string | undefined>("");
  const [ Kodeotp, setKodeotp ] = useState("");

  const verifikasiOtp = async () => 
  {
    let myotp = Kodeotp.trim();
    if (myotp==="") {
      Alert.alert("Ooops","Kode OTP harus diisi");
      return;
    }
    setProsesverifikasi(true);
    try {
      let updatedSignIn = await signIn.mfa.verifyEmailCode({
        code: myotp,
      });
      if (updatedSignIn.error === null) {
        if (typeof signIn.finalize === 'function') {
          await signIn.finalize();
        } 
        else if (setActive && signIn.createdSessionId) {
          await setActive({ session: signIn.createdSessionId });
        }
        setProsesverifikasi(false);
        await setVari("v_msk_eml",vemail);
        await setVari("v_msk_pww",vpww);
        router.replace('/(tabs)/profile');
      }
      else {
        console.log("status",updatedSignIn);
        Alert.alert("Error","Verifikasi gagal, coba teliti kembali kode yang dimasukkan");
        setProsesverifikasi(false);
      }
      
    }
    catch (err:any) {
      Alert.alert("Error","Verifikasi gagal, coba teliti kembali kode yang dimasukkan");
      setProsesverifikasi(false);
    }
  }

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
      // Simpan untuk next login
      await setVari("v_msk_eml",vemail);
      await setVari("v_msk_pww",vpww);
      
      router.replace('/(tabs)/profile');
    }

    else if (signIn.status === 'needs_client_trust') {
      const emailSecondFactor = signIn?.supportedSecondFactors?.find(
        (factor): factor is EmailCodeSecondFactor => factor.strategy === 'email_code'
      );
      setEmailotp(emailSecondFactor?.safeIdentifier);

      // Kirim otp ke email
      try {
        await signIn.mfa.sendEmailCode();
        setVeriotp(true);
      }
      catch {
        Alert.alert("Error OTP","Gagal mencoba mengirim otp ke email user");
      }
    }

    else {
      console.log("Gagal: ",signIn.status);
    }
    setprocLogin(false);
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

    { !Veriotp ? (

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
    ) : (
      <View></View>
    )}

    { !Veriotp ? (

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
    ) : (

      <View className='px-10 w-400px'>
        <View className="mb-8">
          <View className='mb-2 '>
            <Text className="text-black font-normal text-center text-lg mr-2">
              Login dari perangkat baru memerlukan verifikasi email. Masukkan kode 
              yang telah dikirimkan ke email {Emailotp}</Text>
          </View>
          <TextInput
            className="bg-white text-black px-4 py-4 rounded-2xl text-xl border border-black"
            placeholder="Masukkan Kode"
            placeholderTextColor="#666"
            keyboardType='numeric'
            value= {Kodeotp}
            onChangeText={(kode) => setKodeotp(kode)}
            editable={!Prosesverifikasi}
          />
      </View>
      <TouchableOpacity
        className="bg-sky-700 rounded-xl overflow-hidden py-4 px-10 mb-5"
        activeOpacity={0.5}
        disabled = {Prosesverifikasi}
        onPress={verifikasiOtp}
      >
        { !Prosesverifikasi ? (
          <Text className="text-white text-xl font-bold text-center">Verifikasi</Text>
        ) : (
          <View className='flex-row gap-4 justify-center'>
            <ActivityIndicator size={"small"} color="#fff" />
            <Text className="text-white text-xl text-center">Memproses...</Text>
          </View>
        ) }
        
      </TouchableOpacity>
    </View>

    ) }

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