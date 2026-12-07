import { useLocalConf } from '@/hooks/useLocalConf';
import { useAuth, useSignUp } from '@clerk/expo';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image, KeyboardAvoidingView, Platform, Text,
  TextInput, TouchableOpacity, View
} from 'react-native';

const daftarScreen = () => {

  const { signUp } = useSignUp();
  const [vnama,setVnama] = useState("");
  const [vemail,setVemail] = useState("");
  const [vpww,setVpww] = useState("");
  const [vpww2,setVpww2] = useState("");
  const [Kodeotp,setKodeotp] = useState("");
  const [LayarVeri,setLayarVeri] = useState(false);
  const [procVeri,setprocVeri] = useState(false);
  const [procSignup,setprocSignup] = useState(false);

  const {getVari,setVari}  = useLocalConf();
  const { getToken } = useAuth();
  
  const handleSignUp = async () => 
  {
    if (!signUp) return;

    const firstName = vnama.trim();
    const emailAddress = vemail.trim();
    const password = vpww.trim();

    setprocSignup(true);

    const { error } = await signUp.password({
      firstName, emailAddress, password,
    });

    if (error) {
      console.error("Gagal mendaftar:", error);
      return;
    }

    const { error: sendCodeError } = await signUp.verifications.sendEmailCode();

    setprocSignup(false);
    
    if (sendCodeError) {
      console.error("Gagal mengirim kode OTP:", sendCodeError);
      return;
    }

    setLayarVeri(true);
  };

  const handleVerifyOtp = async () => {
    if (!signUp) return;

    const trimmedCode = Kodeotp.trim();
    if (!trimmedCode) return;

    setprocVeri(true);

    const { error } = await signUp.verifications.verifyEmailCode({
      code: trimmedCode,
    });

    if (error) {
      console.error("Kode OTP tidak valid:", error);
      return;
    }

    if (signUp.status === "complete") {
      await signUp.finalize();

      setprocVeri(false);

      router.replace('/(tabs)/profile');
    }
  };


  const handleNext = async () => {
    if (vnama==="" || vemail==="" || vpww==="") {
      Alert.alert("Uups", "Nama, Email dan password harus diisi");
      return;
    }
    if (vpww !== vpww2) {
      Alert.alert("Uups", "Ulangi paswword dengan sama persis");
      return;
    }

    // await recreateTable();
    await setVari("v_msk_eml",vemail);
    await setVari("v_msk_pww",vpww);

    handleSignUp();
    
  }
  
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{flex:1}}
    >
      <View className='flex-1 justify-center items-center bg-white'>

        <Image 
        source={require("../../assets/images/auth_logo_new.png")} 
        className='size-36' 
        resizeMode="contain"
        /> 
        <Text className="text-center font-bold text-2xl mb-8 text-sky-700">Mendaftar</Text>
        
        { !LayarVeri ? (

        <View>
          {/* NAMA */}
          <View className="mb-8 w-80">
            <Text className="text-black font-semibold mb-2">Nama Pengguna</Text>
            <TextInput
              className="bg-white text-black px-4 py-4 rounded-2xl text-lg border border-black"
              placeholder="Nama Lengkap"
              placeholderTextColor="#666"
              autoCapitalize="none"
              value= {vnama}
              onChangeText={(nama) => setVnama(nama)}
            />
          </View>
          {/* EMAIL */}
          <View className="mb-8 w-80">
            <Text className="text-black font-semibold mb-2">Alamat Email</Text>
            <TextInput
              className="bg-white text-black px-4 py-4 rounded-2xl text-lg border border-black"
              placeholder="alamat@email.com"
              placeholderTextColor="#666"
              autoCapitalize="none"
              value= {vemail}
              onChangeText={(email) => setVemail(email)}
            />
          </View>
          {/* PASSWORD */}
          <View className="mb-8 w-80">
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
          {/* KONFIRM PASSWORD */}
          <View className="mb-8 w-80">
            <Text className="text-black font-semibold mb-2">Ulangi Password</Text>
            <TextInput
              className="bg-white text-black px-4 py-4 rounded-2xl text-lg border border-black"
              placeholder="Ulangi password"
              secureTextEntry={true}
              autoCapitalize="none"
              autoCorrect={false}
              value= {vpww2}
              onChangeText={(pww) => setVpww2(pww)}
            />
          </View>

          <TouchableOpacity
            className="bg-sky-700 rounded-xl overflow-hidden py-4 px-10 mb-5 w-80"
            activeOpacity={0.5}
            disabled = {procSignup}
            onPress={handleNext}
          >
            { !procSignup ? (
              <Text className="text-white text-xl font-bold text-center">Selanjutnya</Text>
            ) : (
              <View className='flex-row gap-4 justify-center'>
                <ActivityIndicator size={"small"} color="#fff" />
                <Text className="text-white text-xl font-bold text-center">Memproses...</Text>
              </View>
            ) }
            
          </TouchableOpacity>

        </View>
      ) : (
        <View>
            <View className="mb-8 w-80">
            <Text className="text-black font-normal text-center text-lg mb-2">
              Masukkan kode terbaru yang dikirimkan ke email {vemail} untuk memverifikasi
            </Text>
            <TextInput
              className="bg-white text-black px-4 py-4 rounded-2xl text-2xl border border-black"
              placeholder="Masukkan Kode"
              placeholderTextColor="#666"
              keyboardType='numeric'
              value= {Kodeotp}
              onChangeText={(kode) => setKodeotp(kode)}
            />
          </View>
          <TouchableOpacity
            className="bg-sky-700 rounded-xl overflow-hidden py-4 px-10 mb-5 w-80"
            activeOpacity={0.5}
            disabled = {procVeri}
            onPress={handleVerifyOtp}
          >
            { !procVeri ? (
              <Text className="text-white text-xl font-bold text-center">Verifikasi</Text>
            ) : (
              <View className='flex-row gap-4 justify-center'>
                <ActivityIndicator size={"small"} color="#fff" />
                <Text className="text-white text-xl text-center">Memproses...</Text>
              </View>
            ) }
            
          </TouchableOpacity>
        </View>
      )}

      </View>
    </KeyboardAvoidingView>
  )
}

export default daftarScreen