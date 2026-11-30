import React from 'react';
import { View, Text } from 'react-native';
import tw from 'twrnc';

export default function PlaceholderScreen({ route }) {
  return (
    <View style={tw`flex-1 items-center justify-center bg-[#F3F7FD]`}>
      <Text style={tw`text-lg font-semibold text-[#0F1B3D]`}>{route.name}</Text>
      <Text style={tw`mt-1 text-sm text-gray-500`}>Coming next</Text>
    </View>
  );
}