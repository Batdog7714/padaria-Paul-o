/* =========================================================
   PADARIA DO PAULÃO — INTERATIVIDADE E LOJA VIRTUAL
   Todas as funcionalidades rodam localmente no navegador.
   ========================================================= */

// Função auxiliar para gerar ilustrações SVG leves e funcionais offline
function criarImagemProduto(corFundo, emoji, rotulo) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270">
      <rect width="360" height="270" fill="${corFundo}"/>
      <circle cx="180" cy="122" r="72" fill="#FFFFFF" fill-opacity="0.65"/>
      <text x="180" y="144" text-anchor="middle" font-size="68">${emoji}</text>
      <text x="180" y="232" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="#3E2212">${rotulo}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// Catálogo de produtos da Padaria do Paulão
const PRODUTOS = [
  {
    id: 1,
    nome: "Pão Francês Quentinho",
    categoria: "paes",
    nomeCategoria: "Pães",
    descricao: "Casquinha dourada e crocante, miolo leve e fofinho. Pacote com 6 unidades.",
    preco: 7.5,
    unidade: "pacote c/ 6 un.",
    imagem:"site gemini/imagens/PAO.jpg", //("#F5E2C8", "🥖", "Pão Francês")
  },
  {
    id: 2,
    nome: "Pão Italiano Artesanal",
    categoria: "paes",
    nomeCategoria: "Pães",
    descricao: "Fermentação natural de 18 horas, perfeito para bruschettas e sopas.",
    preco: 22.0,
    unidade: "unidade 500g",
    imagem: criarImagemProduto("#EDD4B4", "🍞", "Pão Italiano")
  },
  {
    id: 3,
    nome: "Croissant de Manteiga",
    categoria: "paes",
    nomeCategoria: "Pães",
    descricao: "Massa folhada artesanal feita com manteiga de primeira qualidade.",
    preco: 11.5,
    unidade: "unidade",
    imagem: criarImagemProduto("#F6E4C6", "🥐", "Croissant")
  },
  {
    id: 4,
    nome: "Bolo de Cenoura com Chocolate",
    categoria: "doces",
    nomeCategoria: "Doces & Bolos",
    descricao: "Bolo caseiro bem macio coberto com calda cremosa de chocolate meio amargo.",
    preco: 34.0,
    unidade: "bolo inteiro",
    imagem: criarImagemProduto("#F7DFC4", "🍰", "Bolo de Cenoura")
  },
  {
    id: 5,
    nome: "Sonho de Creme de Baunilha",
    categoria: "doces",
    nomeCategoria: "Doces & Bolos",
    descricao: "Massa leve polvilhada com açúcar e recheio generoso de creme artesanal.",
    preco: 9.0,
    unidade: "unidade",
    imagem: criarImagemProduto("#F9E5D8", "🍩", "Sonho de Creme")
  },
  {
    id: 6,
    nome: "Pão de Queijo Mineiro",
    categoria: "salgados",
    nomeCategoria: "Salgados",
    descricao: "Feito com queijo meia cura ralado na hora. Porção com 8 unidades.",
    preco: 18.0,
    unidade: "porção c/ 8 un.",
    imagem: criarImagemProduto("#F5E7C4", "🧀", "Pão de Queijo")
  },
  {
    id: 7,
    nome: "Coxinha de Frango c/ Catupiry",
    categoria: "salgados",
    nomeCategoria: "Salgados",
    descricao: "Massa de batata super cremosa, frango desfiado temperado e requeijão.",
    preco: 8.5,
    unidade: "unidade",
    imagem: criarImagemProduto("#F4DEC0", "🍗", "Coxinha Especial")
  },
  {
    id: 8,
    nome: "Café Coado Especial (500ml)",
    categoria: "cafeteria",
    nomeCategoria: "Cafeteria",
    descricao: "Grãos 100% arábica de torra média, coado na hora e enviado bem quentinho.",
    preco: 14.0,
    unidade: "garrafa 500ml",
    imagem: criarImagemProduto("#EBD9C8", "☕", "Café Especial")
  }
];

// Constantes de negócio da loja virtual
const VALOR_FRETE_PADRAO = 7.0;
const META_FRETE_GRATIS = 50.0;

// Estado da aplicação
let categoriaAtual = "todos";
let termoBusca = "";
let carrinho = [];

// Referências dos elementos do DOM
const navMenu = document.getElementById("nav-menu");
const btnMenuMobile = document.getElementById("btn-menu-mobile");
const btnFornada = document.getElementById("btn-fornada");
const mensagemFornada = document.getElementById("mensagem-fornada");

