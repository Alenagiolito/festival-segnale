# Scheda dati — Segnale

Il Programma del sito è generato da due schede di un foglio Google pubblicato sul web in formato CSV: `eventi` e `sedi`. Le copie dei dati in formato JSON (`dati/eventi.json`, `dati/sedi.json`) e CSV (`dati/eventi.csv`, `dati/sedi.csv`) restano nella repository, ma la pagina non le legge più.

## 1. Entità

- **Evento**: un appuntamento del festival (per esempio «Lettere in movimento»).
- **Sede**: un luogo in cui si svolgono gli eventi (per esempio «Officina Nord — Sede centrale»).

## 2. Campi

Nel foglio e nel CSV pubblicato ogni valore arriva alla pagina come testo, anche `id` e `sede_id`: il codice li confronta come testo.

### Sede

| Campo | Tipo | Esempio |
| --- | --- | --- |
| id | numero (nel CSV arriva come testo) | 1 |
| nome | testo | Officina Nord — Sede centrale |
| indirizzo | testo | Corso Duca degli Abruzzi 24, Torino |

### Evento

| Campo | Tipo | Esempio |
| --- | --- | --- |
| id | numero (nel CSV arriva come testo) | 1 |
| titolo | testo | Lettere in movimento |
| data | testo (AAAA-MM-GG) | 2026-06-12 |
| orario | testo | 10:00 |
| categoria | testo | Incontro |
| descrizione | testo | Come cambia un messaggio quando cambiano le lettere? Un incontro su tipografia, ritmo e comunicazione visiva. |
| immagine | testo (percorso del file) | assets/lettere-in-movimento.svg |
| immagine_alt | testo | Lettere geometriche disposte su una griglia |
| sede_id | numero (nel CSV arriva come testo), riferimento alla sede | 1 |

## 3. Chiavi

- **Chiave primaria**: `id` in entrambe le entità. È un numero, univoco nell'entità e stabile: non cambia anche se un evento o una sede viene modificato.
- **Chiave esterna**: `sede_id`, dentro Evento, contiene l'`id` della sede.

## 4. Relazione

Una sede può ospitare più eventi; ogni evento si svolge in una sede. `Evento.sede_id` fa riferimento a `Sede.id`.

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita
    SEDE {
        int id PK
        string nome
        string indirizzo
    }
    EVENTO {
        int id PK
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        int sede_id FK
    }
```

## 5. Quantità

Sei eventi e tre sedi.

## 6. Chi aggiorna i dati e come

I dati stanno nel foglio Google «Segnale — dati», nelle schede `eventi` e `sedi`. Chi ha accesso al foglio modifica una cella; non servono commit, push o la repository. Il foglio pubblicato si aggiorna dopo pochi secondi e il sito legge il CSV aggiornato: la modifica può comparire dopo alcuni minuti, perché il browser tiene una copia temporanea. Il foglio è pubblicato sul web: chiunque abbia l'indirizzo può leggere i dati, ma solo chi ha accesso al foglio può modificarli. Per questo contiene solo dati del festival immaginario, adatti a un cartellone.

## 7. Che cosa mostra la pagina

La pagina Programma legge i due indirizzi CSV pubblicati e mostra una scheda per ogni evento, con titolo, immagine, giorno, orario, categoria, descrizione e il nome della sede, preso dalla scheda `sedi` tramite `sede_id`. Se i dati stanno caricando, non ci sono eventi o un indirizzo non risponde, mostra un messaggio. Se la sede di un evento non esiste, l'evento compare con «Sede da definire».