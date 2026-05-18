// Array delle partite
let partite = [];

// Array della schedina
let schedina = [];

let totaleDisponibili = 0;

const lista = document.getElementById('lista-scommesse');
const contenitorePartite = document.getElementById('contenitore-partite');
const partiteDisponibili = document.getElementById('partite-disponibili');
const caricamento = document.getElementById('caricamento');
const schedinaVuota = document.getElementById('schedina-vuota');
const sezioneCalcolo = document.getElementById('sezione-calcolo');
const quotaTotaleHtml = document.getElementById('quota-totale');
const inputImporto = document.getElementById('input-importo');
const vincitaPotenzialeHtml = document.getElementById('vincita-potenziale');

function gestisciScommessa(partita, segno, quota) {
  const esistente = schedina.findIndex(item => item.partita === partita);

  if (esistente !== -1) {
    if (schedina[esistente].segno === segno) {
      schedina.splice(esistente, 1); 
    } else {
      schedina[esistente].segno = segno; 
      schedina[esistente].quota = quota; // Aggiorna la quota se cambia segno
    }
  } else {
    schedina.push({ partita: partita, segno: segno, quota: quota }); 
  }
  
  aggiornaInterfaccia();
}

function aggiornaInterfaccia() {
  lista.innerHTML = '';
  
  if (schedina.length === 0) {
    schedinaVuota.classList.remove('d-none');
    sezioneCalcolo.classList.add('d-none');
  } else {
    schedinaVuota.classList.add('d-none');
    sezioneCalcolo.classList.remove('d-none');
    
    schedina.forEach(item => {
      const li = document.createElement('li');
      li.className = "list-group-item bg-dark text-white d-flex justify-content-between align-items-center rounded my-1 border-0 p-2 position-relative";
      
      li.innerHTML = `
        <div class="d-flex flex-column text-start text-truncate" style="max-width: 65%;">
          <span class="small fw-bold text-truncate">${item.partita}</span>
          <span class="text-muted" style="font-size: 0.75rem;">Quota: ${item.quota.toFixed(2)}</span>
        </div>
        <div class="d-flex align-items-center gap-2">
          <span class="badge bg-warning text-dark fw-bold px-3 py-2">${item.segno}</span>
          <button class="btn btn-sm btn-outline-danger border-0 py-0 px-1 " 
                  onclick="rimuoviScommessa('${item.partita}')" 
                  title="Rimuovi scommessa">
            ✕
          </button>
        </div>
      `;
      lista.appendChild(li);
    });
  }

  const tuttiIBottoni = document.querySelectorAll('.btn-scommessa');
  tuttiIBottoni.forEach(bottone => {
    const nomePartita = bottone.getAttribute('data-partita');
    const segnoBottone = bottone.getAttribute('data-segno');
    const scommessaAttiva = schedina.find(item => item.partita === nomePartita && item.segno === segnoBottone);
    
    if (scommessaAttiva) {
      bottone.classList.remove('btn-dark');
      bottone.classList.add('btn-success');
    } else {
      bottone.classList.remove('btn-success');
      bottone.classList.add('btn-dark');
    }
  });

  calcolaVincita();
}

function rimuoviScommessa(partita) {
  const indice = schedina.findIndex(item => item.partita === partita);
  if (indice !== -1) {
    schedina.splice(indice, 1);
  }
  aggiornaInterfaccia();
}

// CALCOLO DELLA VINCITA
function calcolaVincita() {
  if (schedina.length === 0) {
    quotaTotaleHtml.innerText = "1.00";
    vincitaPotenzialeHtml.innerText = "0.00 €";
    return;
  }

  const moltiplicatoreTotale = schedina.reduce((acc, item) => acc * item.quota, 1);
  const importoPuntato = parseFloat(inputImporto.value) || 0;
  const vincitaPotenziale = importoPuntato * moltiplicatoreTotale;

  quotaTotaleHtml.innerText = moltiplicatoreTotale.toFixed(2);
  vincitaPotenzialeHtml.innerText = vincitaPotenziale.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}

