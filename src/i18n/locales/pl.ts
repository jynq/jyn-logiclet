import { plural } from '../format.ts'

const steps = (count: number) => plural('pl', count, { one: 'krok', few: 'kroki', many: 'kroków', other: 'kroku' })

export const pl = {
  meta: {
    title: 'Logiclet: codzienna łamigłówka',
    description: 'Codzienny nonogram i labirynt. Ta sama plansza dla wszystkich, nowa każdego dnia.',
  },
  home: 'JYN, strona autora',
  rights: 'Wszelkie prawa zastrzeżone.',
  homeUrl: 'https://jyn.com.pl/',
  language: 'Język',
  toLight: 'Włącz jasny motyw',
  toDark: 'Włącz ciemny motyw',
  close: 'Zamknij',
  mode: 'Rodzaj łamigłówki',
  modes: { maze: 'Labirynt', nonogram: 'Nonogram' },
  rules: {
    maze: 'Zbierz trzy klucze i dojdź do wyjścia. Liczy się każdy krok.',
    nonogram: 'Liczby mówią, ile kratek z rzędu zamalować.',
  },
  status: {
    maze: (count: number, keys: number, time: string) => `${steps(count)}, klucze ${keys}/3, ${time}`,
    nonogram: (time: string) => time,
  },
  actions: {
    undo: 'Cofnij',
    restart: 'Od nowa',
    hint: 'Podpowiedź',
    tool: 'Narzędzie',
    fill: 'Zamaluj',
    cross: 'Postaw krzyżyk',
    up: 'W górę',
    left: 'W lewo',
    down: 'W dół',
    right: 'W prawo',
  },
  board: {
    maze: 'Labirynt. Poruszaj się strzałkami.',
    nonogram: 'Nonogram. Wybierz pole strzałkami, spacja zamalowuje, X stawia krzyżyk.',
    position: (row: number, column: number) => `Wiersz ${row}, kolumna ${column}.`,
    ways: { 1: 'góra', 2: 'prawo', 4: 'dół', 8: 'lewo' } as Record<number, string>,
    open: (ways: string) => `Przejścia: ${ways}.`,
    keys: (count: number) => `Klucze: ${count} z 3.`,
    cell: ['puste', 'zamalowane', 'krzyżyk'],
    clues: (row: string, column: string) => `Wskazówki wiersza: ${row}. Wskazówki kolumny: ${column}.`,
  },
  training: 'Trening, bez wpływu na serię',
  trainingShort: 'trening',
  toToday: 'Dzisiejsza plansza',
  archive: {
    open: 'Archiwum i seria',
    yesterday: 'Wczorajsza',
    random: 'Losowa',
    today: 'Dzisiejsza',
    previousMonth: 'Poprzedni miesiąc',
    nextMonth: 'Następny miesiąc',
    completed: 'ukończone',
    week: ['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'],
    streak: 'Seria',
    longest: 'Najdłuższa seria',
    played: 'Ukończone dni',
  },
  streak: (count: number) => `${plural('pl', count, { one: 'dzień', few: 'dni', many: 'dni', other: 'dnia' })} z rzędu`,
  result: {
    solved: 'Rozwiązane',
    perfect: 'Najkrótsza możliwa droga!',
    maze: (count: number, shortest: number) => `${steps(count)}, najkrótsza droga: ${shortest}.`,
    nonogram: (time: string) => `Czas: ${time}.`,
    streak: (streak: string) => `Seria: ${streak}.`,
    copy: 'Kopiuj wynik',
    copied: 'Skopiowano',
    failed: 'Nie udało się skopiować. Zaznacz tekst wyniku i skopiuj go ręcznie.',
    again: 'Zagraj jeszcze raz',
    next: (wait: string) => `Następna plansza za ${wait}`,
  },
  share: {
    noHints: 'bez podpowiedzi',
    hints: (count: number) => `podpowiedzi: ${count}`,
    undos: (count: number) => `cofnięcia: ${count}`,
  },
  help: {
    open: 'Jak grać',
    swipe:
      'Na telefonie przesuń palcem po planszy. Pionek zatrzyma się na najbliższym rozwidleniu. Przyciski kierunków pod planszą robią po jednym kroku.',
    undo: 'Cofnięcie oddaje kroki całego ostatniego ruchu, ale widać je w wyniku.',
    crosses: 'Krzyżykiem oznaczasz pola, które na pewno zostają puste. Możesz przeciągać po wielu polach naraz.',
    share: 'Skopiowany wynik nie zdradza drogi ani obrazka.',
    move: 'Ruch',
    paint: 'Zamaluj / krzyżyk',
    arrows: 'strzałki lub WASD',
    space: 'spacja / X',
    letters: 'Skróty literowe',
    seed: 'Seed dnia',
    seedAbout:
      'Plansza powstaje z tego tekstu w Twojej przeglądarce, bez serwera. Ten sam seed daje każdemu tę samą planszę.',
    rejected: (count: number) =>
      count ? `Odrzucone wcześniejsze próby: ${count}.` : 'Pierwsza próba od razu dała uczciwą planszę.',
    fairness: {
      maze: 'W dobrym labiryncie chodzenie zawsze do najbliższego klucza nie jest najlepszym planem.',
      nonogram: 'Dobry nonogram da się rozwiązać bez zgadywania.',
    },
  },
}

export type Messages = typeof pl
