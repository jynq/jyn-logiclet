# Logiclet: plan

Data: 26.12.2026. Status: wersja A zbudowana lokalnie (etapy 1-7), przed publikacją.

Folder i przyszłe repo: `jyn-logiclet`, adres: `logiclet.jyn.com.pl`. Seed dnia widać w oknie „Jak grać”, jako smaczek dla technicznych gości.

## Cel

Aplikacja do portfolio, na którą się wraca. Jedna plansza dziennie, zero backendu, wynik do wklejenia na czacie. Rekruter ma w minutę zobaczyć działającą grę, bez czekania do północy.

## Zakres MVP

| Obszar     | Co wchodzi                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| Labirynt   | 10×10, trzy klucze w dowolnej kolejności, potem wyjście. Wynik: liczba kroków wobec najkrótszej drogi        |
| Nonogram   | 10×10, rozwiązywalny samą logiką. Wynik: czas i poprawki                                                     |
| Sterowanie | strzałki i WASD, Z cofa, R od nowa, H podpowiedź, spacja i X w nonogramie, gesty na telefonie                |
| Wynik      | „Kopiuj wynik”: tekst z emoji, bez spoilerów                                                                 |
| Archiwum   | wczorajsza, losowa, kalendarz. Zawsze jako trening                                                           |
| Stan       | seria, historia dni, statystyki, niedokończona plansza                                                       |
| Wygląd     | jasny i ciemny motyw (ikona słońca lub księżyca), PL i EN, logo Logicleta i `<JYN/>` z linkiem do jyn.com.pl |
| PWA        | instalacja i gra offline                                                                                     |

Poza MVP: konta, ranking, powiadomienia, inne rozmiary plansz, edytor.

## Zasady gry

- Dzień liczy się według lokalnej daty gracza. Plansza zmienia się o jego północy, a wszyscy z tą samą datą mają tę samą planszę.
- Plansza zaczęta przed północą zostaje planszą swojego dnia, także gdy gracz skończy po północy. Liczy się wtedy do dnia, w którym ją zaczął.
- Serię podtrzymuje ukończenie jednej z dwóch dzisiejszych łamigłówek. Podpowiedzi jej nie przerywają, ale widać je w wyniku.
- Pierwsze ukończenie dnia jest ostateczne. Archiwum nigdy nie zmienia serii.
- Cofnięcie oddaje kroki całego ostatniego ruchu, a ich liczbę widać w wyniku. „Od nowa” zeruje kroki, ale nie czas, i samo da się cofnąć, więc przypadkowe R nic nie psuje.
- Czas rusza od pierwszego ruchu i stoi, gdy karta jest w tle.
- Przesunięcie palcem prowadzi pionek do najbliższego rozwidlenia, klucza albo ściany.

## Udostępniany wynik

```
Logiclet 26.12.2026, labirynt
🔑🟩 🔑🟩 🔑🟨 🚪🟩
43/41, 1:42, bez podpowiedzi
logiclet.jyn.com.pl
```

Kolor to odcinek trasy: 🟩 bez nadkładania, 🟨 do 4 kroków więcej, 🟥 ponad 4. W nonogramie jedno pole to jeden wiersz: 🟦 bez poprawek, 🟨 z poprawką. Wynik nie zdradza kierunków, kolejności kluczy ani obrazka.

## Uczciwość plansz

Generator z prototypu losuje planszę z ziarna `v1:maze:2026-12-26:<próba>` i odrzuca kandydatów, aż któryś spełni warunki.

Labirynt:

- najkrótsza droga ma 36-64 kroki
- start, wyjście i klucze dzieli co najmniej 5 kroków
- chodzenie zawsze do najbliższego klucza jest o co najmniej 4 kroki dłuższe od najlepszej trasy, więc trzeba pomyśleć nad kolejnością
- ślepe zaułki są częściowo otwarte, więc istnieje więcej niż jedna droga

Nonogram: 42-68 zamalowanych pól, żadnej pustej linii i pełne rozwiązanie samą dedukcją linia po linii. To gwarantuje jedno rozwiązanie i brak zgadywania.

Pomiar na 1000 kolejnych dni od 26.12.2026 (Node 22, środowisko testowe, nie telefon):

|                            | Labirynt       | Nonogram      |
| -------------------------- | -------------- | ------------- |
| Różne plansze              | 1000 z 1000    | 1000 z 1000   |
| Próby, mediana / najwięcej | 11 / 125       | 1 / 11        |
| Czas, mediana / najdłużej  | 1,8 ms / 28 ms | 0,1 ms / 4 ms |
| Najkrótsza droga, mediana  | 51 kroków      |               |

Bez filtrów 73% losowych labiryntów przechodzi się najlepiej, idąc po prostu do najbliższego klucza, a 18% nonogramów o właściwej liczbie pól wymaga zgadywania.

Znane ograniczenie: nonogramy są abstrakcyjne, nie przedstawiają rozpoznawalnych obrazków. Na MVP wystarczy. Później można dodać pulę ręcznych obrazków wybieranych według daty.

## Architektura

Stack jak w `jyn-comparison`: Vite, React 19, TypeScript, SCSS Modules, Vitest, oxlint, Prettier. Bez biblioteki stanu, wystarczy reducer. Kod bez komentarzy, a konieczne po angielsku.

```
src/
  engine/       losowanie, labirynt, nonogram      czysty TypeScript, bez Reacta i zegara
  game/         zasady obu gier, sesja, wynik      ruchy, dzień i trening, tekst do skopiowania
  storage/      zapis                              localStorage z numerem wersji i kontrolą danych
  days/         daty, archiwum, seria              arytmetyka dni
  components/   plansze, przyciski, wynik, okna
  hooks/        useSession, useKeyboard, useTheme, useLanguage, useLetters
  i18n/         pl, en
  styles/
```

