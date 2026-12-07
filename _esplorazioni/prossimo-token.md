---
title: Il prossimo token
slug: prossimo-token
modulo: 12
question: Che cosa fa un GPT quando scrive? E perché risponde anche quando non sa?
ready: true
altezza: 1250
---

Quattro passi con Qwen3.5, il GPT piccolo della lezione 15. In **Il prossimo token** scegli un inizio di frase e premi **Avanti**: il testo diventa token, ogni token una riga di numeri, le righe passano per l'attenzione, e in fondo esce una probabilità per ogni token del vocabolario. In **Scrivere** fai avanzare il testo un token alla volta: puoi prendere sempre **il più probabile** oppure **sorteggiare**, e a ogni passo vedi le barre da cui è uscito il token. In **La temperatura** muovi il cursore e guardi le barre cambiare; accanto, testi scritti dal modello a quattro temperature. In **Non sa: completa** fai al modello domande su un negozio che non esiste, e le confronti con domande di cui ha letto la risposta tante volte.

**Cosa guardare.** Un GPT fa una cosa sola: dà una probabilità a ogni possibile prossimo token. Scrivere è ripetere quel passo: un token, poi di nuovo da capo. Con la temperatura bassa vincono quasi sempre i token più probabili; con quella alta hanno una possibilità anche gli improbabili, e il testo perde il filo. E il modello non cerca la risposta giusta: continua il testo. Del negozio inventato scrive l'anno di fondazione e il numero di telefono con lo stesso tono con cui scrive che la capitale d'Italia è Roma. Sono le **allucinazioni**.

Tutti i numeri della pagina sono usciti dal modello vero. Le probabilità sono state calcolate prima e salvate: per questo nella scheda *Scrivere* il sorteggio a volte pesca un token per cui non c'è un seguito, e la pagina lo dice.
