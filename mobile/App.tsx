import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "./src/components/AuthContext";
import { navigationRef } from "./src/navigation/ref";
import type { RootStackParamList } from "./src/navigation/types";
import { AdminScreen } from "./src/screens/AdminScreen";
import { AgendaGuiaScreen } from "./src/screens/AgendaGuiaScreen";
import { AgendamentosScreen } from "./src/screens/AgendamentosScreen";
import { CarteiraGuiaScreen } from "./src/screens/CarteiraGuiaScreen";
import { CarteiraTuristaScreen } from "./src/screens/CarteiraTuristaScreen";
import { ChatScreen } from "./src/screens/ChatScreen";
import { ConfiguracoesScreen } from "./src/screens/ConfiguracoesScreen";
import { ConfirmacaoEmailScreen } from "./src/screens/ConfirmacaoEmailScreen";
import { ContaScreen } from "./src/screens/ContaScreen";
import { DetalheRoteiroScreen } from "./src/screens/DetalheRoteiroScreen";
import { EsqueciSenhaScreen } from "./src/screens/EsqueciSenhaScreen";
import { FavoritosScreen } from "./src/screens/FavoritosScreen";
import { GestaoAgendamentosScreen } from "./src/screens/GestaoAgendamentosScreen";
import { HistoricoScreen } from "./src/screens/HistoricoScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { MeusRoteirosScreen } from "./src/screens/MeusRoteirosScreen";
import { PagamentoScreen } from "./src/screens/PagamentoScreen";
import { PerfilGuiaScreen } from "./src/screens/PerfilGuiaScreen";
import { RedefinirSenhaScreen } from "./src/screens/RedefinirSenhaScreen";
import { ReservaScreen } from "./src/screens/ReservaScreen";
import { RoteirosScreen } from "./src/screens/RoteirosScreen";
import { colors } from "./src/theme";

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: ["goguia://"],
  config: {
    screens: {
      RedefinirSenha: "redefinir-senha",
      ConfirmacaoEmail: "confirmacao-email",
      Login: "login",
      Home: "home",
    },
  },
};

function Rotas() {
  const { pronto } = useAuth();
  const [fontesProntas] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  if (!pronto || !fontesProntas) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.orange} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: "slide_from_right", contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="EsqueciSenha" component={EsqueciSenhaScreen} />
        <Stack.Screen name="RedefinirSenha" component={RedefinirSenhaScreen} />
        <Stack.Screen name="ConfirmacaoEmail" component={ConfirmacaoEmailScreen} />
        <Stack.Screen name="Roteiros" component={RoteirosScreen} />
        <Stack.Screen name="DetalheRoteiro" component={DetalheRoteiroScreen} />
        <Stack.Screen name="Reserva" component={ReservaScreen} />
        <Stack.Screen name="Pagamento" component={PagamentoScreen} />
        <Stack.Screen name="Agendamentos" component={AgendamentosScreen} />
        <Stack.Screen name="Favoritos" component={FavoritosScreen} />
        <Stack.Screen name="Carteira" component={CarteiraTuristaScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="Configuracoes" component={ConfiguracoesScreen} />
        <Stack.Screen name="PerfilGuia" component={PerfilGuiaScreen} />
        <Stack.Screen name="MeusRoteiros" component={MeusRoteirosScreen} />
        <Stack.Screen name="AgendaGuia" component={AgendaGuiaScreen} />
        <Stack.Screen name="GestaoAgendamentos" component={GestaoAgendamentosScreen} />
        <Stack.Screen name="Historico" component={HistoricoScreen} />
        <Stack.Screen name="CarteiraGuia" component={CarteiraGuiaScreen} />
        <Stack.Screen name="Admin" component={AdminScreen} />
        <Stack.Screen name="Conta" component={ContaScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Rotas />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
