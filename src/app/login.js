import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../services/firebaseConfig";
import { styles } from "../styles/app.styles";

export default function Login() {
  const router = useRouter(); //controlador
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [modo, setModo] = useState("login"); //controle de qual tela está(login, cadastro ou esqueci)

  async function lidarComBotao() { //funcao ao clicar no botao
    const emailFormatado = email.toLowerCase().trim(); //email em letras minusculas e sem espaços

    if (emailFormatado === "" || (modo !== "esqueci" && senha === "") || (modo === "cadastro" && nome.trim() === "")) { //verificação
      Alert.alert("Aviso!", "Preencha todos os campos!");
      return;
    }

    try {
      if (modo === "cadastro") { //conta nova
        const usuario = await createUserWithEmailAndPassword(auth, emailFormatado, senha);

        await setDoc(doc(db, "usuarios", usuario.user.uid), { //grava nome e email do funcionario no firebase
          nome: nome.trim(),
          email: emailFormatado,
        });

        Alert.alert("Aviso!", "Conta criada com sucesso!");
        setModo("login"); //volta pra tela de login
        setSenha(""); //limpa o campo
        setNome("");

      } else if (modo === "esqueci") { //redefinição da senha
        await sendPasswordResetEmail(auth, emailFormatado); //envia um email para redefinir a senha
        Alert.alert("Aviso!", "Confira seu e-mail para redefinir a senha!");
        setModo("login");
        setSenha("");

      } else {
        const usuario = await signInWithEmailAndPassword(auth, emailFormatado, senha); //verifica o email e a senha pelo firebase authentication
        const usuarioDoc = await getDoc(doc(db, "usuarios", usuario.user.uid)); //busca os dados do funcionario no firestore

        let nomeUsuario = "Funcionário";
        if (usuarioDoc.exists()) {
          nomeUsuario = usuarioDoc.data().nome;
        }

        if (usuario) { //se encontrados
          await AsyncStorage.setItem("@usuario_nome", nomeUsuario);
          router.replace("/home"); //volta pra tela inicial e evita a volta pro login
        }
      }
    } catch (erro) {
      console.log("ERRO FIREBASE:", erro.code, erro.message); //mostra o erro no console para identificar o problema

      if (erro.code === "auth/email-already-in-use") {
        Alert.alert("Aviso!", "Este e-mail já está cadastrado.");
      } else if (erro.code === "auth/invalid-email") {
        Alert.alert("Aviso!", "Digite um e-mail válido.");
      } else if (erro.code === "auth/weak-password") {
        Alert.alert("Aviso!", "A senha deve ter pelo menos 6 caracteres.");
      } else if (erro.code === "auth/invalid-credential" || erro.code === "auth/user-not-found" || erro.code === "auth/wrong-password") {
        Alert.alert("Aviso!", "E-mail ou senha incorretos!");
      } else {
        Alert.alert("Erro", "Não foi possível realizar a operação. Tente novamente.");
      }
    }
  }

  function pegarSubtitulo() {
    if (modo === "cadastro") return "Crie sua conta de acesso";
    if (modo === "esqueci") return "Digite seu e-mail para recuperar a senha";
    return "Gestão de Padaria & Forno";
  }

  // Função simples para o texto do botão
  function pegarTextoBotao() {
    if (modo === "cadastro") return "Cadastrar";
    if (modo === "esqueci") return "Enviar recuperação";
    return "Entrar";
  }

  return (
    <View style={[styles.container, { justifyContent: "center" }]}>
      <View style={styles.topo}>
        <MaterialIcons name="bakery-dining" size={64} color="#C67C4E" />
        <Text style={styles.titulo}>Pão Doca</Text>
        <Text style={styles.subtitulo}>{pegarSubtitulo()}</Text>
      </View>

      {modo === "cadastro" && (
        <TextInput
          placeholder="Seu nome (ex: Letícia)"
          value={nome}
          onChangeText={setNome}
          style={styles.input}
        />
      )}

      <TextInput
        placeholder="Seu e-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />

      {modo !== "esqueci" && (
        <TextInput
          placeholder="Sua senha"
          secureTextEntry={true}
          value={senha}
          onChangeText={setSenha}
          style={styles.input}
        />
      )}

      <TouchableOpacity onPress={lidarComBotao} style={styles.botao}>
        <Text style={styles.textoBotao}>{pegarTextoBotao()}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          if (modo === "login") {
            setModo("cadastro");
          } else {
            setModo("login");
          }
          setSenha("");
        }}
        style={{ alignItems: "center", marginTop: 10 }}
      >
        <Text style={{ color: "#7A6A5E" }}>
          {modo === "login" ? "Não tem conta? Cadastre-se" : "Voltar para o Login"}
        </Text>
      </TouchableOpacity>

      {modo === "login" && (
        <TouchableOpacity
          onPress={() => setModo("esqueci")}
          style={{ alignItems: "center", marginTop: 12 }}
        >
          <Text style={{ color: "#C67C4E", fontWeight: "bold" }}>Esqueci minha senha</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
