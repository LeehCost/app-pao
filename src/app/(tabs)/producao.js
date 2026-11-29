import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage"; //armazenamento local(offline first
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore"; //salvar e ler do firebase
import { db } from "../../services/firebaseConfig"; //conexao configurada com o firebase
import { styles } from "../../styles/app.styles"; 

export default function Producao() {
  const [nomePao, setNomePao] = useState(""); //guarda o nome digitado
  const [quantidade, setQuantidade] = useState("");
  const [listaProducao, setListaProducao] = useState([]); //guarda a lista de todos os paes que aparecem na tela

  async function buscarProducao() { //função que busca os paes salvos(primeiro nuvem, depois no cel se estiver offline)
    try {
      const dados = await getDocs(collection(db, "producao")); //vai no firebase e pega todos os itens da coleção producao
      const itens = dados.docs.map((doc) => { //transformação dos docs do firebase em um obj para a lista
        let statusAtual = doc.data().status;
        if (!statusAtual) {
          statusAtual = "Em preparo";
        }
        return {
          id: doc.id,
          nome: doc.data().nome,
          quantidade: doc.data().quantidade,
          status: statusAtual,
        };
      });
      setListaProducao(itens); //atualiza a lista na tela com os dados da nuvem
      await AsyncStorage.setItem("@producao_offline", JSON.stringify(itens)); //salva uma cópia no celular, para uso offline
    } catch (erro) { //se estiver sem net e der erro no firebase
      const dadosLocais = await AsyncStorage.getItem("@producao_offline"); //buscador para a ultima copia salva no cel
      if (dadosLocais !== null) { //se existir copia salva no cel, converte o texto pra lista e exibe
        setListaProducao(JSON.parse(dadosLocais));
      }
    }
  }

  useEffect(() => { // hook que roda automaticamente uma unica vez assim que a tela for aberta
    buscarProducao(); //chama a função pra carregar a lista inicial
  }, []);

  async function adicionarItem() { //função executada ao clicar em add item
    if (nomePao.trim() === "" || quantidade.trim() === "") { //verifica se algum campo está vazio
      Alert.alert("Aviso!", "Preencha o nome do pão e a quantidade!"); //aviso caso esteja
      return;
    }

    const novoItem = {
      nome: nomePao,
      quantidade: quantidade,
      status: "Em preparo",
    };

    try {
      await addDoc(collection(db, "producao"), novoItem);
      await buscarProducao();
    } catch (erro) {
      Alert.alert("Aviso!", "Não foi possível salvar na nuvem. Verifique sua conexão.");
    }

    //limpeza dos campos
    setNomePao("");
    setQuantidade("");
  }

  async function alterarStatus(item) {
    let proximoStatus = "Em preparo";

    if (item.status === "Em preparo") {
      proximoStatus = "No forno";
    } else if (item.status === "No forno") {
      proximoStatus = "Pronto";
    } else {
      proximoStatus = "Em preparo";
    }

    try {
      await updateDoc(doc(db, "producao", item.id), {
        status: proximoStatus,
      });
      buscarProducao();
    } catch (erro) {
      Alert.alert("Aviso!", "Não foi possível atualizar o status. Verifique sua conexão.");
    }
  }

  async function excluirItem(id) {
    Alert.alert("Excluir fornada", "Deseja realmente remover esta fornada?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "producao", id));
            buscarProducao();
          } catch (erro) {
            Alert.alert("Aviso!", "Não foi possível excluir a fornada.");
          }
        },
      },
    ]);
  }

  function corStatus(status) {
    if (status === "Pronto") return "#4D8B63";
    if (status === "No forno") return "#C67C4E";
    return "#8A765F";
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.headerTitulo}>Produção</Text>
        <MaterialIcons name="bakery-dining" size={34} color="#C67C4E" />
      </View>

      <TextInput
        placeholder="Nome do pão"
        value={nomePao}
        onChangeText={setNomePao}
        style={styles.input}
      />

      <TextInput
        placeholder="Quantidade"
        value={quantidade}
        onChangeText={setQuantidade}
        keyboardType="numeric"
        style={styles.input}
      />

      <TouchableOpacity onPress={adicionarItem} style={styles.botao}>
        <Text style={styles.textoBotao}>Adicionar à Produção</Text>
      </TouchableOpacity>

      <Text style={styles.cardTitulo}>Fornadas cadastradas</Text>

      <FlatList
        data={listaProducao}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.cardTexto}>Nenhuma fornada cadastrada.</Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { flexDirection: "row", alignItems: "center" }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitulo}>{item.nome}</Text>
              <Text style={styles.cardTexto}>{item.quantidade} unidades</Text>

              <TouchableOpacity
                onPress={() => alterarStatus(item)}
                style={{
                  marginTop: 10,
                  padding: 8,
                  borderRadius: 8,
                  backgroundColor: corStatus(item.status),
                  alignSelf: "flex-start",
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
                  {item.status} · Alterar
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => excluirItem(item.id)}>
              <MaterialIcons name="delete-outline" size={24} color="#A52A2A" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

//itens da flatlist data=fonte, keyextractor retorna em uma unica chave de string para cada elemento otimizado e renderizado, renderitem tira o item, index e o separators e retorna em jsx para cada item.
