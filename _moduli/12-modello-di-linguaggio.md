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
explorations: []
slides_pdf:
slides:
  - titolo: Lezione 15
    descr: GPT, come impara, come scrive, come si adatta
    pdf: slide/lezione_15.pdf
codice:
  - titolo: lezione_15.ipynb
    descr: il codice della lezione 15, in Colab con la GPU
    file: codice/15/lezione_15.ipynb
dati:
  - titolo: recensioni_negozio.csv
    descr: 594 recensioni di un negozio online, positive o negative
    file: dati/recensioni_negozio.csv
---

{% assign img = site.baseurl | append: "/assets/images/moduli/12/" %}

## L'idea del modulo

Nel [modulo 11](../11-da-testo-a-numeri/) BERT imparava indovinando la parola **nascosta**: così impara a capire i testi. Un **GPT** ha lo stesso motore, token, una riga di numeri per token, attenzione, ma un esercizio diverso: indovina la parola **dopo**. Così impara a scrivere. Tre domande: come si allena, come scrive, come lo si adatta ai propri testi.

Gli esempi sono di GePpeTto, un GPT italiano piccolo (109 milioni di numeri) che in Colab gira sulla GPU gratuita.

## Il prossimo token

Un GPT fa una cosa sola: dato un testo, guarda le parole già scritte e dà una **probabilità** a ognuno dei token del suo vocabolario (qui 30.000). Per *Il mio ordine è arrivato in*:

| token | probabilità |
|---|---:|
| ritardo | 19,7 % |
| tempo | 10,0 % |
| fretta | 4,1 % |
| un | 3,1 % |
| questo | 2,2 % |

Tutto il resto, scrivere e rispondere, viene da qui.

L'attenzione è quella del modulo 11: punteggi, pesi, media pesata. C'è una differenza sola. In BERT la parola nascosta guarda a sinistra e a destra; in GPT ogni token può guardare solo quelli che vengono **prima**. Per questo GPT sa scrivere: quando scrive, le parole dopo non esistono ancora.

## Come si allena

Come BERT, anche un GPT parte con numeri a caso e impara indovinando. La parola da indovinare è sempre quella dopo, e il modello può guardare solo le parole che vengono prima. Così ogni frase diventa tanti esercizi, e nessuno deve preparare le risposte: la risposta giusta è la parola che viene dopo nel testo.

| il modello ha letto | nel testo viene | probabilità che le dava |
|---|---|---:|
| Il | mio | 0,7 % |
| Il mio | ordine | 0,0 % |
| Il mio ordine | è | 9,6 % |
| Il mio ordine è | arrivato | 0,0 % |
| Il mio ordine è arrivato | in | 2,8 % |
| Il mio ordine è arrivato in | ritardo | 19,7 % |

A ogni esercizio il modello guarda quanta probabilità aveva dato alla parola giusta e, se era poca, corregge un po' tutti i suoi numeri. Ripetuto su miliardi di frasi, per settimane, su migliaia di GPU: è il **pre-training**. Si fa una volta sola, e lo fa chi costruisce il modello.

I numeri del modello si chiamano **parametri**: la tabella dei token più l'attenzione.

| modello | anno | parametri |
|---|---|---:|
| GePpeTto (il nostro) | 2020 | 109 milioni |
| GPT-2 | 2019 | 1,5 miliardi |
| GPT-3 | 2020 | 175 miliardi |
| i modelli di oggi | | non dichiarati |

## Come scrive

Per scrivere, il modello sceglie un token, lo attacca in fondo al testo e ricomincia. Scegliendo ogni volta il più probabile: *Il mio ordine è arrivato in* → *ritardo* → *,* → *ma* → *non* → … fino a «Il mio ordine è arrivato in ritardo, ma non ho potuto fare nulla per impedirmi di farlo». Una frase in italiano corretto che nessuno ha mai scritto; e nessun ordine è mai arrivato.

Di solito il token non si prende sempre il più probabile: si **sorteggia**, con le probabilità come pesi. La **temperatura** regola il sorteggio. Bassa, vincono quasi sempre i token più probabili e il testo è prudente e ripetitivo; alta, hanno una possibilità anche quelli improbabili e il testo è vario, ma perde il filo.

![Le probabilità del prossimo token a temperatura 0,5, 1 e 1,5]({{ img }}temperatura.png)

## Non sa: completa

Un modello di linguaggio non cerca la risposta giusta: continua il testo con parole plausibili. Per *La capitale d'Italia è*, GePpeTto dà a *Milano* il 2,9 % e a *Roma* l'1,6 %. Se il sorteggio pesca *Milano*, lo scrive con la stessa sicurezza con cui scriverebbe *Roma*. Sono le **allucinazioni**: il modello risponde sempre, anche quando non sa. I modelli grandi sbagliano molto meno, ma funzionano allo stesso modo.

## Il fine-tuning

GePpeTto sa l'italiano, ma non conosce il nostro negozio: se gli si chiede di continuare *Recensione:*, parla di libri. Il **fine-tuning** è continuare lo stesso allenamento, per poco tempo, sui propri testi: il modello non parte da numeri a caso, parte da quello che sa già.

Gli esempi sono le 415 recensioni del training, tutte nella stessa forma:

```
Recensione: Materiale scadente. Pacco arrivato integro. Soldi buttati.
Giudizio: negativa
```

```python
allenatore = Trainer(model=gpt, args=regole, train_dataset=dati,
                     data_collator=DataCollatorForLanguageModeling(tok, mlm=False))
allenatore.train()            # il fit della foresta
```

Quindici secondi sulla GPU. L'errore, cioè quanto il modello si sorprende davanti alla parola giusta, scende a ogni passo:

![L'errore durante il fine-tuning scende da 2,1 a 0,5]({{ img }}errore.png)

Dopo, alla stessa richiesta il modello risponde «Preso in offerta. La giacca è bellissima. Arrivato prima del previsto. Sono soddisfatto. Giudizio: positiva»: ha imparato lo stile del negozio e la forma degli esempi, e il giudizio lo aggiunge da solo.

Quella forma serve anche a **classificare**: si scrive la recensione, ci si ferma dopo *Giudizio:* e si guarda il prossimo token. Per *Il pacco è arrivato in ritardo e la scatola era rotta* il modello dice *negativa* all'83 %. Sul test indovina tutte le recensioni; sulle 16 con parole mai viste:

| | 16 recensioni nuove |
|---|---:|
| foresta sulle parole | 50 % |
| foresta sui token | 75 % |
| foresta sugli embeddings | **93,8 %** |
| GPT piccolo con il fine-tuning | 75 % |

È un modello piccolo, allenato per pochi secondi su 415 esempi: fa come la foresta sui token, meno degli embeddings. In Colab il numero può cambiare di poco.

Il fine-tuning cambia i numeri del modello. Dopo, per *Il mio ordine è arrivato in* la probabilità di *ritardo* passa dal 19,7 % al 99,9 %: il modello si è **specializzato**, e ha perso un po' della varietà di prima.

## Da GPT a ChatGPT

ChatGPT nasce nello stesso modo, in grande: un pre-training su una buona parte di Internet; poi un fine-tuning su milioni di conversazioni nella forma *Domanda: … Risposta: …*, lo stesso trucco di *Recensione: … Giudizio: …*; infine persone che leggono le risposte e dicono quali sono migliori. Quando gli si scrive, continua un testo che comincia con la domanda, un token alla volta.

## Per approfondire

I token, gli embeddings, BERT e l'attenzione sono nel [modulo 11](../11-da-testo-a-numeri/).
