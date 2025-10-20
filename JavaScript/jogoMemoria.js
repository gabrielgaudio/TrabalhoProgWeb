const tabuleiro = document.getElementById('tabuleiro');
const jogadasSpan = document.getElementById('jogadas');
const tempoSpan = document.getElementById('tempo');
const tamanhoSpan = document.getElementById('tamanho');
const modoSpan = document.getElementById('modo'); // Elemento para mostrar o modo
const verTrapacaBtn = document.getElementById('ver-trapaca');
const novoJogoBtn = document.getElementById('novo-jogo');

let cartas = []; 
let primeiraCarta = null;
let segundaCarta = null;
let travarTabuleiro = false; 
let jogadas = 0;
let paresEncontrados = 0;
let totalPares = 0;
let jogoIniciado = false; 


let segundos = 0; 
let idIntervalo = null;
let modoAtual = 'Classico'; // Padrão é 'Classico' ou 'Contra o Tempo'

const TEMPO_LIMITES = {
    '2': 20,
    '4': 50,  
    '6': 100, 
    '8': 160  
};

// Símbolos para as cartas (pode ser alterado facilmente)
const EMOJIS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛'];

function formatarTempo(totalSegundos) {
    const tempoAbsoluto = Math.abs(totalSegundos); 
    const minutos = Math.floor(tempoAbsoluto / 60);
    const segundosRestantes = tempoAbsoluto % 60;
    
    const minutosFormatados = String(minutos).padStart(2, '0');
    const segundosFormatados = String(segundosRestantes).padStart(2, '0');
    
    return `${minutosFormatados}:${segundosFormatados}`;
}

function iniciarCronometro() {
    if (idIntervalo !== null) {
        return; 
    }

    const isCountdown = modoAtual === 'Contra o Tempo';

    if (isCountdown) {
        idIntervalo = setInterval(() => {
            segundos--; 
            tempoSpan.textContent = formatarTempo(segundos);
            
            if (segundos <= 0) {
                pararCronometro(true);
            }
        }, 1000);
    } else {
        idIntervalo = setInterval(() => {
            segundos++;
            tempoSpan.textContent = formatarTempo(segundos);
        }, 1000);
    }

    console.log(`Timer iniciado em modo: ${modoAtual}`);
}


function pararCronometro(perdeuPorTempo = false) {
    clearInterval(idIntervalo);
    idIntervalo = null;
    
    if (perdeuPorTempo) {
        alert(`FIM DE JOGO! Você não conseguiu terminar a tempo (${formatarTempo(0)}). A partida conta como DERROTA.`);
        // adicionar a lógica para registrar a derrota no histórico**
    }
}

function resetarCronometro() {
    pararCronometro(false); 
    
    const tamanhoAtivo = document.querySelector('#seletor-tamanho button.ativo')?.dataset.tamanho || '4';

    if (modoAtual === 'Contra o Tempo') {
        segundos = TEMPO_LIMITES[tamanhoAtivo] || TEMPO_LIMITES['4']; 
        modoSpan.textContent = 'Contra o Tempo';
    } else {
        segundos = 0; 
        modoSpan.textContent = 'Clássico';
    }
    
    tempoSpan.textContent = formatarTempo(segundos);
    jogoIniciado = false; 
}

window.setModoJogo = function(novoModo) {
    if (novoModo === 'Classico' || novoModo === 'Contra o Tempo') {
        modoAtual = novoModo;
        // Reinicia o jogo para aplicar o novo modo
        const tamanhoAtivo = document.querySelector('#seletor-tamanho button.ativo')?.dataset.tamanho || '4';
        iniciarJogo(parseInt(tamanhoAtivo));
    } else {
        console.error("Modo de jogo inválido.");
    }
}



// LÓGICA PRINCIPAL DO JOGO
function embaralharCartas(tamanho) {
    totalPares = (tamanho * tamanho) / 2;
    const simbolosDoJogo = EMOJIS.slice(0, totalPares);
    const baralho = [...simbolosDoJogo, ...simbolosDoJogo]; 

    for (let i = baralho.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [baralho[i], baralho[j]] = [baralho[j], baralho[i]];
    }
    cartas = baralho;
}

window.iniciarJogo = function(tamanho) {
    jogadas = 0;
    paresEncontrados = 0;
    travarTabuleiro = false;
    primeiraCarta = null;
    segundaCarta = null;

    resetarCronometro();

    if (document.querySelector('.carta')) { 
        alert('Jogo reiniciado!');
    }

    jogadasSpan.textContent = '0';
    tamanhoSpan.textContent = `${tamanho}x${tamanho}`;

    embaralharCartas(tamanho);
    renderizarTabuleiro(tamanho); 
}


function verificarPar() {
    const ehPar = primeiraCarta.dataset.value === segundaCarta.dataset.value;

    if (ehPar) {
        desabilitarCartas();
    } else {
        desvirarCartas();
    }
}

