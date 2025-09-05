(function(){
  const visor = document.getElementById('resultado');
  const teclas = document.querySelector('#calculadora .teclas');
  const operadores = new Set(['+','-','*','/']);
  let expr = '0';

  function atualizar(){ visor.textContent = expr; }
  function last(){ return expr[expr.length - 1] || ''; }
  function isDigit(ch){ return ch >= '0' && ch <= '9'; }

  function numeroAtualTemPonto(){
    for (let i = expr.length - 1; i >= 0; i--) {
      const ch = expr[i];
      if (operadores.has(ch)) return false;
      if (ch === '.') return true;
    }
    return false;
  }

  function limpar(){
    expr = '0';
    atualizar();
  }

  function deletar(){
    if (expr.length <= 1) {
      expr = '0';
    } else {
      expr = expr.slice(0, -1);
      if (expr === '' || expr === '-') expr = '0';
    }
    atualizar();
  }

  function inserir(ch){
    // números
    if (isDigit(ch)) {
      expr = (expr === '0') ? ch : expr + ch;
      atualizar();
      return;
    }

    // ponto decimal
    if (ch === '.') {
      if (!numeroAtualTemPonto()) {
        if (operadores.has(last()) || expr === '0' || expr.endsWith('-')) {
          expr += (expr === '0' || operadores.has(last())) ? '0.' : '.';
          if (expr === '-0') expr = '-0.';
        } else {
          expr += '.';
        }
        atualizar();
      }
      return;
    }

    // operadores
    if (operadores.has(ch)) {
      const l = last();

      // início: só permite "-" para começar número negativo
      if (expr === '0') {
        if (ch === '-') { expr = '-'; atualizar(); }
        return;
      }

      if (operadores.has(l)) {
        // permitir 5 * -3 (unário - após operador diferente de -)
        if (ch === '-' && l !== '-') {
          expr += '-';
        } else {
          // trocar operador anterior
          expr = expr.slice(0, -1) + ch;
        }
      } else {
        expr += ch;
      }
      atualizar();
      return;
    }

    if (ch === '=') calcular();
  }

  function apararFinal(){
    while (expr.length > 0 && (operadores.has(last()) || last() === '.')) {
      expr = expr.slice(0, -1);
    }
    if (expr === '' || expr === '-') expr = '0';
  }

  function sanitizada(s){
    // permite apenas dígitos, operadores, ponto e espaços
    return /^[\d+\-*/.\s]+$/.test(s);
  }

  function calcular(){
    apararFinal();
    if (!sanitizada(expr)) { visor.textContent = 'Erro'; expr = '0'; return; }
    try {
      const resultado = Function('"use strict";return (' + expr + ')')();
      if (typeof resultado === 'number' && Number.isFinite(resultado)) {
        expr = String(resultado);
      } else {
        visor.textContent = 'Erro'; expr = '0'; return;
      }
    } catch (e) {
      visor.textContent = 'Erro'; expr = '0'; return;
    }
    atualizar();
  }

  // clique nos botões
  teclas.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const act = btn.dataset.act;
    if (act === 'ac') { limpar(); return; }
    if (act === 'del') { deletar(); return; }

    const ch = btn.textContent.trim();
    if (ch === '=') { calcular(); return; }
    inserir(ch);
  });

  // suporte ao teclado
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'Enter') { e.preventDefault(); calcular(); return; }
    if (k === 'Backspace') { e.preventDefault(); deletar(); return; }
    if (k === 'Escape' || k === 'Delete') { e.preventDefault(); limpar(); return; }
    if (isDigit(k) || operadores.has(k) || k === '.') { e.preventDefault(); inserir(k); return; }
    if (k === '=') { e.preventDefault(); calcular(); return; }
  });

  atualizar(); // inicializa o visor
})();