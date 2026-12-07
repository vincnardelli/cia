---
title: Come impara un GPT
slug: come-impara-gpt
modulo: 12
question: Come si passa da numeri a caso a un modello che scrive? E che cosa cambia con il fine-tuning?
ready: true
altezza: 820
---

Quattro schede, ognuna da far scorrere con **Avanti** o **Riproduci**. In **Un esercizio** una recensione del negozio diventa un esercizio: il modello legge l'inizio, dà una probabilità a ogni token, si scopre la parola che viene dopo, si misura l'errore e si correggono un po' i numeri. In **Il pre-training** lo stesso esercizio si ripete per centinaia di passi su un GPT minuscolo, allenato da zero sulle 594 recensioni: scegli un inizio di frase e guarda le probabilità e il testo che il modello scrive a ogni passo. In **Il fine-tuning** si riparte dal modello della lezione, che sa già la lingua, e si continua sulle recensioni scritte nella forma *Recensione: … Giudizio: …*: la curva dell'errore, e il modello prima e dopo. **Da GPT a ChatGPT** mette in fila le stesse fasi, in grande.

**Cosa guardare.** L'esercizio è sempre lo stesso: indovinare il token dopo, misurare l'errore, correggere. Una correzione cambia pochissimo; centinaia di correzioni portano da parole a caso a frasi da recensione. Il GPT della seconda scheda è minuscolo e impara in pochi secondi: i modelli veri fanno la stessa cosa con buona parte di Internet, per settimane, su migliaia di GPU. Il fine-tuning non ricomincia da capo: parte da quello che il modello sa già, e per questo bastano 415 esempi.
