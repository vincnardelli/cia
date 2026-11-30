---
title: Il tokenizzatore
slug: tokenizzatore
modulo: 11
question: Come diventa numeri un testo? E perché un modello di linguaggio non legge parole, ma token?
ready: true
altezza: 1150
---

Tre passi con le recensioni del negozio della lezione 13. In **Il tokenizzatore** scrivi quello che vuoi e guardi come lo spezza il tokenizzatore di GPT-4o: un colore per token, e con **Mostra i numeri** il numero che il modello vede davvero. A destra la stessa frase in italiano e in inglese. In **Da testo a numeri** le recensioni diventano righe di una tabella, una colonna per ogni parola o per ogni token del vocabolario: aggiungi una recensione tua e guarda quali parole non hanno una colonna. In **Parole o token?** le due foreste della lezione, quella sulle parole e quella sui token, giudicano la stessa recensione: clicca un pezzo per sapere in quante recensioni positive e negative l'hanno visto, e prova le sedici recensioni con parole nuove.

**Cosa guardare.** Una macchina non legge: conta. Con le parole, una parola mai vista sparisce; con i token, spesso si spezza in pezzi già visti, e la foresta indovina più recensioni nuove (75 % contro 50 %). Ma i pezzi non sono il significato: `issimo` nel training sta soprattutto nelle recensioni positive, e così *pessimissimo* diventa un complimento.