const listaProdutosEl = document.getElementById("lista-produtos");
const filtrosCategoriaEl = document.getElementById("filtros-categoria");
const campoBuscaEl = document.getElementById("busca-produto");

const btnAbrirCarrinho = document.getElementById("btn-abrir-carrinho");
const btnFecharCarrinho = document.getElementById("btn-fechar-carrinho");
const overlayCarrinho = document.getElementById("overlay-carrinho");
const modalCarrinho = document.getElementById("modal-carrinho");
const contadorCarrinhoEl = document.getElementById("contador-carrinho");
const itensCarrinhoEl = document.getElementById("itens-carrinho");
const subtotalEl = document.getElementById("subtotal-carrinho");
const valorFreteEl = document.getElementById("valor-frete");
const totalEl = document.getElementById("total-carrinho");
const textoFreteEl = document.getElementById("texto-frete");
const progressoFreteEl = document.getElementById("progresso-frete");
const btnFinalizarPedido = document.getElementById("btn-finalizar-pedido");
const btnLimparCarrinho = document.getElementById("btn-limpar-carrinho");
const feedbackPedidoEl = document.getElementById("feedback-pedido");

const inputConvidados = document.getElementById("input-convidados");
const selectTipoKit = document.getElementById("select-tipo-kit");
const btnCalcularKit = document.getElementById("btn-calcular-kit");
const resultadoKitEl = document.getElementById("resultado-kit");

const formContato = document.getElementById("form-contato");
const feedbackContatoEl = document.getElementById("feedback-contato");
const toastEl = document.getElementById("toast-notificacao");

let timerToast = null;

// Formata valores numéricos para Real Brasileiro (R$)
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Exibe notificação rápida na parte inferior da tela
function mostrarToast(mensagem) {
  toastEl.textContent = mensagem;
  toastEl.classList.remove("oculto");

  clearTimeout(timerToast);
  timerToast = setTimeout(() => {
    toastEl.classList.add("oculto");
  }, 2600);
}

/* =========================================================
   FUNCIONALIDADE 1: MENU MOBILE E AVISO DE FORNADA AO VIVO
   ========================================================= */
btnMenuMobile.addEventListener("click", () => {
  const estaAberto = navMenu.classList.toggle("ativo");
  btnMenuMobile.setAttribute("aria-expanded", String(estaAberto));
});

// Fecha o menu mobile ao clicar em qualquer link
navMenu.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("ativo");
    btnMenuMobile.setAttribute("aria-expanded", "false");
  });
});

// Exibe qual fornada está saindo com base no horário atual do navegador
const FORNADAS = [
  "🔥 Saindo agora: Pão Francês crocante e Pão de Queijo Mineiro!",
  "🥐 Próxima fornada em 10 min: Croissants de manteiga e Broa de Fubá!",
  "🍰 Fresquinho no balcão: Bolo de Cenoura com calda quente de chocolate!"
];
let indiceFornada = 0;

btnFornada.addEventListener("click", () => {
  const agora = new Date();
  const horaFormatada = agora.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });

  mensagemFornada.innerHTML = `
    <strong>Atualizado às ${horaFormatada}:</strong> ${FORNADAS[indiceFornada]}
  `;
  mensagemFornada.classList.remove("oculto");

  // Alterna a mensagem a cada clique
  indiceFornada = (indiceFornada + 1) % FORNADAS.length;
});

/* =========================================================
   FUNCIONALIDADE 2: CATÁLOGO COM FILTRO E BUSCA EM TEMPO REAL
   ========================================================= */
