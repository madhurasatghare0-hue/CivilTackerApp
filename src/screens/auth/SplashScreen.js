import React from 'react';
import {
  View,
  Text,
  ImageBackground,
  Pressable,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { ArrowRight } from 'lucide-react-native';

const COLORS = {
  navy: '#0F172A',     // Slate-900
  blue: '#1F4E79',     // SRS Primary Blue
  amber: '#F2A900',    // SRS Amber
  white: '#FFFFFF',
  slateLight: '#E2E8F0',
};

function BuildFlowLogo() {
  return (
    <Svg width={112} height={100} viewBox="0 0 126 108">
      <Path
        d="M8 91 H106"
        stroke={COLORS.amber}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Path
        d="M15 91 V68 H32 V91
           M32 91 V53 H46 V91
           M46 91 V27 L73 13 V91"
        stroke={COLORS.white}
        strokeWidth={4}
        fill="none"
        strokeLinejoin="round"
      />
      <Path
        d="M52 91 V32 L79 19 V91
           M79 91 V43 L97 33 V91"
        stroke={COLORS.amber}
        strokeWidth={3}
        fill="none"
        strokeLinejoin="round"
      />
      <Path
        d="M54 43 H72 M54 58 H72 M54 73 H72"
        stroke={COLORS.white}
        strokeWidth={2}
      />
    </Svg>
  );
}

export default function SplashScreen({ navigation }) {
  const { height } = useWindowDimensions();

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.navy }}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ImageBackground
        source={require('../../assets/civilplan-splash.jpg')}
        resizeMode="cover"
        style={{ flex: 1, width: '100%', height: '100%' }}
      >
        {/* Cinematic Slate/Blue overlay */}
        <LinearGradient
          colors={[
            'rgba(15, 23, 42, 0.40)',
            'rgba(31, 78, 121, 0.55)',
            'rgba(15, 23, 42, 0.85)',
            'rgba(15, 23, 42, 0.98)',
          ]}
          locations={[0, 0.35, 0.70, 1]}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        />

        <SafeAreaView style={{ flex: 1, justifyContent: 'space-between' }}>
          {/* Logo and Brand Title */}
          <View
            style={{
              alignItems: 'center',
              paddingHorizontal: 24,
              paddingTop: height * 0.12,
            }}
          >
            <BuildFlowLogo />

            <Text
              style={{
                color: COLORS.white,
                fontSize: 44,
                fontWeight: '700',
                letterSpacing: -1,
                marginTop: 10,
              }}
            >
              Name<Text style={{ color: COLORS.amber }}></Text>
            </Text>

            <View
              style={{
                width: 48,
                height: 3.5,
                backgroundColor: COLORS.amber,
                borderRadius: 2,
                marginTop: 14,
                marginBottom: 14,
              }}
            />

            <Text
              style={{
                color: COLORS.slateLight,
                fontSize: 14,
                lineHeight: 22,
                textAlign: 'center',
                fontWeight: '400',
              }}
            >
              Building Plan Management
              {'\n'}
              Approval & Scrutiny Tracking
            </Text>
          </View>

          {/* Bottom Action Section */}
          <View style={{ paddingHorizontal: 28, paddingBottom: 28 }}>
            <Text
              style={{
                color: COLORS.amber,
                fontSize: 11,
                fontWeight: '700',
                letterSpacing: 2,
                marginBottom: 8,
              }}
            >
              DESIGN · SCRUTINY · APPROVAL
            </Text>

            <Text
              style={{
                color: COLORS.white,
                fontSize: 34,
                lineHeight: 40,
                fontWeight: '400',
                letterSpacing: -0.5,
              }}
            >
              Plan Today
            </Text>

            <Text
              style={{
                color: COLORS.amber,
                fontSize: 34,
                lineHeight: 40,
                fontWeight: '700',
                letterSpacing: -0.5,
              }}
            >
              Build Tomorrow
            </Text>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 24,
              }}
            >
              <Text
                style={{
                  color: '#CBD5E1',
                  fontSize: 10,
                  letterSpacing: 1.2,
                  flexShrink: 1,
                }}
              >
                Pritesh Jain & Associates
              </Text>

              <Pressable
                onPress={() => navigation.replace('Login')}
                accessibilityRole="button"
                accessibilityLabel="Continue to login"
                style={({ pressed }) => ({
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  backgroundColor: COLORS.amber,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginLeft: 12,
                  elevation: 6,
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                })}
              >
                <ArrowRight size={24} color="#1E293B" strokeWidth={2.5} />
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}
