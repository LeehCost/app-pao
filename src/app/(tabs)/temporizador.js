import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, Vibration, Alert } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { styles } from "../../styles/app.styles";

export default function Temporizador() {
  const [nomeFornada, setNomeFornada] = useState("");
  const [minutos, setMinutos] = useState(""); //guarda os minutos digitados
  const [segundos, setSegundos] = useState("");
  const [timers, setTimers] = useState([]);

  useEffect(() => { //monitora o cronometro a cada seg quando estiver ativo
    const intervalo = setInterval(() => { //criação do relogio que roda a cada milissegundo
      setTimers((listaAtual) => {
        const novaLista = [];

        for (let i = 0; i < listaAtual.length; i++) {
          const item = listaAtual[i];

          if (item.ativo && item.restante > 1) { //se estiver ligado e ainda faltar tempo
            novaLista.push({
              id: item.id,
              nome: item.nome,
              restante: item.restante - 1, //decrementa um segundo da contagem
              ativo: item.ativo,
            });
          } else if (item.ativo && item.restante === 1) { //quando chegar a zero
            Vibration.vibrate([500, 500], true); //vibra em pulsos
            Alert.alert(
              "Aviso!",
              "Tempo esgotado: " + item.nome + " está pronto!",
              [{ text: "OK", onPress: () => Vibration.cancel() }]
            );
            novaLista.push({
              id: item.id,
              nome: item.nome,
              restante: 0,
              ativo: false, //desliga o cronometro
            });
          } else {
            novaLista.push(item);
          }
        }

        return novaLista;
      });
    }, 1000);

    return () => clearInterval(intervalo); //limpa o relogio da memoria para evitar travamentos
  }, []);

  function adicionarTimer() { //quando for clicado iniciar
    let min = parseFloat(minutos.replace(",", "."));
    if (isNaN(min)) {
      min = 0;
    }

    let seg = parseInt(segundos); //conversao do texto digitado para int
    if (isNaN(seg)) {
      seg = 0;
    }

    const totalSegundos = Math.round(min * 60 + seg);

    if (totalSegundos <= 0) { //verificação se é maior que zero
      Alert.alert("Aviso!", "Informe os minutos ou segundos!");
      return;
    }

    let nomeFinal = nomeFornada.trim();
    if (nomeFinal === "") {
      nomeFinal = "Fornada #" + (timers.length + 1);
    }

    const novoTimer = {
      id: String(Date.now()),
      nome: nomeFinal,
      restante: totalSegundos,
      ativo: true, //inicia a contagem
    };

    const novaLista = [novoTimer].concat(timers);
    setTimers(novaLista);
    setNomeFornada("");
    setMinutos("");
    setSegundos("");
  }

  function alternarPausa(id) {
    Vibration.cancel(); //para a vibração
    const novaLista = [];

    for (let i = 0; i < timers.length; i++) {
      const t = timers[i];
      if (t.id === id && t.restante > 0) {
        novaLista.push({
          id: t.id,
          nome: t.nome,
          restante: t.restante,
          ativo: !t.ativo, //pausa
        });
      } else {
        novaLista.push(t);
      }
    }

    setTimers(novaLista);
  }

  function removerTimer(id) {
    Vibration.cancel(); //para a vibração
    const novaLista = [];

    for (let i = 0; i < timers.length; i++) {
      if (timers[i].id !== id) {
        novaLista.push(timers[i]);
      }
    }

    setTimers(novaLista);
  }

  function formatarTempo(total) { //transformação dos segundos totais no formato de relogio
    const m = Math.floor(total / 60); //calculo min
    const s = total % 60; //resto segundos
    const minFormatado = m < 10 ? "0" + m : m; //add um zero a esquerda se for menor que 10
    const segFormatado = s < 10 ? "0" + s : s; //add um zero nos segs
    return minFormatado + ":" + segFormatado; //retorna um texto pro visor
  }

  return ( //cabeçalho arredondado em cima
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <View>
          <Text style={styles.headerTitulo}>Fornos & Temporizador</Text>
          <Text style={styles.headerSubtitulo}>Controle de Fornadas</Text>
        </View>
        <MaterialIcons name="timer" size={34} color="#C67C4E" />
      </View>

      <TextInput
        placeholder="Nome da fornada (ex: Pão Francês)"
        value={nomeFornada}
        onChangeText={setNomeFornada}
        style={styles.input}
      />

      <View style={{ flexDirection: "row" }}>
        <TextInput
          placeholder="Minutos (ex: 0.5 ou 15)"
          value={minutos}
          onChangeText={setMinutos}
          keyboardType="numeric"
          style={[styles.input, { flex: 1, marginRight: 6 }]}
        />
        <TextInput
          placeholder="Segundos (ex: 10)"
          value={segundos}
          onChangeText={setSegundos}
          keyboardType="numeric"
          style={[styles.input, { flex: 1, marginLeft: 6 }]}
        />
      </View>

      <TouchableOpacity onPress={adicionarTimer} style={styles.botao}>
        <Text style={styles.textoBotao}>Iniciar Novo Temporizador</Text>
      </TouchableOpacity>

      <FlatList
        data={timers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.cardTitulo}>{item.nome}</Text>
              <Text style={{ fontSize: 28, fontWeight: "bold", color: "#C67C4E", marginTop: 4 }}>
                {formatarTempo(item.restante)}
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity onPress={() => alternarPausa(item.id)} style={{ marginRight: 15 }}>
                <MaterialIcons
                  name={item.ativo ? "pause-circle-filled" : "play-circle-filled"}
                  size={36}
                  color="#2F2D2C"
                />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => removerTimer(item.id)}>
                <MaterialIcons name="delete" size={30} color="#A52A2A" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}