function renderizarProdutos() {
  const produtosFiltrados = PRODUTOS.filter((produto) => {
    const combinaCategoria =
      categoriaAtual === "todos" || produto.categoria === categoriaAtual;
    const combinaBusca =
      produto.nome.toLowerCase().includes(termoBusca) ||
      produto.descricao.toLowerCase().includes(termoBusca);

    return combinaCategoria && combinaBusca;
  });

  if (produtosFiltrados.length === 0) {
    listaProdutosEl.innerHTML = `
      <div class="mensagem-vazia">
        <p>Nenhum produto encontrado para essa busca. Tente outro termo ou categoria.</p>
      </div>
    `;
    return;
  }

  listaProdutosEl.innerHTML = produtosFiltrados
    .map(
      (produto) => `
      <article class="card-produto">
        <div class="produto-imagem-wrap">
          <img src="${produto.imagem}" alt="${produto.nome}">
          <span class="tag-categoria">${produto.nomeCategoria}</span>
        </div>
        <div class="produto-corpo">
          <h3>${produto.nome}</h3>
          <p class="produto-descricao">${produto.descricao}</p>
          <div class="produto-rodape">
            <div class="produto-preco">
              ${formatarMoeda(produto.preco)}
              <span class="produto-unidade">${produto.unidade}</span>
            </div>
            <button
              type="button"
              class="btn btn-primario btn-adicionar"
              data-id="${produto.id}"
            >
              + Adicionar
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// Clique nos botões de categoria
filtrosCategoriaEl.addEventListener("click", (evento) => {
  const botao = evento.target.closest(".btn-filtro");
  if (!botao) return;

  filtrosCategoriaEl
    .querySelectorAll(".btn-filtro")
    .forEach((b) => b.classList.remove("ativo"));

  botao.classList.add("ativo");
  categoriaAtual = botao.dataset.categoria;
  renderizarProdutos();
});

// Digitação na barra de pesquisa
campoBuscaEl.addEventListener("input", (evento) => {
  termoBusca = evento.target.value.trim().toLowerCase();
  renderizarProdutos();
});

// Delegação de evento para os botões "+ Adicionar" dos cards
listaProdutosEl.addEventListener("click", (evento) => {
  const botao = evento.target.closest(".btn-adicionar");
  if (!botao) return;

  const idProduto = Number(botao.dataset.id);
  const produto = PRODUTOS.find((item) => item.id === idProduto);
  if (produto) {
    adicionarAoCarrinho(produto);
  }
});

/* =========================================================
   FUNCIONALIDADE 3: CARRINHO DE COMPRAS INTERATIVO
   ========================================================= */
function abrirCarrinho() {
  overlayCarrinho.classList.remove("oculto");
  modalCarrinho.classList.add("aberto");
  modalCarrinho.setAttribute("aria-hidden", "false");
  feedbackPedidoEl.classList.add("oculto");
}

function fecharCarrinho() {
  overlayCarrinho.classList.add("oculto");
  modalCarrinho.classList.remove("aberto");
  modalCarrinho.setAttribute("aria-hidden", "true");
}

btnAbrirCarrinho.addEventListener("click", abrirCarrinho);
btnFecharCarrinho.addEventListener("click", fecharCarrinho);
overlayCarrinho.addEventListener("click", fecharCarrinho);

function adicionarAoCarrinho(item) {
  const existente = carrinho.find((prod) => prod.id === item.id);

  if (existente) {
    existente.quantidade += 1;
  } else {
    carrinho.push({
      id: item.id,
      nome: item.nome,
      preco: item.preco,
      quantidade: 1
    });
  }

  atualizarCarrinho();
  mostrarToast(`"${item.nome}" adicionado ao carrinho!`);
}

function alterarQuantidade(id, delta) {
  const item = carrinho.find((prod) => prod.id === id);
  if (!item) return;

  item.quantidade += delta;
  if (item.quantidade <= 0) {
    carrinho = carrinho.filter((prod) => prod.id !== id);
  }

  atualizarCarrinho();
}

function removerDoCarrinho(id) {
  carrinho = carrinho.filter((prod) => prod.id !== id);
  atualizarCarrinho();
}

function atualizarCarrinho() {
  // Atualiza contador total de unidades no ícone do topo
  const totalItens = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
  contadorCarrinhoEl.textContent = totalItens;

  // Renderiza os itens dentro da gaveta do carrinho
  if (carrinho.length === 0) {
    itensCarrinhoEl.innerHTML = `
      <div class="carrinho-vazio">
        <p>Seu carrinho está vazio.</p>
        <p>Escolha pães, bolos ou salgados na nossa loja virtual!</p>
      </div>
    `;
  } else {
    itensCarrinhoEl.innerHTML = carrinho
      .map(
        (item) => `
        <div class="item-carrinho">
          <div class="item-carrinho-info">
            <h4>${item.nome}</h4>
            <span>${formatarMoeda(item.preco)} x ${item.quantidade} = <strong>${formatarMoeda(item.preco * item.quantidade)}</strong></span>
          </div>
          <div class="controles-qtd">
            <button type="button" class="btn-qtd" data-acao="diminuir" data-id="${item.id}" aria-label="Diminuir quantidade">-</button>
            <span>${item.quantidade}</span>
            <button type="button" class="btn-qtd" data-acao="aumentar" data-id="${item.id}" aria-label="Aumentar quantidade">+</button>
            <button type="button" class="btn-remover" data-acao="remover" data-id="${item.id}" aria-label="Remover item">🗑️</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  // Cálculo do subtotal, frete e total
  const subtotal = carrinho.reduce(
    (soma, item) => soma + item.preco * item.quantidade,
    0
  );
  const frete = subtotal === 0 || subtotal >= META_FRETE_GRATIS ? 0 : VALOR_FRETE_PADRAO;
  const total = subtotal + frete;

  subtotalEl.textContent = formatarMoeda(subtotal);
  valorFreteEl.textContent = subtotal > 0 && frete === 0 ? "Grátis" : formatarMoeda(frete);
  totalEl.textContent = formatarMoeda(total);

  // Atualiza barra de progresso de frete grátis
  const percentual = Math.min((subtotal / META_FRETE_GRATIS) * 100, 100);
  progressoFreteEl.style.width = `${percentual}%`;

  if (subtotal >= META_FRETE_GRATIS) {
    textoFreteEl.innerHTML = "🎉 Parabéns! Você ganhou <strong>frete grátis</strong>!";
  } else {
    const falta = META_FRETE_GRATIS - subtotal;
    textoFreteEl.innerHTML = `Faltam <strong>${formatarMoeda(falta)}</strong> para você ganhar <strong>frete grátis</strong>!`;
  }
}

// Eventos dos botões +, - e remover dentro do carrinho
itensCarrinhoEl.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button");
  if (!botao) return;

  const id = Number(botao.dataset.id);
  const acao = botao.dataset.acao;

  if (acao === "aumentar") alterarQuantidade(id, 1);
  if (acao === "diminuir") alterarQuantidade(id, -1);
  if (acao === "remover") removerDoCarrinho(id);
});

