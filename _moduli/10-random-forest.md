---
layout: modulo
number: 10
title: Random forest
redirect_from:
  - /modulo/08-random-forest/
  - /modulo/09-random-forest/
sezione: 2
language: Python
idea: "Tanti alberi diversi che fanno la media sbagliano meno di un albero solo."
hours: 1
concepts_new: [random forest, soglia di predict, confronto a parità di posti, importanza delle variabili, permutation_importance]
concepts_required: [albero di classificazione, train/test, overfitting, tabella di confusione, pandas, Colab]
explorations: [foresta]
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
  - titolo: sanita_riammissioni.csv
    descr: 2.800 pazienti dimessi, dal progetto 2
    file: materiale_progetti/sanita_riammissioni.csv
---

{% assign img = site.baseurl | append: "/assets/images/moduli/10/" %}

## Questa volta l'avete studiata prima voi

Nel progetto 2 la random forest era facoltativa e non l'avevamo vista a lezione: l'hanno provata tutti i gruppi che hanno consegnato. In aula abbiamo fatto il percorso al contrario: partendo dai vostri notebook abbiamo tenuto quello che funziona e sistemato sei equivoci, che quasi sempre ricorrevano in più gruppi.

Cosa andava già bene: foresta e albero confrontati sullo **stesso test** e con le **stesse colonne**; in diversi gruppi il confronto **a parità di posti**; e la leggibilità ben argomentata, perché l'albero si spiega a un responsabile e la foresta no.

## L'idea

Un albero solo dipende molto dai dati che ha visto. La **random forest** ne costruisce tanti (qui 200), diversi fra loro, e mette insieme le risposte. Le cose pescate a caso sono due:

1. le **righe**: ogni albero impara da un campione diverso del training;
2. le **colonne**: a ogni domanda l'albero può scegliere solo fra alcune colonne (in scikit-learn, la radice quadrata del numero di colonne).

Per un caso nuovo, scikit-learn fa la **media delle probabilità** dei 200 alberi; `predict` dice «si» quando la media supera il 50 %.

```python
from sklearn.ensemble import RandomForestClassifier

foresta = RandomForestClassifier(n_estimators=200, random_state=1)
foresta.fit(X_train, y_train)
foresta.score(X_test, y_test)               # accuracy sul test
foresta.predict_proba(X_test)[:, 1]         # probabilità di "si": la media dei 200 alberi
```

## Sei equivoci

**1. «Tanti alberi su campioni diversi».** È metà della foresta. Con le sole righe a caso, nel dataset delle visite ogni albero comincerebbe da `giorni_attesa`, la colonna di gran lunga migliore: 200 alberi quasi uguali fanno 200 volte lo stesso errore. Le colonne a caso costringono qualche albero ad arrangiarsi senza: alberi diversi, errori diversi, che nella media si compensano.

**2. «100 % sul training: overfitting?».** Ogni albero della foresta cresce senza limiti e impara a memoria il suo campione, quindi la foresta fa il 100 % sul training in tutti e otto i dataset del progetto. Non dice niente, né in bene né in male. L'albero senza limiti sul test crolla, la foresta no: si guarda il test.

| Dataset | Albero senza limiti, test | Albero scelto, test | Random forest, test |
|---|---:|---:|---:|
| Riammissioni | 76,9 % | 82,0 % | 82,5 % |
| Visite non disdette | 74,1 % | 81,7 % | 81,8 % |
| Insolvenze | 78,3 % | 81,5 % | 83,2 % |
| Chiusura conto | 78,1 % | 80,7 % | 83,4 % |
| Riacquisto | 79,0 % | 80,7 % | 85,7 % |
| Sinistri RC auto | 76,3 % | 83,1 % | 83,4 % |
| Consegne in ritardo | 81,2 % | 84,0 % | 85,6 % |
| Dimissioni | 79,0 % | 80,7 % | 83,3 % |

**3. «La foresta lascia sfuggire più casi».** Con `predict` succede in 7 dataset su 8. Ma non è il modello, è la soglia: la foresta fa una media, dà probabilità meno estreme e supera il 50 % più di rado, quindi segnala meno casi. L'azienda però non decide con il 50 %: ha un **numero di posti**. Si ordinano i casi per probabilità e si prendono i primi, con l'albero e con la foresta. Nel 20 % più a rischio la foresta trova più casi in **8 dataset su 8**.

![Casi sfuggiti con predict e casi trovati nel 20 % più a rischio]({{ img }}parita_posti.png)

```python
prob = pd.Series(foresta.predict_proba(X_test)[:, 1], index=X_test.index)
primi = prob.sort_values(ascending=False).head(168).index     # i 168 più a rischio
(y_test[primi] == "si").sum()                                  # quanti casi veri fra loro
```

**4. «Ecco il primo albero della foresta».** Disegnare `foresta.estimators_[0]` mostra un albero costruito apposta per essere diverso dagli altri: ha visto un campione del training e a ogni domanda poteva scegliere solo fra alcune colonne. Il terzo comincia da un'altra domanda, il centesimo da un'altra ancora. Nessuno decide da solo: è come spiegare un'elezione mostrando la scheda di un elettore. La foresta non si disegna.

**5. «L'importanza dice cosa conta».** Nel dataset delle visite abbiamo aggiunto una colonna di numeri estratti a caso. `feature_importances_` la mette terza su 28, sopra l'età: misura quanto una colonna serve a dividere il **training**, e una colonna con mille valori diversi offre mille soglie per ricordare i casi visti. `permutation_importance` mescola la colonna nel **test** e misura l'accuracy persa: la colonna a caso vale zero. In tutti e due i casi l'importanza dice quali colonne **usa il modello**, non quali **causano** il risultato.

![L'importanza con una colonna di numeri a caso]({{ img }}importanza_caso.png)

```python
from sklearn.inspection import permutation_importance
permutation_importance(foresta, X_test, y_test, random_state=1).importances_mean
```

**6. «La foresta guadagna 0,5 punti».** Con una divisione sola dei dati i numeri ballano. Sulle riammissioni, con `random_state=1`, la foresta guadagnava mezzo punto; ripetendo la divisione 20 volte vince tutte e 20, in media 83,8 % contro 81,7 %. E il confronto era sbilanciato: la profondità dell'albero scelta guardando il test, la foresta lasciata com'era.

![Albero e foresta su 20 divisioni diverse]({{ img }}rumore.png)

## Albero o foresta?

| | Albero | Random forest |
|---|---|---|
| Accuracy sul test | buona | di solito un po' meglio (0–5 punti negli 8 dataset) |
| Stabilità | cambia con i dati | cambia poco |
| Si spiega? | sì: si disegna, si applica a mano | no: 200 alberi che fanno la media |
| Si sceglie | `max_depth` | quasi niente: va bene così com'è |

Quando la decisione va **spiegata** (un credito rifiutato, un cliente escluso), l'albero. Quando conta **chi mettere in cima alla lista**, la foresta. In mezzo, come hanno proposto diversi gruppi: l'albero per capire, la foresta per ordinare.

## Per approfondire

- *An Introduction to Statistical Learning* (ISLR2), capitolo 8, gratuito su [statlearning.com](https://www.statlearning.com/).
- La [documentazione di scikit-learn](https://scikit-learn.org/stable/modules/ensemble.html#random-forests).

L'albero singolo e il perché del training e del test sono nel [modulo 8](../08-software-2-0/). Nella seconda parte della lezione 13 la stessa foresta classifica recensioni: è il [modulo 11](../11-da-testo-a-numeri/).
