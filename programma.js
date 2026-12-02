const indirizzoEventi =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRbnlexPtG0WoMabW_e6O23kK5rxyXZdpzYyG-X_XtDJq7cXPnK3WZv6a38-mElV7cMquQALbncgTXh/pub?gid=1683034867&single=true&output=csv";
const indirizzoSedi =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRbnlexPtG0WoMabW_e6O23kK5rxyXZdpzYyG-X_XtDJq7cXPnK3WZv6a38-mElV7cMquQALbncgTXh/pub?gid=255424271&single=true&output=csv";

const stato = document.getElementById("stato-programma");
const elenco = document.getElementById("elenco-eventi");

function formattaData(dataIso) {
  const data = new Date(dataIso + "T12:00:00");
  if (isNaN(data)) {
    return dataIso;
  }
  const testo = data.toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
  return testo.charAt(0).toUpperCase() + testo.slice(1);
}

function creaElemento(tag, classe, testo) {
  const elemento = document.createElement(tag);
  if (classe) {
    elemento.className = classe;
  }
  if (testo) {
    elemento.textContent = testo;
  }
  return elemento;
}

async function leggiCsv(indirizzo, campiRichiesti) {
  const risposta = await fetch(indirizzo);
  if (!risposta.ok) {
    throw new Error("Impossibile leggere " + indirizzo);
  }

  const testo = await risposta.text();
  const risultato = Papa.parse(testo, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (nome) => nome.trim()
  });

  const campi = risultato.meta.fields || [];
  campiRichiesti.forEach((campo) => {
    if (!campi.includes(campo)) {
      throw new Error("Campo mancante nei dati: " + campo);
    }
  });

  return risultato.data;
}

function creaScheda(evento, sedi) {
  // Nel CSV ogni valore è testo: confronto id e sede_id come testo
  const sede = sedi.find(
    (s) => String(s.id).trim() === String(evento.sede_id).trim()
  );
  const nomeSede = sede ? sede.nome : "Sede da definire";

  const scheda = creaElemento("article", "event-card");

  const immagine = document.createElement("img");
  immagine.src = evento.immagine;
  immagine.alt = evento.immagine_alt;
  immagine.width = 900;
  immagine.height = 600;

  const corpo = creaElemento("div", "event-body");
  corpo.append(
    creaElemento(
      "p",
      "event-meta",
      formattaData(evento.data) + " · " + evento.orario + " · " + evento.categoria
    ),
    creaElemento("h3", "", evento.titolo),
    creaElemento("p", "", evento.descrizione)
  );

  const luogo = creaElemento("p", "event-place");
  luogo.append(creaElemento("strong", "", "Sede:"), " " + nomeSede);
  corpo.append(luogo);

  scheda.append(immagine, corpo);
  return scheda;
}

async function caricaProgramma() {
  try {
    const eventi = await leggiCsv(indirizzoEventi, ["id", "titolo", "sede_id"]);
    const sedi = await leggiCsv(indirizzoSedi, ["id", "nome"]);

    if (eventi.length === 0) {
      stato.textContent = "Nessun evento in programma.";
      return;
    }

    eventi.forEach((evento) => {
      elenco.append(creaScheda(evento, sedi));
    });
    stato.hidden = true;
  } catch (errore) {
    console.error(errore);
    elenco.replaceChildren();
    stato.textContent = "Il programma non è disponibile. Riprova più tardi.";
  }
}

caricaProgramma();