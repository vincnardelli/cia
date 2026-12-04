---
layout: modulo
number: 11
title: Da testo a numeri
redirect_from:
  - /modulo/09-da-testo-a-numeri/
  - /modulo/10-da-testo-a-numeri/
sezione: 3
language: Python
idea: "Una macchina non legge: conta. Prima le parole, poi i token, poi gli embeddings, in cui significati simili hanno numeri simili; l'attenzione dà a ogni parola il significato che ha nella sua frase."
hours: 3
concepts_new: [bag of words, CountVectorizer, token, tokenizzatore, embeddings, similarità, BERT, ricerca per significato, GPU, attenzione]
concepts_required: [random forest, train/test, pandas, funzioni, Colab]
explorations: [tokenizzatore]
slides_pdf:
slides:
  - titolo: Lezione 13
    descr: La random forest rivista sui progetti; parole e token
    pdf: slide/lezione_13.pdf
  - titolo: Lezione 14
    descr: Embeddings e attenzione
    pdf: slide/lezione_14.pdf
codice:
  - titolo: lezione_13.ipynb
    descr: il codice della lezione 13, in Colab
    file: codice/13/lezione_13.ipynb
  - titolo: lezione_14.ipynb
    descr: il codice della lezione 14, in Colab con la GPU
    file: codice/14/lezione_14.ipynb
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

## Gli embeddings

Un **embedding** è una lista di numeri che rappresenta il significato di un testo. La produce un modello già addestrato: gli si dà un testo, una parola o una recensione intera, e restituisce sempre lo stesso numero di numeri, qui 384. Nessuno dei 384 vuol dire qualcosa da solo: conta il confronto fra due liste. Testi con significato simile hanno numeri simili.

![I primi 40 numeri di pessimo, pessimissimo, orribile e tostapane: le prime tre strisce si somigliano]({{ img }}strisce.png)

*Pessimissimo* la lezione scorsa era una parola mai vista; qui ha quasi gli stessi numeri di *pessimo*. La **similarità** misura quanto due liste si somigliano: 1 per due testi identici, meno quando il significato si allontana.

```python
from sentence_transformers import SentenceTransformer, util

modello = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")
E = modello.encode(["pessimo", "orribile"])   # 2 testi, 384 numeri ciascuno
util.cos_sim(E[0], E[1])                       # 0.84
```

| parole | | similarità |
|---|---|---:|
| pessimo | pessimissimo | 0,95 |
| ottimo | eccellente | 0,95 |
| pessimo | orribile | 0,84 |
| ottimo | pessimo | 0,47 |
| ottimo | tostapane | 0,45 |

Schiacciati su due dimensioni con la PCA, i giudizi positivi, quelli negativi e i prodotti finiscono in tre zone diverse:

![Parole positive, negative e prodotti su un piano]({{ img }}mappa_parole.png)

Funziona allo stesso modo con le frasi. Quanto somigliano a *L'ordine è arrivato in ritardo*:

| frase | similarità | |
|---|---:|---|
| Il pacco è arrivato tardi. | 0,80 | stesso significato, altre parole |
| La consegna ha tardato molto. | 0,69 | stesso significato, altre parole |
| L'ordine è arrivato in anticipo. | 0,61 | stesso argomento, ma il contrario |
| L'ordine non è arrivato in ritardo. | 0,58 | stesso argomento, ma il contrario |
| La scrivania è in ordine. | 0,09 | un altro argomento |
| Il tostapane funziona bene. | 0,01 | un altro argomento |

Conta il significato, non le parole: *La scrivania è in ordine* contiene la parola *ordine*, ma è lontana. Il contrario resta a metà strada, perché parla della stessa cosa.

### Come fa: BERT

Da dove vengono quei numeri? Prendiamo **BERT**, un modello di linguaggio che ha letto miliardi di parole. Tre passi.

**1. Una tabella.** Dentro BERT c'è una tabella con una riga per ogni token: nella versione italiana, 32.102 righe da 768 numeri. Il tokenizzatore dice quale riga leggere: *ordine* è la riga 3558, *in* la 139, *ritardo* la 6341. *Pessimissimo* non ha una riga sua: sono tre pezzi, quindi tre righe. Il significato parte dai numeri della riga.

**2. La parola nascosta.** All'inizio i numeri della tabella sono a caso. Poi BERT si allena, miliardi di volte: in una frase vera si nasconde una parola, BERT prova a indovinarla e, se sbaglia, corregge un po' i suoi numeri. Nessuno gli spiega l'italiano. Ad allenamento finito, per *Il mio ___ è arrivato in ritardo* risponde *pacco* (38 %) e *ordine* (21 %); per *Il servizio è stato ___, lo consiglio a tutti* risponde *ottimo* (59 %), *eccellente* (18 %), *eccezionale*, *fantastico*, *perfetto*. Le parole che stanno bene nello stesso buco ricevono le stesse correzioni e finiscono con righe simili: le righe di *ottimo* e *eccellente* hanno similarità 0,58, quelle di *ottimo* e *scrivania* 0,08. Nessuno gli ha detto che sono sinonimi.

