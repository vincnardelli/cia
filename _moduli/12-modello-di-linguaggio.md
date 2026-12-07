---
layout: modulo
number: 12
title: Il modello di linguaggio
redirect_from:
  - /modulo/10-modello-di-linguaggio/
  - /modulo/11-modello-di-linguaggio/
sezione: 3
language: Python
idea: "Un GPT prevede il prossimo token. Lo impara indovinando la parola dopo su miliardi di frasi, scrive un token alla volta, e con il fine-tuning si adatta ai nostri testi."
hours: 2
concepts_new: [GPT, prossimo token, pre-training, parametri, temperatura, allucinazioni, fine-tuning]
concepts_required: [token, embeddings, BERT, attenzione, train/test, Colab]
explorations: [come-impara-gpt, prossimo-token]
slides_pdf:
slides:
  - titolo: Lezione 15
    descr: GPT, come impara, come scrive, come si adatta
    pdf: slide/lezione_15.pdf
codice:
  - titolo: lezione_15.ipynb
    descr: il codice della lezione 15, in Colab con la GPU
    file: codice/15/lezione_15.ipynb
---

{% assign img = site.baseurl | append: "/assets/images/moduli/12/" %}

## L'idea del modulo

Nel [modulo 11](../11-da-testo-a-numeri/) BERT imparava indovinando la parola **nascosta**: così impara a capire i testi. Un **GPT** ha lo stesso motore, token, una riga di numeri per token, attenzione, ma un esercizio diverso: indovina la parola **dopo**. Così impara a scrivere. Tre domande: come si allena, come scrive, come lo si adatta ai propri testi.

Gli esempi sono di Qwen3.5, un modello aperto uscito nel 2026, nella taglia più piccola (circa 750 milioni di numeri): in Colab gira sulla GPU gratuita.

## Il prossimo token

Un GPT fa una cosa sola: dato un testo, guarda le parole già scritte e dà una **probabilità** a ognuno dei token del suo vocabolario (qui 248.000). Per *Il mio ordine è arrivato in*:

| token | probabilità |
|---|---:|
| ritardo | 12,3 % |
| un | 6,2 % |
| *spazio* | 4,5 % |
| una | 4,0 % |
| tempo | 2,0 % |

Anche lo spazio è un token: di solito dopo viene un numero, come in *arrivato in 10 giorni*. Tutto il resto, scrivere e rispondere, viene da qui.

L'attenzione è quella del modulo 11: punteggi, pesi, media pesata. C'è una differenza sola. In BERT la parola nascosta guarda a sinistra e a destra; in GPT ogni token può guardare solo quelli che vengono **prima**. Per questo GPT sa scrivere: quando scrive, le parole dopo non esistono ancora.

## Come si allena

Come BERT, anche un GPT parte con numeri a caso e impara indovinando. La parola da indovinare è sempre quella dopo, e il modello può guardare solo le parole che vengono prima. Così ogni frase diventa tanti esercizi, e nessuno deve preparare le risposte: la risposta giusta è la parola che viene dopo nel testo.

| il modello ha letto | nel testo viene | probabilità che le dava |
|---|---|---:|
| Il | mio | 0,5 % |
| Il mio | ordine | 0,0 % |
| Il mio ordine | è | 23,5 % |
| Il mio ordine è | arrivato | 0,2 % |
| Il mio ordine è arrivato | in | 9,4 % |
| Il mio ordine è arrivato in | ritardo | 12,3 % |

A ogni esercizio il modello guarda quanta probabilità aveva dato alla parola giusta e, se era poca, corregge un po' tutti i suoi numeri. Ripetuto su miliardi di frasi, per settimane, su migliaia di GPU: è il **pre-training**. Si fa una volta sola, e lo fa chi costruisce il modello.

I numeri del modello si chiamano **parametri**: la tabella dei token più l'attenzione.

| modello | anno | parametri |
|---|---|---:|
| Qwen3.5 piccolo (il nostro) | 2026 | 0,8 miliardi |
| gpt-oss, il modello aperto di OpenAI | 2025 | 117 miliardi |
| Qwen3.5 grande | 2026 | 397 miliardi |
| Qwen3.8, il più grande | 2026 | 2.400 miliardi |
| ChatGPT, Claude, Gemini | 2026 | non dichiarati |

## Come scrive