Decyzje:

- **localStorage zamiast IndexedDB.** Dzień z obiema grami to około 200 bajtów, więc rok zajmuje mniej niż 100 KB. IndexedDB dołożyłoby asynchroniczność bez zysku.
- **Wersja generatora w ziarnie.** Po premierze każda zmiana generatora zmieniłaby stare plansze. Nowy algorytm dostaje `v2` i datę startu, a starsze dni zostają przy `v1`.
- **Seria liczona z historii**, a nie trzymana jako licznik. Nie rozjedzie się i łatwo ją przetestować.
- **Zegar bez fortecy.** Przyszłych dni nie da się otworzyć w interfejsie, wynik dzienny zapisuje się raz i osobno od treningu. Cofanie daty w systemie nie jest blokowane.
- **Motyw pod kluczem `jyn-theme`**, jak w pozostałych aplikacjach. Język domyślnie z przeglądarki.

Zapis:

```ts
type Save = {
  version: 1
  days: Record<string, DayResults>
  unfinished: Unfinished | null
}
```

## Dostępność

- Pełna gra z klawiatury, widoczny fokus, brak informacji podanej wyłącznie kolorem
- Czytnik ekranu dostaje po każdym ruchu pozycję, otwarte kierunki i liczbę kluczy, w nonogramie wskazówki wiersza i kolumny
- Skróty literowe da się wyłączyć w „Jak grać” (WCAG 2.1.4)
- Przyciski mają 44 px wysokości, w nagłówku na telefonie część ma 34-40 px szerokości. Pola nonogramu na telefonie 390 px mają 28 px: mniej niż 44, ale powyżej minimum 24 px z WCAG 2.2
- `prefers-reduced-motion` wyłącza animacje

## Układ

|              | Mocna strona                                                                               | Koszt                                                      |
| ------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| A, Zeszyt    | jeden ekran bez rozpraszaczy, najbardziej własny charakter                                 | archiwum i seria są o jedno kliknięcie dalej               |
| B, Panel     | wszystko widać od razu, największa plansza na komputerze, przyciski kierunków na telefonie | najwięcej elementów, najbliżej zwykłego panelu             |
| C, Taśma dni | archiwum samo zachęca do kolejnej planszy                                                  | na telefonie mniejsza plansza, sąsiednie dni ledwo wystają |

**Wybrany: A** (26.12.2026). Najlepiej spełnia założenie „jeden główny ekran bez rozpraszaczy”, a kartka w kratkę daje aplikacji własną twarz obok Sapera i Kółka i krzyżyka. Z B przeszły przyciski kierunków na telefonie.

## Etapy

Każdy etap kończy się działającą całością. Silnik i zasady powstają od testów.

Etapy 1-7 są gotowe. Zostało z nich ręczne sprawdzenie na prawdziwym iPhonie i z czytnikiem ekranu.

1. **Szkielet.** Projekt, tokeny, czcionka, motyw, PL/EN, nagłówek z oboma logo, favicon. Gotowe, gdy build, lint i testy przechodzą, a odświeżenie nie miga złym motywem.
2. **Silnik labiryntu.** Losowanie, generator, najkrótsza trasa, filtry. Testy: 1000 dni spełnia warunki, zapisane plansze wzorcowe dla kilku dat pilnują, że `v1` się nie zmienia.
3. **Gra w labirynt.** Reducer, plansza, klawiatura, gesty, cofanie, podpowiedź, ekran wyniku. Gotowe, gdy da się przejść planszę samą klawiaturą i samym dotykiem.
4. **Dni i zapis.** Dzisiejsza plansza, seria, historia, statystyki, wznowienie. Testy: północ przy otwartej karcie, zmiana czasu, koniec roku, uszkodzony lub zablokowany localStorage.
5. **Archiwum i udostępnianie.** Wczorajsza, losowa, kalendarz, trening, kopiowanie. Test: trening nie zmienia serii.
6. **Nonogram.** Generator z sprawdzaniem logiką, plansza, malowanie przeciąganiem, krzyżyki. Korzysta z gotowego zapisu, archiwum i udostępniania.
7. **PWA i szlif.** Manifest, ikony, offline, czytnik ekranu, Lighthouse, Safari na iPhonie.
8. **Publikacja, osobna decyzja.** Repo `jyn-logiclet`, GitHub Pages z testami w CI, subdomena, wpis i zrzuty w `jyn-webpage` w kategorii „Gry i zabawa”.

## Ryzyka

| Ryzyko                                                | Odpowiedź                                                             |
| ----------------------------------------------------- | --------------------------------------------------------------------- |
| Zmiana generatora psuje archiwum                      | wersja w ziarnie i plansze wzorcowe w testach                         |
| Service worker trzyma starą wersję                    | aktualizacja przy następnym otwarciu, bez przeładowania w trakcie gry |
| Przesuwanie po planszy koliduje z przewijaniem strony | gest przechwytuje tylko plansza, margines strony nadal przewija       |
| Safari czyści dane po dłuższej nieobecności           | instalacja jako PWA to ogranicza, a brak zapisu nie psuje gry         |

## Dalej

Na telefonie pod labiryntem są przyciski kierunków z układu B, po jednym kroku. Przesuwanie palcem działa nadal. Na komputerze przycisków nie widać.

Do rozważenia po premierze: pula rozpoznawalnych obrazków zamiast abstrakcyjnych nonogramów.
