
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { styles } from "../../styles/app.styles";

export default function Perfil() {
  const router = useRouter();
  const [foto, setFoto] = useState(null);

  useEffect(() => {
    carregarFoto();
  }, []);

  async function carregarFoto() {
    const fotoSalva = await AsyncStorage.getItem("@foto_perfil");
    if (fotoSalva) setFoto(fotoSalva);
  }

  async function escolherFoto() {
    try {
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!resultado.canceled) {
        const novaFoto = resultado.assets[0].uri;
        setFoto(novaFoto);
        await AsyncStorage.setItem("@foto_perfil", novaFoto);
      }
    } catch (erro) {
      Alert.alert("Erro", "Não foi possível escolher a foto.");
    }
  }

  function sairDoApp() {
    router.replace("/login");
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 30,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.headerCard, { width: "100%" }]}>
        <View>
          <Text style={styles.headerTitulo}>Meu Perfil</Text>
          <Text style={styles.headerSubtitulo}>Equipe Pão Doca</Text>
        </View>
        <MaterialIcons name="person" size={34} color="#C67C4E" />
      </View>

      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 22,
          alignItems: "center",
          marginTop: 15,
          width: "100%",
        }}
      >
        {foto ? (
          <Image
            source={{ uri: foto }}
            style={{
              width: 105,
              height: 105,
              borderRadius: 55,
            }}
          />
        ) : (
          <MaterialIcons
            name="account-circle"
            size={105}
            color="#C67C4E"
          />
        )}

        <Text style={[styles.cardTitulo, { marginTop: 12 }]}>
          Equipe Pão Doca
        </Text>

        <Text style={styles.cardTexto}>Funcionário</Text>

        <TouchableOpacity
          onPress={escolherFoto}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#F5E6DC",
            paddingVertical: 10,
            paddingHorizontal: 20,
            borderRadius: 25,
            marginTop: 15,
          }}
        >
          <MaterialIcons name="photo-camera" size={18} color="#A65F35" />
          <Text style={{ color: "#A65F35", fontWeight: "bold", marginLeft: 7 }}>
            Alterar foto
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 18,
          marginTop: 15,
          width: "100%",
        }}
      >
        <Text style={styles.cardTitulo}>Unidade de Trabalho</Text>

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
          <MaterialIcons name="location-on" size={22} color="#C67C4E" />
          <Text style={[styles.cardTexto, { marginLeft: 8 }]}>
            Matriz - Rio de Janeiro
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={sairDoApp}
        style={{
          backgroundColor: "#C67C4E",
          width: "100%",
          paddingVertical: 15,
          borderRadius: 12,
          marginTop: 22,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <MaterialIcons name="logout" size={20} color="#FFFFFF" />
        <Text
          style={{
            color: "#FFFFFF",
            fontWeight: "bold",
            marginLeft: 8,
          }}
        >
          Sair da Conta
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