// Esvaziar carrinho
btnLimparCarrinho.addEventListener("click", () => {
  if (carrinho.length === 0) return;
  carrinho = [];
  atualizarCarrinho();
  mostrarToast("Carrinho esvaziado.");
});

// Finalização simulada de pedido
btnFinalizarPedido.addEventListener("click", () => {
  if (carrinho.length === 0) {
    feedbackPedidoEl.className = "feedback-pedido feedback-erro";
    feedbackPedidoEl.textContent = "Adicione pelo menos um item antes de finalizar o pedido.";
    return;
  }

  const numeroPedido = Math.floor(1000 + Math.random() * 9000);
  const totalTexto = totalEl.textContent;

  carrinho = [];
  atualizarCarrinho();

  feedbackPedidoEl.className = "feedback-pedido feedback-sucesso";
  feedbackPedidoEl.textContent = `Pedido #${numeroPedido} confirmado (${totalTexto})! Já estamos separando tudo quentinho para você.`;
});

/* =========================================================
   FUNCIONALIDADE 4: SIMULADOR / CALCULADORA DE KIT FESTA
   ========================================================= */
const CONFIG_KITS = {
  cafe: {
    titulo: "Kit Café da Manhã",
    precoPorPessoa: 16,
    itens: (n) => [
      { nome: "Mini pães franceses / frios", qtd: `${n * 2} un.` },
      { nome: "Pães de queijo mineiros", qtd: `${n * 3} un.` },
      { nome: "Bolo caseiro fatiado", qtd: `${Math.ceil(n / 10)} bolo(s)` },
      { nome: "Café coado especial", qtd: `${Math.ceil(n * 0.2)} litro(s)` }
    ]
  },
  lanche: {
    titulo: "Kit Lanche da Tarde",
    precoPorPessoa: 22,
    itens: (n) => [
      { nome: "Mini salgados variados", qtd: `${n * 5} un.` },
      { nome: "Mini sanduíches naturais", qtd: `${n * 2} un.` },
      { nome: "Sonhos e doces caseiros", qtd: `${n * 2} un.` },
      { nome: "Suco natural ou café", qtd: `${Math.ceil(n * 0.3)} litro(s)` }
    ]
  },
  festa: {
    titulo: "Kit Festa Completa",
    precoPorPessoa: 32,
    itens: (n) => [
      { nome: "Salgadinhos sortidos (coxinha, esfiha, risoles)", qtd: `${n * 8} un.` },
      { nome: "Docinhos tradicionais", qtd: `${n * 4} un.` },
      { nome: "Bolo confeitado personalizado", qtd: `${(n * 0.1).toFixed(1)} kg` },
      { nome: "Pães de metro recheados", qtd: `${Math.ceil(n / 8)} un.` }
    ]
  }
};