// MOSTRA LE PARTITE
function mostraPartite() {
  contenitorePartite.innerHTML = '';
  
  if (partite.length === 0) {
    contenitorePartite.innerHTML = `<p class="text-muted text-center py-4">Nessun match in programma.</p>`;
    return;
  }

  partite.forEach(match => {
    const nomeCompleto = `${match.casa} - ${match.trasferta}`;

    const stemmaCasa = match.casaIcona ? `<img src="${match.casaIcona}" alt="${match.casa}" class="me-2" style="width: 24px; height: 24px; object-fit: contain;">` : '⚽ ';
    const stemmaTrasferta = match.trasfertaIcona ? `<img src="${match.trasfertaIcona}" alt="${match.trasferta}" class="ms-2" style="width: 24px; height: 24px; object-fit: contain;">` : ' ⚽';
    
    const cardHtml = `
      <div class="col-12 col-md-6 col-xl-4">
        <div class="bg-secondary p-3 rounded shadow text-center h-100 d-flex flex-column justify-content-between">
          <div>
            <!-- Info Match e Data -->
            <div class="d-flex justify-content-center gap-1 mb-3">
              <span class="badge bg-dark text-info">🗓️ ${match.data}</span>
            </div>
            
            <!-- Team Casa vs Team Trasferta -->
            <div class="d-flex align-items-center justify-content-center my-3 text-white">
              <div class="d-flex align-items-center justify-content-end w-50 text-truncate">
                <span class="fw-bold text-truncate" title="${match.casa}">${match.casa}</span>
                ${stemmaCasa}
              </div>
              
              <span class="mx-2 text-muted fw-bold small">VS</span>
              
              <div class="d-flex align-items-center justify-content-start w-50 text-truncate">
                ${stemmaTrasferta}
                <span class="fw-bold text-truncate" title="${match.trasferta}">${match.trasferta}</span>
              </div>
            </div>

            <!-- Dettagli -->
            <div class="mb-2" style="font-size: 0.8rem;">
              <span class="text-warning d-block text-truncate">🏆 <strong>${match.serie}</strong></span>
              <span class="text-light opacity-75 d-block text-truncate">📍 ${match.luogo}</span>
            </div>
          </div>

          <!-- Tasti Quote -->
          <div class="d-flex gap-2 mt-3">
            <button class="btn btn-dark w-100 btn-sm btn-scommessa" data-partita="${nomeCompleto}" data-segno="1" onclick="gestisciScommessa('${nomeCompleto}', '1', ${match.quote['1']})">1<br><small class="text-info">${match.quote['1']}</small></button>
            <button class="btn btn-dark w-100 btn-sm btn-scommessa" data-partita="${nomeCompleto}" data-segno="X" onclick="gestisciScommessa('${nomeCompleto}', 'X', ${match.quote['X']})">X<br><small class="text-info">${match.quote['X']}</small></button>
            <button class="btn btn-dark w-100 btn-sm btn-scommessa" data-partita="${nomeCompleto}" data-segno="2" onclick="gestisciScommessa('${nomeCompleto}', '2', ${match.quote['2']})">2<br><small class="text-info">${match.quote['2']}</small></button>
          </div>
        </div>
      </div>
    `;
    contenitorePartite.insertAdjacentHTML('beforeend', cardHtml);
  });
}

// API CONFIGURAZIONE
var myHeaders = new Headers();
myHeaders.append("X-Auth-Token", "f2c10a07b0094c6f8ef513168bc8a364");

var requestOptions = {
  method: 'GET',
  headers: myHeaders,
  mode: 'cors',
  redirect: 'follow'
};

// Data di oggi formato YYYY-MM-DD
const oggi = new Date();
const dataInizio = oggi.toISOString().split('T')[0];

// Data di fine +30 giorni
const limiteData = new Date();
limiteData.setDate(limiteData.getDate() + 10);
const dataFine = limiteData.toISOString().split('T')[0];

// Timestamp
const dataCorrente = oggi.getTime();

fetch(`https://corsproxy.io/?https://api.football-data.org/v4/matches?dateFrom=${dataInizio}&dateTo=${dataFine}`, requestOptions)
  .then(response => {
    if (!response.ok) throw new Error(`Errore HTTP: ${response.status}`);
    return response.json(); 
  })
  .then(result => {
    
    const matchFuturi = result.matches.filter(match => new Date(match.utcDate).getTime() > dataCorrente);
    matchFuturi.sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate))

    console.log(result);

    partite = matchFuturi.map(match => {
      const quota1 = (Math.random() * (3.0 - 1.2) + 1.2).toFixed(2);
      const quotaX = (Math.random() * (4.5 - 2.8) + 2.8).toFixed(2);
      const quota2 = (Math.random() * (5.0 - 1.5) + 1.5).toFixed(2);

      totaleDisponibili++;

      const opzioni = {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      };
      const dataFormattata = new Date(match.utcDate).toLocaleString('it-IT', opzioni);

      return {
        casa: match.homeTeam.name,
        casaIcona: match.homeTeam.crest,
        trasferta: match.awayTeam.name,
        trasfertaIcona: match.awayTeam.crest,
        serie: match.competition.name,
        data: dataFormattata,
        dataOriginale: match.utcDate,
        luogo: match.area.name,
        quote: {
          "1": parseFloat(quota1),
          "X": parseFloat(quotaX),
          "2": parseFloat(quota2)
        }
      };
    });

    partiteDisponibili.innerHTML = totaleDisponibili;
    caricamento.classList.add('d-none');
    mostraPartite();
    aggiornaInterfaccia();
  })
  .catch(error => {
    caricamento.classList.add('d-none');
    console.log('Errore API:', error);
    contenitorePartite.innerHTML = `<p style="color: crimson; text-align: center;">Errore di caricamento o limite di richieste API superato. <br> ${error}</p>`;
  });