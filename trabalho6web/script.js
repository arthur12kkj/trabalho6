const form = document.getElementById('form-pedido');
const inputNome = document.getElementById('nome');
const inputTelefone = document.getElementById('telefone');
const selectLanche = document.getElementById('lanche');
const inputQuantidade = document.getElementById('quantidade');
const inputPimenta = document.getElementById('pimenta');
const spanValorPimenta = document.getElementById('valor-pimenta');
const inputHorario = document.getElementById('horario');
const textareaObservacoes = document.getElementById('observacoes');
const divMensagens = document.getElementById('mensagens');
const listaPedidos = document.getElementById('lista-pedidos');
const contadorEl = document.getElementById('contador');
const totalGeralEl = document.getElementById('total-geral');

const PIMENTA_INICIAL = inputPimenta.value;

function formatarMoeda(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

inputPimenta.addEventListener('input', function () {
  spanValorPimenta.textContent = inputPimenta.value;
});

function obterRadioMarcado(nomeGrupo) {
  const opcoes = document.querySelectorAll('input[name="' + nomeGrupo + '"]');
  for (const opcao of opcoes) {
    if (opcao.checked) {
      return opcao;
    }
  }
  return null;
}

function obterAdicionais() {
  const marcados = document.querySelectorAll('input[name="adicional"]:checked');
  const nomes = [];
  let soma = 0;

  marcados.forEach(function (item) {
    nomes.push(item.value);
    soma = soma + Number(item.dataset.preco);
  });

  return { nomes: nomes, soma: soma };
}

function limparFeedbackValidacao() {
  while (divMensagens.firstChild) {
    divMensagens.removeChild(divMensagens.firstChild);
  }

  const camposComErro = form.querySelectorAll('.erro');
  camposComErro.forEach(function (el) {
    el.classList.remove('erro');
  });
}

function adicionarMensagemErro(texto, elementoDestaque) {
  const p = document.createElement('p');
  p.textContent = texto;
  divMensagens.appendChild(p);

  if (elementoDestaque) {
    elementoDestaque.classList.add('erro');
  }
}

function atualizarResumo() {
  const cartoes = document.querySelectorAll('.card-pedido');
  let total = 0;

  cartoes.forEach(function (cartao) {
    total = total + Number(cartao.dataset.subtotal);
  });

  if (cartoes.length === 0) {
    contadorEl.textContent = 'Nenhum pedido registrado';
  } else {
    contadorEl.textContent = cartoes.length + ' pedido(s) registrado(s)';
  }

  totalGeralEl.textContent = 'Total geral: ' + formatarMoeda(total);
}

function criarCartaoPedido(dados) {
  const article = document.createElement('article');
  article.className = 'card-pedido';
  article.dataset.subtotal = String(dados.subtotal);

  const infoDiv = document.createElement('div');
  infoDiv.className = 'info-pedido';

  const h3 = document.createElement('h3');
  h3.textContent = dados.nome + ' — ' + dados.lanche + ' (' + dados.tamanho + ')';
  infoDiv.appendChild(h3);

  const pResumo = document.createElement('p');
  pResumo.textContent = 'Qtd: ' + dados.quantidade + ' | ' + dados.entrega + ' às ' + dados.horario;
  infoDiv.appendChild(pResumo);

  const pPimenta = document.createElement('p');
  pPimenta.textContent = 'Pimenta: ' + dados.pimenta + '/5';
  infoDiv.appendChild(pPimenta);

  // Aparece apenas se houver adicionais
  if (dados.adicionais.nomes.length > 0) {
    const ul = document.createElement('ul');
    dados.adicionais.nomes.forEach(function (nomeAdicional) {
      const li = document.createElement('li');
      li.textContent = nomeAdicional;
      ul.appendChild(li);
    });
    infoDiv.appendChild(ul);
  }

  // Aparece apenas se houver observações
  if (dados.observacoes.trim() !== '') {
    const pObs = document.createElement('p');
    pObs.textContent = 'Obs.: ' + dados.observacoes.trim();
    infoDiv.appendChild(pObs);
  }

  const pSubtotal = document.createElement('p');
  pSubtotal.className = 'subtotal';
  pSubtotal.textContent = 'Subtotal: ' + formatarMoeda(dados.subtotal);
  infoDiv.appendChild(pSubtotal);

  const botaoRemover = document.createElement('button');
  botaoRemover.type = 'button';
  botaoRemover.className = 'btn-remover';
  botaoRemover.textContent = 'Remover';

  botaoRemover.addEventListener('click', function () {
    article.remove();
    atualizarResumo();
  });

  article.appendChild(infoDiv);
  article.appendChild(botaoRemover);

  return article;
}

form.addEventListener('submit', function (event) {
  event.preventDefault();
  limparFeedbackValidacao();

  const nome = inputNome.value.trim();
  const telefone = inputTelefone.value.trim();
  const opcaoLanche = selectLanche.options[selectLanche.selectedIndex];
  const radioTamanho = obterRadioMarcado('tamanho');
  const quantidade = Number(inputQuantidade.value);
  const adicionais = obterAdicionais();
  const pimenta = inputPimenta.value;
  const radioEntrega = obterRadioMarcado('entrega');
  const horario = inputHorario.value;
  const observacoes = textareaObservacoes.value;

  let valido = true;

  if (nome === '') {
    adicionarMensagemErro('Informe o nome do cliente.', inputNome);
    valido = false;
  }

  if (!opcaoLanche || opcaoLanche.value === '') {
    adicionarMensagemErro('Selecione um lanche.', selectLanche);
    valido = false;
  }

  if (!radioTamanho) {
    const grupoTamanho = document.querySelector('input[name="tamanho"]').closest('.grupo-opcoes');
    adicionarMensagemErro('Escolha um tamanho (P, M ou G).', grupoTamanho);
    valido = false;
  }

  if (!radioEntrega) {
    const grupoEntrega = document.querySelector('input[name="entrega"]').closest('.grupo-opcoes');
    adicionarMensagemErro('Escolha o tipo de entrega.', grupoEntrega);
    valido = false;
  }

  if (horario === '') {
    adicionarMensagemErro('Informe o horário.', inputHorario);
    valido = false;
  }

  if (!valido) {
    return;
  }

  const precoLanche = Number(opcaoLanche.dataset.preco);
  const precoTamanho = Number(radioTamanho.dataset.preco);
  const qtdValida = quantidade >= 1 ? quantidade : 1;
  const subtotal = (precoLanche + precoTamanho + adicionais.soma) * qtdValida;

  const cartao = criarCartaoPedido({
    nome: nome,
    telefone: telefone,
    lanche: opcaoLanche.value,
    tamanho: radioTamanho.value,
    quantidade: qtdValida,
    adicionais: adicionais,
    pimenta: pimenta,
    entrega: radioEntrega.value,
    horario: horario,
    observacoes: observacoes,
    subtotal: subtotal
  });

  listaPedidos.appendChild(cartao);
  atualizarResumo();

  form.reset();
  spanValorPimenta.textContent = PIMENTA_INICIAL;
  inputNome.focus();
});

form.addEventListener('reset', function () {
  limparFeedbackValidacao();
  spanValorPimenta.textContent = PIMENTA_INICIAL;
});

atualizarResumo();