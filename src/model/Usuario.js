import axios from "axios";

export class Usuario {
  constructor(nome, email) {
    this.nome = nome;
    this.email = email;
  }

  static async all() {
    const resp = await axios.get("https://servidor/Usuarios");
    return resp.data.map((item) => {
      const obj = JSON.parse(item);
      return new Usuario(obj.nome, obj.email);
    });
  }
}