function renderizarTabuleiro(tamanho) {
    tabuleiro.innerHTML = '';
    tabuleiro.style.gridTemplateColumns = `repeat(${tamanho}, 1fr)`;

    cartas.forEach((simbolo, index) => {
        const cartaDiv = document.createElement('div');
        cartaDiv.classList.add('carta');
        cartaDiv.dataset.index = index; 
        cartaDiv.dataset.value = simbolo; 
        cartaDiv.textContent = '?'; 
        cartaDiv.addEventListener('click', virarCarta); 
        tabuleiro.appendChild(cartaDiv);
    });
}

function virarCarta() {
    if (!jogoIniciado) {
        iniciarCronometro();
        jogoIniciado = true;
    }

    if (travarTabuleiro || this === primeiraCarta) return;

    this.classList.add('virada');
    this.textContent = this.dataset.value;

    if (!primeiraCarta) {
        primeiraCarta = this;
        return;
    }

    segundaCarta = this;
    travarTabuleiro = true;

    jogadas++;
    jogadasSpan.textContent = jogadas;

    verificarPar();
}

function desabilitarCartas() {
    primeiraCarta.removeEventListener('click', virarCarta);
    segundaCarta.removeEventListener('click', virarCarta);

    primeiraCarta.classList.add('par-correto');
    segundaCarta.classList.add('par-correto');
    
    paresEncontrados++;
    resetarTurno();
    verificarFimDeJogo();
}

function desvirarCartas() {
    primeiraCarta.classList.add('erro');
    segundaCarta.classList.add('erro');

    setTimeout(() => {
        primeiraCarta.classList.remove('virada', 'erro');
        segundaCarta.classList.remove('virada', 'erro');
        primeiraCarta.textContent = '?';
        segundaCarta.textContent = '?';
        resetarTurno();
    }, 1200);
}

function resetarTurno() {
    [primeiraCarta, segundaCarta, travarTabuleiro] = [null, null, false];
}

function verificarFimDeJogo() {
    if (paresEncontrados === totalPares) {
        pararCronometro(false);

        const tempoFinal = tempoSpan.textContent;
        const modo = modoSpan.textContent;

        setTimeout(() => {
            if (modo === 'Clássico') {
                alert(`🎉 VOCÊ VENCEU! 🎉\nModo: ${modo}\nJogadas: ${jogadas}\nTempo: ${tempoFinal} (Seu Score!)`);
            } else {
                alert(`🎉 VOCÊ VENCEU! 🎉\nModo: ${modo}\nVocê terminou antes do tempo! Tempo Restante: ${tempoFinal}`);
            }
            // **adicionar a lógica para registrar a vitória no histórico**
        }, 500);
    }
}

function ativarTrapaca() {
    const todasAsCartas = document.querySelectorAll('.carta');
    todasAsCartas.forEach(carta => {
        if (!carta.classList.contains('par-correto')) {
            carta.textContent = carta.dataset.value;
        }
    });
    setTimeout(() => {
        todasAsCartas.forEach(carta => {
            if (!carta.classList.contains('virada')) {
                carta.textContent = '?';
            }
        });
    }, 2000);
}


document.addEventListener('DOMContentLoaded', () => {
    const seletorTamanho = document.getElementById('controles-jogo'); 
    const primeiroBotaoTamanho = document.querySelector('#controles-jogo button[data-tamanho]');
    if (primeiroBotaoTamanho && !document.querySelector('#seletor-tamanho button.ativo')) {
        primeiroBotaoTamanho.classList.add('ativo');
    }
    iniciarJogo(4); 
});

verTrapacaBtn.addEventListener('click', ativarTrapaca);
novoJogoBtn.addEventListener('click', () => {
    const tamanhoAtivo = document.querySelector('#seletor-tamanho button.ativo')?.dataset.tamanho || '4';
    iniciarJogo(parseInt(tamanhoAtivo));
});

document.querySelectorAll('#seletor-tamanho button').forEach(button => {
    button.addEventListener('click', (e) => {
        const seletorTamanho = e.currentTarget.closest('#seletor-tamanho');
        if (seletorTamanho) {
             const botaoAtivo = seletorTamanho.querySelector('button.ativo');
             if (botaoAtivo) {
                 botaoAtivo.classList.remove('ativo');
             }
        }
        e.currentTarget.classList.add('ativo');
        
        iniciarJogo(parseInt(e.currentTarget.dataset.tamanho));
    });
});
botoesModo.forEach(button => {
        button.addEventListener('click', (e) => {
            // Remove 'ativo' de todos os botões de modo
            botoesModo.forEach(btn => btn.classList.remove('ativo'));
            
            // Adiciona 'ativo' apenas no botão clicado
            e.currentTarget.classList.add('ativo');
            
            // Define o novo modo e reinicia o jogo
            setModoJogo(e.currentTarget.dataset.modo);
        });
    });