```python
from transformers import pipeline

indovina = pipeline("fill-mask", model="dbmdz/bert-base-italian-xxl-cased")
indovina("Il mio [MASK] è arrivato in ritardo.")     # pacco 0.38, ordine 0.21, ...
```

**3. Dai token alla frase.** Le righe dei token passano per l'**attenzione**, che adatta ogni riga alla frase in cui si trova (più sotto), e poi se ne fa la media: tante righe diventano una sola lista per tutto il testo. Il modello di embeddings che usiamo è un BERT piccolo, in 50 lingue, allenato ancora un po' perché frasi con lo stesso significato abbiano numeri vicini.

### Embeddings al posto dei token

Con gli embeddings al posto delle parole o dei token, la stessa foresta, sulla stessa divisione in training e test, riconosce quasi tutte le recensioni con parole mai viste. *Pessimissimo servizio* adesso è negativa: il modello sa che *pessimissimo* è vicino a *pessimo* anche se nelle nostre 594 recensioni non c'è. L'ha imparato prima, da milioni di frasi.

| | Colonne | Test | 16 recensioni nuove |
|---|---:|---:|---:|
| parole | 140 | 98,3 % | 50 % |
| token | 200 | 100 % | 75 % |
| embeddings | 384 | 98,9 % | **93,8 %** |

Con gli embeddings si cerca anche **per significato**: le recensioni più vicine a «il pacco è arrivato in ritardo» sono «Qualità pessima. Arrivato in ritardo. Sconsigliato.» (0,77) e altre due con la stessa lamentela. È il principio della ricerca nei documenti aziendali e degli assistenti che rispondono sui vostri file.

## Perché la GPU

Dentro un modello di embeddings, e dentro un modello di linguaggio, ci sono solo moltiplicazioni e somme, tantissime. Una CPU ha pochi calcolatori molto veloci che lavorano uno dopo l'altro; una **GPU** ne ha migliaia, semplici, che lavorano tutti insieme. In Colab si attiva da *Runtime → Cambia tipo di runtime → T4 GPU*; nel notebook lo stesso lavoro, quasi 12.000 recensioni, si misura sulla CPU e sulla GPU.

## L'attenzione

*Il mio ordine è arrivato in ritardo* e *Con questa scatola la scrivania è in ordine*: con un vettore per parola, i due *ordine* sarebbero lo stesso punto. I modelli di linguaggio risolvono con l'**attenzione**: ogni parola guarda le altre parole della frase e si sposta verso quelle che le somigliano. Sono tre passi:

1. **punteggi**: quanto ogni parola della frase somiglia a quella che stiamo guardando (si moltiplica a coppie e si somma, come `MATR.SOMMA.PRODOTTO` in Excel);
2. **pesi**: i punteggi diventano percentuali che sommano a 1;
3. **media pesata**: la nuova parola è la media delle parole della frase, ciascuna con il suo peso.

A mano, con parole fatte di due numeri inventati, quanto c'entrano con la spedizione e quanto con la casa:

```python
frase = ["ordine", "arrivato", "tardi"]
punteggi = vettori.loc[frase] @ vettori.loc["ordine"]  # 2     3     2,5
pesi = np.exp(punteggi) / np.exp(punteggi).sum()       # 19%   51%   31%
pesi @ vettori.loc[frase]                              # spedizione 2,3  casa 0,3
```

![L'attenzione a mano: ordine si sposta verso la spedizione o verso la casa]({{ img }}attenzione_mano.png)

In un modello vero (BERT, addestrato su testi italiani) il vettore di *ordine* dopo l'attenzione dipende davvero dalla frase: i tre *ordini* comprati si somigliano fra loro, i tre *in ordine* pure, fra i due gruppi molto meno. Nessuno ha detto al modello che *ordine* ha due significati.

![Il vettore di ordine in sei frasi]({{ img }}ordine_contesto.png)

Nei modelli veri i numeri per parola sono centinaia, i punteggi passano per trasformazioni che il modello impara dai dati, e l'attenzione si ripete 12 volte in BERT, più di 100 nei modelli grandi: è il **transformer**. Anche questi numeri si imparano allo stesso modo. BERT indovina la parola nascosta, e serve a capire i testi; GPT indovina la parola dopo, e serve a scriverli: è il modulo successivo.

## Per approfondire

La foresta è nel [modulo 10](../10-random-forest/). Nel [modulo 12](../12-modello-di-linguaggio/) l'ultimo passo: dal vettore dell'ultimo token alla probabilità del prossimo token, cioè come un modello di linguaggio scrive.
