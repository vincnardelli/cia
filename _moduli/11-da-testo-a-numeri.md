---
layout: modulo
number: 11
title: Da testo a numeri
redirect_from:
  - /modulo/09-da-testo-a-numeri/
  - /modulo/10-da-testo-a-numeri/
sezione: 3
language: Python
idea: "Una macchina non legge: conta. Prima le parole, poi i token, i pezzi di parola con cui lavorano i modelli di linguaggio."
hours: 1
concepts_new: [bag of words, CountVectorizer, token, tokenizzatore]
concepts_required: [random forest, train/test, pandas, funzioni, Colab]
explorations: [tokenizzatore]
slides_pdf:
slides:
  - titolo: Lezione 13
    descr: La random forest rivista sui progetti; parole e token
    pdf: slide/lezione_13.pdf
codice:
  - titolo: lezione_13.ipynb
    descr: il codice della lezione 13, in Colab
    file: codice/13/lezione_13.ipynb
dati:
  - titolo: recensioni_negozio.csv
    descr: 594 recensioni di un negozio online, positive o negative
    file: dati/recensioni_negozio.csv
---

{% assign img = site.baseurl | append: "/assets/images/moduli/11/" %}

## Una macchina non legge: conta

Fin qui le macchine hanno imparato da colonne di numeri. Ma quasi tutto quello che un'azienda ha è **testo**: recensioni, email, reclami, chat, note. Per darlo a una random forest bisogna trasformarlo in numeri.

Il file `recensioni_negozio.csv` contiene 594 recensioni di un negozio online, il 57 % positive:

| testo | giudizio |
|---|---|
| Regalo di compleanno. Il caricabatterie è resistente. Spedizione rapida. Sono soddisfatta. | positiva |
| Qualità scadente. Si è rotta dopo una settimana. Soldi buttati. | negativa |
| Il mouse è bruttissimo. Consegna veloce. | negativa |

## Contare le parole

Il modo più semplice: una colonna per ogni parola, e in ogni cella quante volte compare. Si chiama **bag of words**, «sacco di parole»: l'ordine si perde, restano i conteggi.

| recensione | consegna | lenta | ottimo | prodotto | rotto | veloce |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Ottimo prodotto, consegna veloce. | 1 | 0 | 1 | 1 | 0 | 1 |
| Prodotto rotto. | 0 | 0 | 0 | 1 | 1 | 0 |
| Ottimo, consegna lenta. | 1 | 1 | 1 | 0 | 0 | 0 |

```python
from sklearn.feature_extraction.text import CountVectorizer

parole = CountVectorizer()
A_train = parole.fit_transform(X_train)     # il vocabolario si impara dal training
A_test = parole.transform(X_test)           # il test usa le stesse colonne

foresta = RandomForestClassifier(n_estimators=200, random_state=1).fit(A_train, y_train)
foresta.score(A_test, y_test)               # 0.983
```

Nelle recensioni del training ci sono 140 parole diverse, quindi 140 colonne, e sul test la foresta indovina il **98,3 %**. Ma una parola che nel training non c'è non ha una colonna. Su sedici recensioni scritte apposta con parole nuove (*ottimissimo*, *pessimissimo*, *perfeto*, *rotissimo*) la foresta dice «positiva» a tutte: per lei quelle righe sono quasi tutte zeri, e su una riga di zeri risponde con la classe più frequente.

## I token

Un modello di linguaggio non spezza il testo in parole, ma in **token**: pezzi di parola presi da un vocabolario fisso. Quello di GPT-4o ha circa 200.000 pezzi (il punto `·` è lo spazio):

![Una frase in italiano e in inglese divisa in token]({{ img }}token_frasi.png)

In inglese quasi ogni parola è un token; in italiano le parole si spezzano, perché il vocabolario è costruito sui testi più frequenti in rete. I modelli di linguaggio leggono e scrivono token: la lunghezza massima di una conversazione e il prezzo delle API si contano in token.

Una parola nuova spesso è fatta di pezzi già visti:

![Parole simili divise in token]({{ img }}token_parole.png)

*Ottimissimo* non è mai comparso, ma `·ott` sì (da *ottimo*) e `issimo` pure (da *bellissimo*). *Pessimissimo* invece comincia con `·pessim`, un pezzo mai visto.

```python
import tiktoken
gpt = tiktoken.get_encoding("o200k_base")       # il tokenizzatore di GPT-4o

def in_token(testo):
    return [gpt.decode([t]) for t in gpt.encode(" " + testo.lower())]

token = CountVectorizer(analyzer=in_token)       # una colonna per token
```

Il resto del codice è identico:

| | Colonne | Test (179 recensioni) | Parole nuove (16) |
|---|---:|---:|---:|
| parole | 140 | 98,3 % | 50 % |
| token | 200 | 100 % | **75 %** |

Con i token la foresta indovina tutte le recensioni positive nuove e metà delle negative. Sbaglia *delusissimo*, *orribilissimo*, *deludentissimo* e *pessimissimo*: nel training `issimo` compare soprattutto nelle recensioni positive, e il pezzo che conta non l'ha mai visto. I token danno alla foresta i pezzi, non il significato. Per capire che *pessimo* e *orribile* vogliono dire la stessa cosa serve un passo in più.

## Per approfondire

La foresta è nel [modulo 10](../10-random-forest/). Nel [modulo 12](../12-modello-di-linguaggio/) vediamo l'unica cosa che fa un modello di linguaggio: prevedere il prossimo token.
