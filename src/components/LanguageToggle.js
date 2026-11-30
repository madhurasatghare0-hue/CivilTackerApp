import React from 'react';
import { Pressable, Text } from 'react-native';
import { useSession } from '../store/sessionStore';
import { THEME } from '../constants/theme';

export default function LanguageToggle() {
  const lang = useSession((s) => s.lang);
  const toggleLang = useSession((s) => s.toggleLang);

  const isEn = lang === 'en';

  return (
    <Pressable
      onPress={toggleLang}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.inputBg,
        borderWidth: 1,
        borderColor: THEME.borderInput,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
      }}
      hitSlop={6}
    >
      <Text
        style={{
          fontSize: 11,
          fontWeight: '700',
          marginRight: 4,
          color: isEn ? THEME.navy : THEME.textMuted,
        }}
      >
        EN
      </Text>
      <Text style={{ fontSize: 11, color: THEME.borderInput }}>|</Text>
      <Text
        style={{
          fontSize: 11,
          fontWeight: '700',
          marginLeft: 4,
          color: !isEn ? THEME.navy : THEME.textMuted,
        }}
      >
        मराठी
      </Text>
    </Pressable>
  );
}
