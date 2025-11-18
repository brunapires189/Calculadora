document.addEventListener("DOMContentLoaded", () => {
  const visor = document.getElementById("visor");
  const botoes = document.querySelectorAll(".btn-calc");
  const btnIgual = document.getElementById("btn-igual");
  const btnLimpar = document.getElementById("btn-limpar");
  const btnToggleLog = document.getElementById("btn-toggle-log");
  const btnApagar = document.getElementById("btn-apagar");

  botoes.forEach((btn) => {
    btn.addEventListener("click", () => {
      adicionarAoVisor(btn.value);
    });
  });

  btnLimpar.addEventListener("click", limparVisor);

  if (btnApagar) {
    btnApagar.addEventListener("click", () => {
      visor.value = visor.value.slice(0, -1);
    });
  }

  btnIgual.addEventListener("click", calcular);

  btnToggleLog.addEventListener("click", toggleLog);
});

function adicionarAoVisor(valor) {
  const visor = document.getElementById("visor");
  // Evita múltiplos pontos decimais no mesmo número
  if (valor === "." && visor.value.slice(-1) === ".") return;

  visor.value += valor;
}

function limparVisor() {
  document.getElementById("visor").value = "";
}

function tokenizar(expression) {
  const regex = /(\d+\.?\d*|\.\d+|[+\-*/()])/g;
  const tokens = expression.match(regex);
  if (!tokens) throw new Error("Expressão vazia ou inválida");
  return tokens;
}

function infixToRpn(tokens) {
  const filaSaida = [];
  const pilhaOperadores = [];

  const precedencia = {
    "*": 2,
    "/": 2,
    "+": 1,
    "-": 1,
  };

  const isOperador = (t) => ["+", "-", "*", "/"].includes(t);
  const isNumero = (t) => !isNaN(parseFloat(t));

  tokens.forEach((token) => {
    if (isNumero(token)) {
      filaSaida.push(token);
    } else if (isOperador(token)) {
      while (
        pilhaOperadores.length > 0 &&
        isOperador(pilhaOperadores[pilhaOperadores.length - 1]) &&
        precedencia[pilhaOperadores[pilhaOperadores.length - 1]] >=
          precedencia[token]
      ) {
        filaSaida.push(pilhaOperadores.pop());
      }
      pilhaOperadores.push(token);
    } else if (token === "(") {
      pilhaOperadores.push(token);
    } else if (token === ")") {
      while (
        pilhaOperadores.length > 0 &&
        pilhaOperadores[pilhaOperadores.length - 1] !== "("
      ) {
        filaSaida.push(pilhaOperadores.pop());
      }
      pilhaOperadores.pop(); // Remove o '('
    }
  });

  while (pilhaOperadores.length > 0) {
    filaSaida.push(pilhaOperadores.pop());
  }

  return filaSaida;
}

function avaliarRpn(rpnTokens) {
  const pilha = [];

  rpnTokens.forEach((token) => {
    if (!isNaN(parseFloat(token))) {
      pilha.push(parseFloat(token));
    } else {
      const b = pilha.pop();
      const a = pilha.pop();

      switch (token) {
        case "+":
          pilha.push(a + b);
          break;
        case "-":
          pilha.push(a - b);
          break;
        case "*":
          pilha.push(a * b);
          break;
        case "/":
          if (b === 0) throw new Error("Divisão por zero");
          pilha.push(a / b);
          break;
      }
    }
  });

  return pilha[0];
}

function calcular() {
  const visor = document.getElementById("visor");
  const expressaoOriginal = visor.value;

  if (!expressaoOriginal) return;

  try {
    const tokens = tokenizar(expressaoOriginal);
    const rpn = infixToRpn(tokens);
    const resultado = avaliarRpn(rpn);

    visor.value = resultado;

    salvarNoLog(expressaoOriginal, resultado);
  } catch (error) {
    console.error(error);
    visor.value = "Erro";
    setTimeout(() => (visor.value = ""), 2000);
  }
}

function salvarNoLog(expressao, resultado) {
  const agora = new Date();
  const dataHora = `[${agora.toLocaleDateString()} ${agora.toLocaleTimeString()}]`;
  const entrada = `${dataHora} ${expressao} = ${resultado}`;

  let logs = JSON.parse(localStorage.getItem("calculadora_logs")) || [];

  logs.unshift(entrada);
  if (logs.length > 20) logs.pop();

  localStorage.setItem("calculadora_logs", JSON.stringify(logs));

  const logContainer = document.getElementById("log-container");
  if (logContainer.style.display === "block") {
    carregarLogs();
  }
}

function toggleLog() {
  const container = document.getElementById("log-container");
  const btn = document.getElementById("btn-toggle-log");

  if (container.style.display === "none") {
    container.style.display = "block";
    btn.innerText = "Esconder Histórico";
    carregarLogs();
  } else {
    container.style.display = "none";
    btn.innerText = "Ver Histórico";
  }
}

function carregarLogs() {
  const lista = document.getElementById("log-lista");
  const logs = JSON.parse(localStorage.getItem("calculadora_logs")) || [];

  lista.innerHTML = "";

  logs.forEach((log) => {
    const li = document.createElement("li");
    li.innerText = log;
    lista.appendChild(li);
  });
}
