import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F1E7",
    padding: 20,
    paddingTop: 55,
  },
  topo: {
    alignItems: "center",
    marginBottom: 24,
    
  },
  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#2F2D2C",
    marginTop: 8,
  },
  subtitulo: {
    fontSize: 15,
    color: "#7A6A5E",
    marginTop: 4,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5D5C5",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
    color: "#2F2D2C",
  },
  botao: {
    backgroundColor: "#C67C4E",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  botaoSecundario: {
    backgroundColor: "#5C3A21",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  textoBotao: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EFE3D6",
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitulo: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2F2D2C",
  },
  cardTexto: {
    fontSize: 14,
    color: "#C67C4E",
    fontWeight: "600",
    marginTop: 2,
  },
    headerCard: {
    backgroundColor: "#2F2D2C",
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitulo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  headerSubtitulo: {
    fontSize: 13,
    color: "#E5D5C5",
    marginTop: 2,
  },

});
