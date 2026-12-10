import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../src/theme';
import { FieldArt } from '../src/FieldArt';
import { LightStatusBar } from '../src/LightStatusBar';

export default function Welcome() {
  const { height } = useWindowDimensions();
  return (
    <View style={{ flex: 1, backgroundColor: C.forest }}>
      <LightStatusBar />
      <FieldArt seed="bigas" ripe height={height} style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
      <LinearGradient colors={['rgba(20,50,35,0)', 'rgba(20,50,35,0.95)']}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * 0.65 }} />
      <SafeAreaView style={{ flex: 1, justifyContent: 'space-between', padding: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 28 }}>🌾</Text>
          </View>
          <Text style={{ color: C.white, fontWeight: '800', marginLeft: 12, fontSize: 14 }}>RICE FARMERS{'\n'}TRACK BIGAS DAILY</Text>
        </View>
        <View>
          <Text style={{ color: C.white, fontSize: 40, fontWeight: '900', lineHeight: 44 }}>GROWING{'\n'}SMARTER,{'\n'}HARVESTING{'\n'}BETTER.</Text>
          <Text style={{ color: C.sage, fontSize: 16, marginTop: 12, marginBottom: 22 }}>
            Bantayan ang palayan, ani, gastos, at panahon, araw-araw.
          </Text>
          <Pressable onPress={() => router.push('/register' as any)}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', minHeight: 64, borderRadius: 32, backgroundColor: C.leaf, padding: 8, opacity: pressed ? 0.85 : 1 })}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.forest, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="arrow-forward" size={24} color={C.white} />
            </View>
            <Text style={{ flex: 1, textAlign: 'center', color: C.text, fontSize: 19, fontWeight: '900', marginRight: 48 }}>Get Started</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