Per scrivere, il modello sceglie un token, lo attacca in fondo al testo e ricomincia. Scegliendo ogni volta il più probabile: *Il mio ordine è arrivato in* → *ritardo* → *,* → *ma* → *non* → … fino a «Il mio ordine è arrivato in ritardo, ma non è stato il primo». Una frase in italiano corretto che nessuno ha mai scritto; e nessun ordine è mai arrivato.

Di solito il token non si prende sempre il più probabile: si **sorteggia**, con le probabilità come pesi. La **temperatura** regola il sorteggio. Bassa, vincono quasi sempre i token più probabili e il testo è prudente e ripetitivo; alta, hanno una possibilità anche quelli improbabili e il testo è vario, ma perde il filo. A 1,5 questo modello esce perfino dall'italiano: nel vocabolario ci sono tutte le lingue.

![Le probabilità del prossimo token a temperatura 0,5, 1 e 1,5]({{ img }}temperatura.png)

## Non sa: completa

Un modello di linguaggio non cerca la risposta giusta: continua il testo con parole plausibili. Quando la risposta giusta è anche la più plausibile, indovina: per *La capitale d'Italia si chiama* dà a *Roma* il 60,7 %. Ma *Milano* ha il 10,6 %: con il sorteggio, una volta su dieci scrive una capitale sbagliata, con la stessa sicurezza.

E quando non può sapere, risponde lo stesso. Di un negozio che abbiamo inventato noi, *Il negozio Rossi e Figli di Piacenza è stato fondato nel*, scrive «1997 da un gruppo di imprenditori che hanno deciso di aprire un negozio di abbigliamento e accessori per bambini». Sono le **allucinazioni**. I modelli grandi sbagliano molto meno, ma funzionano allo stesso modo.

## Il fine-tuning

Qwen3.5 sa l'italiano, ma non conosce il nostro negozio: se gli si chiede di continuare *Recensione:*, parla di libri. Il **fine-tuning** è continuare lo stesso allenamento, per poco tempo, sui propri testi: il modello non parte da numeri a caso, parte da quello che sa già.

Gli esempi sono le 415 recensioni del training del [modulo 11](../11-da-testo-a-numeri/), tutte nella stessa forma:

```
Recensione: Materiale scadente. Pacco arrivato integro. Soldi buttati.
Giudizio: negativa
```

Un minuto su un portatile. L'errore, cioè quanto il modello si sorprende davanti alla parola giusta, scende a ogni passo:

![L'errore durante il fine-tuning scende da 3,3 a 0,7]({{ img }}errore.png)

Dopo, alla stessa richiesta il modello risponde «Lo uso tutti i giorni. La tazza è resistente. La tazza è comoda. Giudizio: positiva»: ha imparato lo stile del negozio e la forma degli esempi, e il giudizio lo aggiunge da solo.

Quella forma serve anche a **classificare**: si scrive la recensione, ci si ferma dopo *Giudizio:* e si guarda il prossimo token. Per *Il pacco è arrivato in ritardo e la scatola era rotta* il modello dice *negativa* al 97,5 %. Sulle 16 recensioni con parole mai viste:

| | 16 recensioni nuove |
|---|---:|
| foresta sulle parole | 50 % |
| foresta sui token | 75 % |
| foresta sugli embeddings | 93,8 % |
| Qwen3.5 prima del fine-tuning | 0 % |
| Qwen3.5 dopo il fine-tuning | **93,8 %** |

Prima del fine-tuning il modello rispondeva con un voto, «4,5», mai con *positiva* o *negativa*. Dopo ne indovina 15 su 16, e tutte quelle del test.

Oggi di solito non si ritoccano tutti i numeri del modello: se ne aggiunge un piccolo gruppo e si allenano solo quelli. Qui un milione su 753 milioni, lo 0,14 %. Per questo basta un portatile, e il modello di partenza resta intatto.

In aula il fine-tuning si guarda nelle slide: il notebook usa il modello per prevedere e scrivere.

## Da GPT a ChatGPT

ChatGPT nasce nello stesso modo, in grande: un pre-training su una buona parte di Internet; poi un fine-tuning su milioni di conversazioni nella forma *Domanda: … Risposta: …*, lo stesso trucco di *Recensione: … Giudizio: …*; infine persone che leggono le risposte e dicono quali sono migliori. Quando gli si scrive, continua un testo che comincia con la domanda, un token alla volta.

## Per approfondire

I token, gli embeddings, BERT e l'attenzione sono nel [modulo 11](../11-da-testo-a-numeri/).
