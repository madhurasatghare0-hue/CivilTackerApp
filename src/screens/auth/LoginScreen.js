import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';

import {
  Compass,
  HardHat,
  ShieldCheck,
  User,
  Lock,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  Phone,
  KeyRound,
} from 'lucide-react-native';

import LanguageToggle from '../../components/LanguageToggle';
import { useT } from '../../i18n/strings';
import { useSession } from '../../store/sessionStore';
import { ROLES, USERS } from '../../data/sampleData';

const C = {
  blue: '#1F4E79',
  amber: '#F2A900',
  navy: '#0A192F',         // High-contrast deep navy for crystal-clear readability
  slateText: '#1E293B',
  placeholder: '#475569',   // Darker placeholder for readability
  white: '#FFFFFF',
};

const ROLE_TILES = [
  { role: ROLES.LEAD_ARCHITECT, label: 'Architect', Icon: Compass },
  { role: ROLES.ARCHITECT_TEAM, label: 'Architect Team', Icon: HardHat },
  { role: ROLES.CLIENT, label: 'Client', Icon: ShieldCheck },
];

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

export default function LoginScreen({ navigation }) {
  const t = useT();
  const signIn = useSession((s) => s.signIn);
  const { height } = useWindowDimensions();

  // Mode: 'PASSWORD' (User ID / Password) or 'OTP' (Mobile + OTP)
  const [loginMethod, setLoginMethod] = useState('PASSWORD');
  const [role, setRole] = useState(ROLES.LEAD_ARCHITECT);

  // Inputs
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [mobileNumber, setMobileNumber] = useState('');

  const handlePasswordLogin = () => {
    const user = USERS.find((u) => u.role === role && u.active) ?? USERS[0];
    signIn(user);
    navigation.reset({ index: 0, routes: [{ name: 'Main', params: { role: user.role } }] });
  };

  const handleSendOtp = () => {
    navigation.navigate('Otp', {
      role,
      identifier: (mobileNumber || identifier).trim(),
    });
  };

  const compact = height < 760;

  return (
    <View style={{ flex: 1, backgroundColor: '#0C2337' }}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={require('../../assets/images/construction-bg.jpg')}
        resizeMode="cover"
        style={{ flex: 1, width: '100%', height: '100%' }}
      >
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 16 }}>
          <KeyboardAvoidingView
            style={{ flex: 1, justifyContent: 'center' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {/* Highly Transparent Frosted Card (No scroll, perfectly fitted) */}
            <View
              style={{
                width: '100%',
                maxHeight: '97%',
                backgroundColor: 'rgba(255, 255, 255, 0.52)',
                borderWidth: 1.5,
                borderColor: 'rgba(255, 255, 255, 0.90)',
                borderRadius: 36,
                paddingHorizontal: 20,
                paddingTop: compact ? 12 : 16,
                paddingBottom: compact ? 14 : 18,
                shadowColor: '#0E294B',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.18,
                shadowRadius: 24,
                elevation: 8,
                justifyContent: 'space-between',
              }}
            >
              {/* Language Switch */}
              <View style={{ alignItems: 'flex-end', marginBottom: compact ? 2 : 4 }}>
                <LanguageToggle />
              </View>

              {/* Title & Branding Header */}
              <View style={{ alignItems: 'center' }}>
                <BuildingLogo size={compact ? 42 : 48} color={C.blue} />

                {/* Prominent High-Contrast App Title */}
                <Text
                  style={{
                    fontSize: compact ? 28 : 32,
                    fontWeight: '700',
                    letterSpacing: -0.5,
                    color: C.navy,
                    marginTop: 2,
                    textShadowColor: 'rgba(255, 255, 255, 0.85)',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 3,
                  }}
                >
                  Name
                </Text>

                {/* Solid Amber Accent Line */}
                <View
                  style={{
                    height: 3,
                    width: 44,
                    backgroundColor: C.amber,
                    borderRadius: 3,
                    marginTop: 5,
                    marginBottom: 6,
                  }}
                />

                <Text
                  style={{
                    fontSize: compact ? 10 : 11,
                    color: C.navy,
                    letterSpacing: 2,
                    fontWeight: '800',
                    textAlign: 'center',
                    textShadowColor: 'rgba(255, 255, 255, 0.9)',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 2,
                  }}
                >
                  BUILDING PLAN MANAGEMENT
                </Text>
              </View>

              {/* Role Selection */}
              <View style={{ marginTop: compact ? 8 : 12 }}>
                <Text
                  style={{
                    fontSize: compact ? 14 : 15,
                    color: C.navy,
                    fontWeight: '700',
                    marginBottom: compact ? 6 : 8,
                  }}
                >
                  {t('selectRole')}
                </Text>

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  {ROLE_TILES.map(({ role: r, label, Icon }) => {
                    const active = role === r;

                    return (
                      <Pressable
                        key={r}
                        onPress={() => setRole(r)}
                        style={{
                          flex: 1,
                          height: compact ? 78 : 88,
                          borderRadius: 20,
                          borderWidth: 1.5,
                          borderColor: active
                            ? C.blue
                            : 'rgba(255, 255, 255, 0.92)',
                          backgroundColor: active
                            ? C.blue
                            : 'rgba(255, 255, 255, 0.38)',
                          alignItems: 'center',
                          justifyContent: 'center',
                          paddingHorizontal: 2,
                        }}
                      >
                        {active && (
                          <View
                            style={{
                              position: 'absolute',
                              top: 6,
                              right: 6,
                              height: 18,
                              width: 18,
                              borderRadius: 9,
                              backgroundColor: C.amber,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Check size={12} color="#1E293B" strokeWidth={3} />
                          </View>
                        )}

                        <Icon
                          size={compact ? 22 : 25}
                          color={active ? C.white : C.navy}
                          strokeWidth={2}
                        />

                        <Text
                          style={{
                            fontSize: compact ? 10.5 : 11,
                            color: active ? C.white : C.navy,
                            textAlign: 'center',
                            marginTop: compact ? 6 : 8,
                            fontWeight: active ? '700' : '600',
                          }}
                          numberOfLines={1}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Segmented Switch (Password vs OTP) */}
              <View
                style={{
                  flexDirection: 'row',
                  backgroundColor: 'rgba(255, 255, 255, 0.45)',
                  borderRadius: 16,
                  borderWidth: 1.5,
                  borderColor: 'rgba(255, 255, 255, 0.92)',
                  padding: 3,
                  marginTop: compact ? 8 : 12,
                  marginBottom: compact ? 4 : 8,
                }}
              >
                <Pressable
                  onPress={() => setLoginMethod('PASSWORD')}
                  style={{
                    flex: 1,
                    paddingVertical: compact ? 6 : 8,
                    borderRadius: 12,
                    backgroundColor:
                      loginMethod === 'PASSWORD' ? C.blue : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 6,
                  }}
                >
                  <KeyRound
                    size={14}
                    color={loginMethod === 'PASSWORD' ? C.white : C.navy}
                  />
                  <Text
                    style={{
                      fontSize: compact ? 12 : 12.5,
                      fontWeight: '700',
                      color:
                        loginMethod === 'PASSWORD' ? C.white : C.navy,
                    }}
                  >
                    {t('loginWithPassword')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setLoginMethod('OTP')}
                  style={{
                    flex: 1,
                    paddingVertical: compact ? 6 : 8,
                    borderRadius: 12,
                    backgroundColor:
                      loginMethod === 'OTP' ? C.blue : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 6,
                  }}
                >
                  <Phone
                    size={14}
                    color={loginMethod === 'OTP' ? C.white : C.navy}
                  />
                  <Text
                    style={{
                      fontSize: compact ? 12 : 12.5,
                      fontWeight: '700',
                      color: loginMethod === 'OTP' ? C.white : C.navy,
                    }}
                  >
                    {t('loginWithOtp')}
                  </Text>
                </Pressable>
              </View>

              {/* Section Subheading with High Visibility */}
              <View style={{ marginVertical: compact ? 2 : 4 }}>
                <Text
                  style={{
                    fontSize: compact ? 20 : 23,
                    fontWeight: '700',
                    letterSpacing: -0.5,
                    color: C.navy,
                    textShadowColor: 'rgba(255, 255, 255, 0.8)',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 2,
                  }}
                >
                  {loginMethod === 'PASSWORD' ? t('welcome') : t('loginWithOtp')}
                </Text>
                <Text
                  style={{
                    fontSize: compact ? 12 : 13,
                    color: '#334155', // darker for high contrast
                    fontWeight: '500',
                    marginTop: 1,
                  }}
                >
                  {loginMethod === 'PASSWORD'
                    ? t('loginSubtitle')
                    : 'Enter your registered mobile number'}
                </Text>
              </View>

              {/* Form Content */}
              {loginMethod === 'PASSWORD' ? (
                <>
                  {/* User ID / Email */}
                  <View
                    style={{
                      height: compact ? 46 : 50,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderRadius: 16,
                      borderWidth: 1.5,
                      borderColor: 'rgba(255, 255, 255, 0.92)',
                      backgroundColor: 'rgba(255, 255, 255, 0.40)',
                      paddingHorizontal: 14,
                      marginBottom: compact ? 6 : 8,
                    }}
                  >
                    <User size={19} color={C.navy} strokeWidth={2} />

                    <TextInput
                      value={identifier}
                      onChangeText={setIdentifier}
                      style={{
                        flex: 1,
                        marginLeft: 10,
                        fontSize: compact ? 13.5 : 14.5,
                        color: C.navy,
                        fontWeight: '500',
                        paddingVertical: 0,
                      }}
                      placeholder={t('userIdOrEmail')}
                      placeholderTextColor={C.placeholder}
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>

                  {/* Password */}
                  <View
                    style={{
                      height: compact ? 46 : 50,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderRadius: 16,
                      borderWidth: 1.5,
                      borderColor: 'rgba(255, 255, 255, 0.92)',
                      backgroundColor: 'rgba(255, 255, 255, 0.40)',
                      paddingHorizontal: 14,
                      marginBottom: compact ? 6 : 8,
                    }}
                  >
                    <Lock size={19} color={C.navy} strokeWidth={2} />

                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      style={{
                        flex: 1,
                        marginLeft: 10,
                        fontSize: compact ? 13.5 : 14.5,
                        color: C.navy,
                        fontWeight: '500',
                        paddingVertical: 0,
                      }}
                      placeholder={t('password')}
                      placeholderTextColor={C.placeholder}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      onSubmitEditing={handlePasswordLogin}
                    />

                    <Pressable
                      onPress={() => setShowPassword((v) => !v)}
                      hitSlop={10}
                    >
                      {showPassword ? (
                        <EyeOff size={19} color={C.navy} strokeWidth={2} />
                      ) : (
                        <Eye size={19} color={C.navy} strokeWidth={2} />
                      )}
                    </Pressable>
                  </View>

                  {/* Remember Me & Forgot Password */}
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: compact ? 8 : 12,
                    }}
                  >
                    <Pressable
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                      onPress={() => setRememberMe((v) => !v)}
                    >
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 5,
                          borderWidth: 1.5,
                          borderColor: C.blue,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: rememberMe
                            ? C.blue
                            : 'rgba(255, 255, 255, 0.6)',
                        }}
                      >
                        {rememberMe && (
                          <Check size={12} color={C.white} strokeWidth={3} />
                        )}
                      </View>

                      <Text
                        style={{
                          fontSize: compact ? 12 : 12.5,
                          color: C.navy,
                          fontWeight: '600',
                          marginLeft: 7,
                        }}
                      >
                        {t('rememberMe')}
                      </Text>
                    </Pressable>

                    <Pressable hitSlop={6}>
                      <Text
                        style={{
                          fontSize: compact ? 12 : 12.5,
                          color: C.blue,
                          fontWeight: '700',
                        }}
                      >
                        {t('forgotPassword')}
                      </Text>
                    </Pressable>
                  </View>

                  {/* Password Login Button */}
                  <Pressable
                    onPress={handlePasswordLogin}
                    style={({ pressed }) => ({
                      borderRadius: 18,
                      overflow: 'hidden',
                      elevation: 5,
                      shadowColor: C.blue,
                      shadowOpacity: 0.28,
                      shadowRadius: 8,
                      shadowOffset: { width: 0, height: 4 },
                      opacity: pressed ? 0.9 : 1,
                    })}
                  >
                    <LinearGradient
                      colors={['#103868', '#1F4E79', '#19426D']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        height: compact ? 48 : 52,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <Text
                        style={{
                          color: C.white,
                          fontSize: compact ? 15.5 : 16.5,
                          fontWeight: '700',
                          letterSpacing: 0.2,
                        }}
                      >
                        {t('login')}
                      </Text>

                      <ArrowRight
                        size={19}
                        color={C.amber}
                        strokeWidth={2.5}
                      />
                    </LinearGradient>
                  </Pressable>
                </>
              ) : (
                /* OTP Mobile Form */
                <>
                  <View
                    style={{
                      height: compact ? 46 : 50,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderRadius: 16,
                      borderWidth: 1.5,
                      borderColor: 'rgba(255, 255, 255, 0.92)',
                      backgroundColor: 'rgba(255, 255, 255, 0.40)',
                      paddingHorizontal: 14,
                      marginBottom: compact ? 14 : 18,
                    }}
                  >
                    <Phone size={19} color={C.navy} strokeWidth={2} />

                    <Text
                      style={{
                        fontSize: compact ? 13.5 : 14.5,
                        fontWeight: '700',
                        color: C.navy,
                        marginLeft: 8,
                        marginRight: 6,
                      }}
                    >
                      +91
                    </Text>

                    <View
                      style={{
                        height: 18,
                        width: 1,
                        backgroundColor: '#CBD5E1',
                        marginRight: 8,
                      }}
                    />

                    <TextInput
                      value={mobileNumber}
                      onChangeText={setMobileNumber}
                      style={{
                        flex: 1,
                        fontSize: compact ? 13.5 : 14.5,
                        color: C.navy,
                        fontWeight: '500',
                        paddingVertical: 0,
                        letterSpacing: 0.5,
                      }}
                      placeholder="98XXXXX101"
                      placeholderTextColor={C.placeholder}
                      keyboardType="phone-pad"
                      maxLength={10}
                      onSubmitEditing={handleSendOtp}
                    />
                  </View>

                  {/* Send OTP Button */}
                  <Pressable
                    onPress={handleSendOtp}
                    style={({ pressed }) => ({
                      borderRadius: 18,
                      overflow: 'hidden',
                      elevation: 5,
                      shadowColor: C.blue,
                      shadowOpacity: 0.28,
                      shadowRadius: 8,
                      shadowOffset: { width: 0, height: 4 },
                      opacity: pressed ? 0.9 : 1,
                    })}
                  >
                    <LinearGradient
                      colors={['#103868', '#1F4E79', '#19426D']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{
                        height: compact ? 48 : 52,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <Text
                        style={{
                          color: C.white,
                          fontSize: compact ? 15.5 : 16.5,
                          fontWeight: '700',
                          letterSpacing: 0.2,
                        }}
                      >
                        {t('sendOtp')}
                      </Text>

                      <ArrowRight
                        size={19}
                        color={C.amber}
                        strokeWidth={2.5}
                      />
                    </LinearGradient>
                  </Pressable>
                </>
              )}

              {/* Sign in Footer */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: compact ? 8 : 12,
                }}
              >
                <Text style={{ fontSize: compact ? 12 : 12.5, color: '#334155', fontWeight: '500' }}>
                  New user?{' '}
                </Text>

                <Pressable hitSlop={6}>
                  <Text
                    style={{
                      fontSize: compact ? 12 : 12.5,
                      color: C.blue,
                      fontWeight: '700',
                    }}
                  >
                    Sign in
                  </Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}
