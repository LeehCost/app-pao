import React, { useState, useCallback } from "react"; //importação react e o hook usestate para guardar dados na tela
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert } from "react-native"; //componentes visuais e a caixinha de aviso
import { useFocusEffect } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons"; //biblioteca de icones
import AsyncStorage from "@react-native-async-storage/async-storage"; //armazenamento local do celular
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../services/firebaseConfig";
import { styles } from "../../styles/app.styles"; //importa o arq unico de estios

export default function Home() {
  const [nomeUsuario, setNomeUsuario] = useState("Equipe");
  const [totalFornadas, setTotalFornadas] = useState(0);
  const [tarefasPendentes, setTarefasPendentes] = useState(0);
  const [insumo, setInsumo] = useState(""); //textinput, guarda o que for digitado
  const [listaFaltas, setListaFaltas] = useState([]); 

  useFocusEffect( //roda automaticamente sempre que entra ou sai da tela em questao, o useeffect é nativo do react ao contrario do usefocuseffect que é da biblioteca react navigation e roda apenas quando o componente é atualizado, desmontado ou montado.
    useCallback(() => {
      carregarDados();
    }, [])
  );

  async function carregarDados() {
    const nomeSalvo = await AsyncStorage.getItem("@usuario_nome");
    if (nomeSalvo !== null) {
      setNomeUsuario(nomeSalvo);
    }

    const faltasSalvas = await AsyncStorage.getItem("@lista_faltas"); //busca na memoria do aparelho o que está salvo
    if (faltasSalvas !== null) {
      setListaFaltas(JSON.parse(faltasSalvas));
    }

    try {
      const snapProducao = await getDocs(collection(db, "producao"));
      const documentos = snapProducao.docs;

      setTotalFornadas(documentos.length);

      let contadorPendentes = 0;
      for (let i = 0; i < documentos.length; i++) {
        const dadosItem = documentos[i].data();
        if (dadosItem.status !== "Pronto") {
          contadorPendentes = contadorPendentes + 1;
        }
      }

      setTarefasPendentes(contadorPendentes);
    } catch (erro) {
      console.log(erro);
    }
  }

  async function adicionarFalta() { //funçao assincrona executada ao salvar
    if (insumo === "") { //verifica se está vazio e emite um alerta caso esteja
      Alert.alert("Aviso!", "Digite o ingrediente que está faltando!");
      return;
    }

    const novoItem = {
      id: String(Date.now()),
      nome: insumo,
    };

    const novaLista = [novoItem].concat(listaFaltas);
    setListaFaltas(novaLista);
    await AsyncStorage.setItem("@lista_faltas", JSON.stringify(novaLista)); //grava o texto
    setInsumo(""); //limpa a caixa do texto
  }

  async function removerFalta(id) {
    const novaLista = [];
    for (let i = 0; i < listaFaltas.length; i++) {
      if (listaFaltas[i].id !== id) {
        novaLista.push(listaFaltas[i]);
      }
    }
    setListaFaltas(novaLista);
    await AsyncStorage.setItem("@lista_faltas", JSON.stringify(novaLista));
  }

  return ( //container principal da tela e o headercard o que aparece no topo
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <View>
          <Text style={styles.headerTitulo}>Olá, {nomeUsuario}!</Text>
          <Text style={styles.headerSubtitulo}>Resumo diário</Text>
        </View>
        <MaterialIcons name="storefront" size={34} color="#C67C4E" />
      </View>

      <View style={{ flexDirection: "row", marginBottom: 18 }}>
        <View style={[styles.card, { flex: 1, marginRight: 6, flexDirection: "column", alignItems: "flex-start" }]}>
          <Text style={{ fontSize: 26, fontWeight: "bold", color: "#C67C4E" }}>
            {totalFornadas}
          </Text>
          <Text style={styles.cardTitulo}>Fornadas Cadastradas</Text>
        </View>

        <View style={[styles.card, { flex: 1, marginLeft: 6, flexDirection: "column", alignItems: "flex-start" }]}>
          <Text style={{ fontSize: 26, fontWeight: "bold", color: "#2F2D2C" }}>
            {tarefasPendentes}
          </Text>
          <Text style={styles.cardTitulo}>Fornadas Pendentes</Text>
        </View>
      </View>

      <Text style={{ fontSize: 16, fontWeight: "bold", color: "#2F2D2C", marginBottom: 8 }}>
        Lista de Insumos (Offline)
      </Text>

      <TextInput
        placeholder="Ex: Farinha de trigo..." //texto quando o campo estiver vazio
        value={insumo} //une o texto a variavel
        onChangeText={setInsumo} //atualiza a variavel
        style={styles.input} //aplicação de estilo
      />

      <TouchableOpacity onPress={adicionarFalta} style={styles.botao}>
        <Text style={styles.textoBotao}>Anotar Falta</Text>
      </TouchableOpacity>

      <FlatList
        data={listaFaltas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => removerFalta(item.id)} style={styles.card}>
            <Text style={styles.cardTitulo}>{item.nome}</Text>
            <MaterialIcons name="check-circle-outline" size={24} color="#2E7D32" />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
//obs: função assíncrona é uma função que pode pausar enquanto realiza uma outra tarefa mais demorada, utiliza o await pra aguardar e retorna uma promise, nao sendo necessario o bloqueio da execução.