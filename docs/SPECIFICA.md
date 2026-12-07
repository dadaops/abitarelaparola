# Specifica: sito «Abitare la parola»

Aggiornata il 7 dicembre 2026.

## Obiettivo
Raccontare la prima edizione e raccogliere i contatti di chi vuole partecipare alla prossima.
Si misura con `generate_lead` (lead_source `lista_interesse`) e con le righe di `interessati.csv` e della scheda «Interessati».

## Pagine
| Pagina | Contenuto |
|---|---|
| `/` | Il progetto, anteprima della prima edizione, voci, invito al prossimo appuntamento, FAQ, partner |
| `/edizione-2026/` | Racconto dei due giorni, relatori, galleria, restituzioni |
| `/iscrizione/` | Lista d'interesse (funnel completo pronto, spento) |
| `/privacy/` | Informativa e cookie |

## Decisioni prese
- Prossimo evento senza data né quota: solo lista d'interesse.
- Restituzioni pubblicate in brani brevi e senza nomi.

## Criteri di accettazione
- Se invio nome, cognome, email e consenso, vedo la conferma e la riga è salvata tra gli interessati, non tra le iscrizioni.
- Se le iscrizioni sono chiuse, il server rifiuta pagamento e domande.
- Se non accetto i cookie, Google Analytics non si carica.
- Le pagine non scorrono in orizzontale su uno schermo di 375 px.

## Da chiudere prima di pubblicare
- [ ] Dati del titolare nel sito: denominazione esatta, sede, codice fiscale e P.IVA (la quota 2026 aveva l'IVA).
- [ ] Liberatorie per le foto di persone riconoscibili (art. 96 L. 633/1941); altrimenti sostituire le foto.
- [ ] Confermare che si possono citare le restituzioni e pubblicare i dati del questionario.
- [ ] Confermare la conservazione dei contatti (proposta: fino a revoca, massimo 24 mesi) e la cancellazione periodica.
- [ ] Aggiornare `google-apps-script/Codice.gs` nel foglio: eseguire `configura` (crea la scheda «Interessati») e creare una
      nuova versione del deployment.
- [ ] Verificare che sul server non ci sia già un `.htaccess` con regole da conservare.

## Da valutare dopo
- Font ospitati sul sito invece che da Google Fonts.
- L'indirizzo di stato `api/iscrizione.php` mostra dettagli di configurazione: ridurlo o proteggerlo.
- La brochure pesa 43 MB: comprimerla.
- I video dell'evento nella cartella Drive non sono usati.
