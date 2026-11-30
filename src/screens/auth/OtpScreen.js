// src/screens/auth/OtpScreen.js
// OTP verification styled with the frosted glass card aesthetic matching LoginScreen

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  ToastAndroid,
  Alert,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';
import { ArrowLeft, ShieldCheck, ArrowRight, Info } from 'lucide-react-native';

import LanguageToggle from '../../components/LanguageToggle';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';
import { USERS, ORG } from '../../data/sampleData';

const C = {
  blue: '#1F4E79',
  blueDark: '#0D3866',
  amber: '#F2A900',
  navy: '#0E294B',
  slateText: '#1E293B',
  placeholder: '#94A3B8',
  white: '#FFFFFF',
};

const LENGTH = 6;
const RESEND_SECONDS = 30;

function BuildingLogo({ size = 46, color = '#1F4E79' }) {
  return (
    <Svg width={size} height={(size * 48) / 52} viewBox="0 0 52 48" fill="none">
      <Rect
        x="17"
        y="6"
        width="18"
        height="36"
        rx="5"
        stroke={color}
        strokeWidth="3.5"
      />
      <Rect
        x="23"
        y="24"
        width="6"
        height="18"
        rx="3"
        stroke={color}
        strokeWidth="3"
      />
      <Path
        d="M17 17H10C7.79086 17 6 18.7909 6 21V42H17"
        stroke={color}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <Path
        d="M35 17H42C44.2091 17 46 18.7909 46 21V42H35"
        stroke={color}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function OtpScreen({ navigation, route }) {
  const t = useT();
  const { width, height } = useWindowDimensions();
  const signIn = useSession((s) => s.signIn);
  const role = route.params?.role;

  // Demo user for selected role
  const user = USERS.find((u) => u.role === role && u.active) ?? USERS[0];
  const maskedMobile = `+91 ${user.mobile}`;

  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const inputRef = useRef(null);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const resend = () => {
    setSeconds(RESEND_SECONDS);
    setCode('');
    if (Platform.OS === 'android') ToastAndroid.show(t('codeResent'), ToastAndroid.SHORT);
    else Alert.alert(t('codeResent'));
  };

  const verify = () => {
    signIn(user);
    navigation.reset({ index: 0, routes: [{ name: 'Main', params: { role: user.role } }] });
  };

  const compact = height < 750;

  return (
    <View style={{ flex: 1, backgroundColor: '#0C2337' }}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={require('../../assets/images/construction-bg.jpg')}
        resizeMode="cover"
        style={{ flex: 1, width: '100%', height: '100%' }}
      >
        {/* Soft daylight lighting overlay */}
        <LinearGradient
          colors={[
            'rgba(255, 255, 255, 0.15)',
            'rgba(240, 244, 248, 0.25)',
            'rgba(226, 232, 240, 0.35)',
          ]}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
          }}
        />

        <SafeAreaView style={{ flex: 1 }}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                flexGrow: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 18,
                paddingVertical: compact ? 12 : 24,
              }}
            >
              {/* Frosted Glass Card */}
              <View
                style={{
                  width: '100%',
                  maxWidth: 420,
                  backgroundColor: 'rgba(255, 255, 255, 0.74)',
                  borderWidth: 1.5,
                  borderColor: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: 36,
                  paddingHorizontal: 22,
                  paddingTop: 18,
                  paddingBottom: 26,
                  shadowColor: '#0E294B',
                  shadowOffset: { width: 0, height: 10 },
                  shadowOpacity: 0.18,
                  shadowRadius: 24,
                  elevation: 10,
                }}
              >
                {/* Header Actions: Back button + Language Toggle */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                  }}
                >
                  <Pressable
                    onPress={() => navigation.goBack()}
                    hitSlop={10}
                    style={{
                      height: 38,
                      width: 38,
                      borderRadius: 19,
                      borderWidth: 1.5,
                      borderColor: 'rgba(255, 255, 255, 0.95)',
                      backgroundColor: 'rgba(255, 255, 255, 0.55)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowLeft size={19} color={C.navy} />
                  </Pressable>

                  <LanguageToggle />
                </View>

                {/* Top Branding */}
                <View style={{ alignItems: 'center' }}>
                  <BuildingLogo size={46} color={C.blue} />

                  <Text
                    style={{
                      fontSize: 30,
                      fontWeight: '400',
                      letterSpacing: -0.5,
                      color: C.navy,
                      marginTop: 6,
                    }}
                  >
                    Name
                  </Text>

                  {/* Amber Accent Line */}
                  <View
                    style={{
                      height: 3,
                      width: 42,
                      backgroundColor: C.amber,
                      borderRadius: 3,
                      marginTop: 8,
                      marginBottom: 10,
                    }}
                  />

                  <Text
                    style={{
                      fontSize: 10.5,
                      color: C.navy,
                      letterSpacing: 1.8,
                      fontWeight: '600',
                      textAlign: 'center',
                    }}
                  >
                    BUILDING PLAN MANAGEMENT
                  </Text>
                </View>

                {/* Heading / Info */}
                <View style={{ marginTop: 26, alignItems: 'center' }}>
                  <Text
                    style={{
                      fontSize: 24,
                      fontWeight: '600',
                      letterSpacing: -0.5,
                      color: C.navy,
                      textAlign: 'center',
                    }}
                  >
                    {t('verifyOtp')}
                  </Text>

                  <Text
                    style={{
                      fontSize: 14,
                      color: '#64748B',
                      marginTop: 6,
                      textAlign: 'center',
                      lineHeight: 20,
                    }}
                  >
                    {t('otpSentTo', maskedMobile)}
                  </Text>

                  {/* Role User Chip */}
                  <View
                    style={{
                      marginTop: 10,
                      paddingHorizontal: 12,
                      paddingVertical: 5,
                      borderRadius: 20,
                      backgroundColor: 'rgba(31, 78, 121, 0.1)',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: C.blue,
                      }}
                    >
                      {user.name} · {t(`role_${user.role}`)}
                    </Text>
                  </View>
                </View>

                {/* 6 Digit Input Boxes */}
                <Pressable
                  onPress={() => inputRef.current?.focus()}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 26,
                    marginBottom: 16,
                  }}
                >
                  {Array.from({ length: LENGTH }).map((_, i) => {
                    const digit = code[i] ?? '';
                    const isCurrent = i === code.length && code.length < LENGTH;

                    return (
                      <View
                        key={i}
                        style={{
                          height: 52,
                          width: '14.5%',
                          borderRadius: 16,
                          borderWidth: 1.5,
                          borderColor: isCurrent
                            ? C.blue
                            : 'rgba(255, 255, 255, 0.98)',
                          backgroundColor: digit
                            ? 'rgba(255, 255, 255, 0.75)'
                            : 'rgba(255, 255, 255, 0.40)',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 22,
                            fontWeight: '600',
                            color: C.navy,
                          }}
                        >
                          {digit}
                        </Text>
                      </View>
                    );
                  })}
                </Pressable>

                {/* Hidden Real TextInput */}
                <TextInput
                  ref={inputRef}
                  value={code}
                  onChangeText={(v) => setCode(v.replace(/[^0-9]/g, '').slice(0, LENGTH))}
                  keyboardType="number-pad"
                  maxLength={LENGTH}
                  autoFocus
                  textContentType="oneTimeCode"
                  style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }}
                />

                {/* Resend Timer & Change Number */}
                <View style={{ alignItems: 'center', marginTop: 6, marginBottom: 22 }}>
                  {seconds > 0 ? (
                    <Text style={{ fontSize: 13, color: '#64748B' }}>
                      {t('resendIn', seconds)}
                    </Text>
                  ) : (
                    <Pressable onPress={resend} hitSlop={10}>
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: '600',
                          color: C.blue,
                        }}
                      >
                        {t('resend')}
                      </Text>
                    </Pressable>
                  )}

                  <Pressable
                    onPress={() => navigation.goBack()}
                    hitSlop={10}
                    style={{ marginTop: 8 }}
                  >
                    <Text
                      style={{
                        fontSize: 12.5,
                        color: '#B45309',
                        fontWeight: '500',
                      }}
                    >
                      {t('changeNumber')}
                    </Text>
                  </Pressable>
                </View>

                {/* Gradient Pill Verify Button */}
                <Pressable
                  onPress={verify}
                  style={({ pressed }) => ({
                    borderRadius: 20,
                    overflow: 'hidden',
                    elevation: 5,
                    shadowColor: C.blue,
                    shadowOpacity: 0.3,
                    shadowRadius: 10,
                    shadowOffset: { width: 0, height: 4 },
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <LinearGradient
                    colors={['#103868', '#1F4E79', '#19426D']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      height: 56,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: C.white,
                        fontSize: 17,
                        fontWeight: '600',
                        letterSpacing: 0.2,
                      }}
                    >
                      {t('verify')}
                    </Text>

                    <ArrowRight
                      size={20}
                      color={C.amber}
                      strokeWidth={2.5}
                    />
                  </LinearGradient>
                </Pressable>

                {/* Demo Helper */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: 18,
                  }}
                >
                  <Info size={13} color="#64748B" />
                  <Text
                    style={{
                      fontSize: 12,
                      color: '#64748B',
                      marginLeft: 5,
                    }}
                  >
                    {t('demoOtp')}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}
