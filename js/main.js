
import { imagensPlanetas } from "./mapaImg.js"

const inputId = document.getElementById("inputvalor");
const btnPesquisar = document.getElementById('btn-Enviar');
const btnLimpar = document.getElementById('btn-Limpar');
const content = document.getElementById('contentLocal');
const imgcharacter = document.getElementById('img');
const imgPlaneta = document.getElementById('imgPlaneta');
const checkbox = document.getElementsByName('filtro');
const grouplbl = document.getElementsByName('grouplbl');
const card = document.getElementById('card');
const localConteiner = document.getElementById('location')
const checks = [...checkbox];

async function fetchData(endpoint, id) {
  const res = await fetch(`https://rickandmortyapi.com/api/${endpoint}/${id}`);

  if (res.status === 404) {
    throw new Error(endpoint === "character" ? "Personagem não encontrado." : "Localização não encontrada.");
  }
  if (res.status === 500) {
    throw new Error("Erro interno do servidor .");
  }
  if (!res.ok) {
    throw new Error("Erro.");
  }
  return res.json();
}


function validar() {
  if (!inputId.value.trim()) {
    Swal.fire({
      icon: 'warning',
      title: 'Atenção',
      text: 'Preencha um valor.'
    });
    // alert('Preencher um valor');
    return false;
  }

  if (!checks.some(item => item.checked)) {
    Swal.fire({
      icon: 'warning',
      title: 'Atenção',
      text: 'Marque ao menos um filtro.'
    });
    //alert('Marque ao menos um filtro');
    return false;
  }
  return true;
}

function mostrarTela() {
  card.classList.remove("hidden");
  localConteiner.classList.remove("hidden");
}

function filtrar(dados) {
  const filtros = checks.filter((item) => item.checked).map((item) => item.id);
  const filtrado = {};

  filtros.forEach(key => {
    if (key in dados) {
      filtrado[key] = dados[key]
    }
  });
  return filtrado;
}

function tratarDados(filtrado, personagem) {

  return {
    ...filtrado,

    origin: filtrado.origin?.name,

    episode: filtrado.episode?.map(ep =>
      ep.split("/").pop()
    ),

    image: personagem.image
  }

}
function mostrarImagem(dados) {
  imgcharacter.src = dados.image || "";
}

function mostrarLocalizacao(local) {
  if (!local) {
    imgPlaneta.src = "";
    imgPlaneta.style.display = "none";
    content.textContent = "Origem desconhecida.";
    return;
  }

  let imagem = imagensPlanetas[local.name];

  // Se for qualquer variante de Earth, usa a imagem padrão
  if (local?.name?.includes("Earth ")) {
    imagem = imagensPlanetas["Earth (C-137)"];
  }

  if (imagem) {
    imgPlaneta.src = imagem;
    imgPlaneta.style.display = "block";
    content.textContent = "";
  } else {
    imgPlaneta.src = "";
    imgPlaneta.style.display = "none";
    content.textContent = `Sem imagem para este planeta`;
  }
}


function mostrarPersonagem(filtrado) {
  grouplbl.forEach((item) => {
    const key = item.id.replace('label', '').toLowerCase();
    if (key in filtrado) {
      item.textContent = `${key}: ${filtrado[key]}`;
    }
  });
}

function limparTela() {
  inputId.value = "";
  imgcharacter.src = "";
  imgPlaneta.src = "";
  imgPlaneta.style.display = "none";
  checks.forEach(item => item.checked = false);

  grouplbl.forEach(item => {
    item.textContent = "";
  });

  content.textContent = "";

  card.classList.add('hidden');
  localConteiner.classList.add('hidden');
}




btnLimpar.addEventListener('click', (event) => {
  event.preventDefault();
  limparTela();
});

btnPesquisar.addEventListener('click', async (event) => {
  event.preventDefault();
  if (!validar()) {
    return
  };
  try {
    const personagem = await fetchData("character", inputId.value);

    let local = null;

    if (personagem.origin.url) {
      const idLocation = personagem.origin.url.split("/").pop();
      local = await fetchData("location", idLocation);
    }

    const filtrado = filtrar(personagem);

    mostrarTela();
    const dados = tratarDados(filtrado, personagem);

    mostrarImagem(dados);
    mostrarLocalizacao(local);
    mostrarPersonagem(dados);


  } catch (err) {
    limparTela();
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: `${err.message}`,

    });

  }

});
