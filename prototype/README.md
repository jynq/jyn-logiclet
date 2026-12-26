# Logiclet: prototyp

Kod do wglądu, nie wchodzi do aplikacji. Wybrany został układ A. Odpowiada na pytanie: jak ma wyglądać ekran codziennej łamigłówki?

Trzy układy na jednej stronie, przełączane żółtym paskiem na dole albo przez `?variant=A`, `B` lub `C`.

- A, Zeszyt: jedna kolumna na kartce w kratkę, linie kartki pokrywają się z planszą, reszta w oknie „Archiwum i seria”
- B, Panel: duża plansza, obok kalendarz, wyniki i skróty, na telefonie przyciski kierunków pod kciukiem
- C, Taśma dni: archiwum jest nawigacją, minione plansze leżą obok dzisiejszej

Bez instalacji: otwórz `logiclet-prototyp.html` dwuklikiem.

```bash
cd prototype
npm install
npm run dev
```

Obie gry działają naprawdę. Przycisk „Wynik” na żółtym pasku pokazuje ekran po ukończeniu bez przechodzenia planszy. Seria, statystyki i ukończone dni to dane przykładowe. Postęp znika po odświeżeniu, zapisuje się tylko motyw. Strzałki sterują grą, więc nie przełączają wariantów.
