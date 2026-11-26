
import axios from "axios"; //biblioteca que simula requisições
import { Usuario } from "../src/model/Usuario"; //importa a classe usuario, na qual será testada

jest.mock("axios"); //cria um servidor fake(mock) do axios para teste rodar offline

test("Teste 1: Retornando os usuários...", () => { //inicia o primeiro teste
  const usuario = new Usuario("Letícia", "leticia@paodoca.com"); //criação usuario fake
  const usuariosJSON = [JSON.stringify(usuario)]; //converte o user para texto json
  const resp = { data: usuariosJSON }; //resposta simulada do servidor

  axios.get.mockImplementation((url) => {
    if (url === "https://servidor/Usuarios") {
      return Promise.resolve(resp);
    } else {
      return Promise.resolve(null);
    }
  });

  return Usuario.all().then((data) => expect(data).toEqual([usuario])); //confere se o resultado bate com o usuario criado
});

test("Teste 2: Deve criar um usuário com nome e email corretamente", () => { //inicia o segundo teste
  const usuario = new Usuario("Letícia", "leticia@paodoca.com"); //cria um usuario de teste

  expect(usuario.nome).toBe("Letícia"); //confere se o nome foi armazenado corretamente
  expect(usuario.email).toBe("leticia@paodoca.com"); //confere se o email foi armazenado corretamente
});

// jest mock - cria um servidor falso, finge que acessou a url servidor/usuarios e recebeu um json falso.
// o primeiro teste verifica se a classe Usuario.all consegue ler os dados e transformar em objetos.
// o segundo teste verifica se a classe Usuario consegue criar um objeto com nome e email corretamente.