function calcularKitFesta() {
  const convidados = Number(inputConvidados.value);
  const tipo = selectTipoKit.value;

  if (!Number.isInteger(convidados) || convidados < 5 || convidados > 200) {
    resultadoKitEl.innerHTML = `
      <h3>Atenção</h3>
      <p class="erro-campo">Informe uma quantidade válida entre 5 e 200 pessoas.</p>
    `;
    return;
  }

  const kit = CONFIG_KITS[tipo];
  const valorTotal = convidados * kit.precoPorPessoa;
  const listaItens = kit.itens(convidados);

  resultadoKitEl.innerHTML = `
    <h3>${kit.titulo} para ${convidados} pessoas</h3>
    <ul class="lista-itens-kit">
      ${listaItens
        .map((item) => `<li><span>${item.nome}</span><strong>${item.qtd}</strong></li>`)
        .join("")}
    </ul>
    <p class="total-kit">Total estimado: ${formatarMoeda(valorTotal)}</p>
    <button type="button" class="btn btn-primario" id="btn-adicionar-kit">
      Adicionar este Kit ao Carrinho
    </button>
  `;

  // Permite enviar o kit calculado diretamente para o carrinho
  document.getElementById("btn-adicionar-kit").addEventListener("click", () => {
    adicionarAoCarrinho({
      id: Number(`900${convidados}${tipo.length}`),
      nome: `${kit.titulo} (${convidados} pessoas)`,
      preco: valorTotal
    });
  });
}

btnCalcularKit.addEventListener("click", calcularKitFesta);

/* =========================================================
   FUNCIONALIDADE 5: FORMULÁRIO DE CONTATO COM VALIDAÇÃO
   ========================================================= */
formContato.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const campoNome = document.getElementById("nome");
  const campoEmail = document.getElementById("email");
  const campoTelefone = document.getElementById("telefone");
  const campoMensagem = document.getElementById("mensagem");

  const erroNome = document.getElementById("erro-nome");
  const erroEmail = document.getElementById("erro-email");
  const erroTelefone = document.getElementById("erro-telefone");
  const erroMensagem = document.getElementById("erro-mensagem");

  // Limpa estados de erro anteriores
  [campoNome, campoEmail, campoTelefone, campoMensagem].forEach((campo) =>
    campo.classList.remove("campo-invalido")
  );
  [erroNome, erroEmail, erroTelefone, erroMensagem].forEach(
    (el) => (el.textContent = "")
  );

  let formularioValido = true;

  // Validação do nome
  if (campoNome.value.trim().length < 3) {
    erroNome.textContent = "Digite seu nome completo (mínimo 3 caracteres).";
    campoNome.classList.add("campo-invalido");
    formularioValido = false;
  }

  // Validação de e-mail com expressão regular simples
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regexEmail.test(campoEmail.value.trim())) {
    erroEmail.textContent = "Informe um e-mail válido.";
    campoEmail.classList.add("campo-invalido");
    formularioValido = false;
  }

  // Validação de telefone (pelo menos 10 dígitos numéricos)
  const apenasNumeros = campoTelefone.value.replace(/\D/g, "");
  if (apenasNumeros.length < 10) {
    erroTelefone.textContent = "Informe um telefone com DDD (mínimo 10 dígitos).";
    campoTelefone.classList.add("campo-invalido");
    formularioValido = false;
  }

  // Validação da mensagem
  if (campoMensagem.value.trim().length < 10) {
    erroMensagem.textContent = "Escreva uma mensagem com pelo menos 10 caracteres.";
    campoMensagem.classList.add("campo-invalido");
    formularioValido = false;
  }

  if (!formularioValido) {
    feedbackContatoEl.className = "feedback-formulario feedback-erro";
    feedbackContatoEl.textContent = "Por favor, corrija os campos destacados acima.";
    return;
  }

  // Sucesso na validação
  feedbackContatoEl.className = "feedback-formulario feedback-sucesso";
  feedbackContatoEl.textContent = `Obrigado, ${campoNome.value.trim()}! Recebemos sua mensagem e responderemos em breve.`;
  formContato.reset();
});

/* =========================================================
   INICIALIZAÇÃO DO SITE
   ========================================================= */
renderizarProdutos();
atualizarCarrinho();
calcularKitFesta();