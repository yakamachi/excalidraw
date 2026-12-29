# Raport architekta: Excalidraw

Praca na własnym forku, 29 grudnia 2026. AI zbierało dowody i pisało kod oraz dokumenty, a decyzje z punktu 6 są moje.

## 1. Projekt

**Excalidraw** to tablica do rysowania diagramów w odręcznym stylu. Jedno repozytorium zawiera dwa produkty: komponent React publikowany w npm i aplikację excalidraw.com, która z niego korzysta.

- **Stack:** TypeScript, React 19, pnpm (monorepo), Vite, Vitest, Firebase, socket.io.
- **Skala:** 640 plików TypeScript w grafie zależności, 187 plików z testami, 332 commity w ciągu roku od 39 osób. Jedna osoba napisała 65% z nich.
- **Dane:** własny rysunek leży w przeglądarce. Pokoje do wspólnej pracy i obrazki trafiają zaszyfrowane do Firebase, a rysunki udostępniane linkiem na osobny serwer.

## 2. Mapa projektu

**Najważniejsze ustalenia**

1. 15 plików w `packages/element/src` importuje się nawzajem w pętli. 208 z 640 plików należy do niej lub od niej zależy.
2. `App.tsx` ma 11 593 linie i pojawia się w 38% commitów.
3. Aplikacja omija publiczne API biblioteki w 77 z 90 importów, więc nie jest pełnym testem tego API.

**Strefy ryzyka**

- **Strzałki:** 54% commitów to poprawki, przy średniej 36%.
- **Zaznaczanie i przesuwanie elementów:** najwięcej commitów (165); zależy od niego 16 z 17 pozostałych obszarów.
- **Tekst:** szybko rośnie i ma najwięcej starych, otwartych błędów (25).
- **Do obserwacji:** zapis i odczyt rysunków. 10 z 11 commitów dotyczących tylko tego obszaru to poprawki.

**Od czego zacząć czytanie:** `element/src/types.ts` (czym jest element), `App.tsx` (rdzeń edytora), `binding.ts` (strzałki), `data/restore.ts` (naprawa wczytywanych rysunków).

**Czego nie wiemy:** jak poważne są zgłoszone błędy, czy zmiany psują coś zewnętrznym użytkownikom npm i jak działa serwer współpracy.

## 3. Analiza funkcji: otwieranie zapisanego rysunku

**Dlaczego ta:** jest ważna dla użytkownika, a zmiana wydawała się mało ryzykowna. Analiza potwierdziła to tylko częściowo, bo kod naprawy jest wspólny ze współpracą, eksportem i biblioteką.

**Jak działa:** rysunek przychodzi z pliku, z pamięci przeglądarki albo z linku. Funkcja `restoreElements` uzupełnia braki, zamienia stare formaty na nowe i usuwa to, czego nie da się użyć. Edytor pokazuje wynik. Około 300 ms po zmianie autozapis nadpisuje rysunek w przeglądarce.

**Dług techniczny**

1. **Nieudane wczytanie wygląda jak pusty rysunek.** Autozapis może wtedy zastąpić prawdziwy rysunek pustym. Odtworzone w testach na trzy sposoby: dwa rodzaje linków i nieczytelne dane w przeglądarce.
2. **Jeden uszkodzony element może zablokować cały rysunek.** Sprawdzenie rozmiaru leży poza blokiem `try`, a tylko 1 z 14 wywołań `restoreElements` jest zabezpieczone. _Potwierdzone przez ast-grep._
3. **`restore.ts` miał 1476 linii i siedem zadań**, a testy słabo go chroniły.

## 4. Plan refaktoryzacji (wykonany w forku)

**Wybrana opcja:** podział `restore.ts` według zadań. Teraz to plik wejściowy (22 linie) i siedem plików za nim. Reszta kodu korzysta z niego tak jak wcześniej.

**Czego celowo nie robię:** nie zmieniam logiki, nie poprawiam znanych błędów i nie naprawiam znikających rysunków. Nie wysyłam też zmian do oryginalnego projektu.

| Fazy | Co | Sprawdzenie |
| --- | --- | --- |
| 1–2 | Testy dla 55 niechronionych reguł | Zepsucie każdej reguły musi wywołać błąd testu |
| 3–6 | Przenoszenie kodu, jedna grupa na commit | Przeniesiony kod jest identyczny; testy, typy i lint przechodzą |

**Wynik:** 32 z 32 przeniesionych deklaracji są identyczne, wszystkie 3427 testów przechodzi, a przegląd końcowy zakończył się akceptacją. **Koszt:** zmiany z oryginalnego projektu w tym pliku trzeba będzie przenosić ręcznie.

## 5. Domena

| Pojęcie | Znaczenie |
| --- | --- |
| Scena | Cały rysunek: elementy i kilka zapisanych z nimi ustawień |
| Element | Pojedynczy obiekt na scenie |
| Pokój | Miejsce wspólnej pracy, z własnym identyfikatorem i kluczem |
| Sesja | Czas, w którym ludzie rysują razem w pokoju |
| Link do udostępniania | Otwiera kopię sceny z chwili udostępnienia; to nie to samo co link do pokoju |

**Gdzie kod rozmija się z modelem**

1. Zapisany rysunek może przepaść po nieudanym wczytaniu.
2. Usunięte elementy zostają w pliku `.excalidraw`. Test pokazał, że da się w nim przeczytać usunięty tekst.
3. Aplikacja obiecuje, że serwery nigdy nie zobaczą rysunku, ale zamiana szkicu na kod wysyła do AI czytelny obraz.

**Niezmiennik nr 1:** _zapisanego rysunku nie wolno zastąpić, dopóki nowy nie wczyta się poprawnie, a nieczytelnych danych nie wolno nadpisać bez wiedzy użytkownika._ Pilnuje go agregat **`SavedDrawing`**, jedyne miejsce, które może zastąpić zapisany rysunek. Plan jest gotowy, ale niewdrożony.

**Przeciekająca zależność: Firebase.** Pakiet importują tylko 2 pliki, ale szczegóły Firebase zna jeszcze 5 innych, w 4 obszarach: start aplikacji, pokój, komponenty i dane. Przykład: pokój rozpoznaje zbyt duży rysunek po treści błędu Firebase (`/is longer than.*?bytes/`). Jeśli Google zmieni ten tekst, użytkownik dostanie mniej dokładny komunikat. Plan chowa Firebase za interfejsem `RemoteStorage`. On też nie jest wdrożony.

## 6. Moje decyzje

| Temat | Co proponowało AI | Moja decyzja i powód |
| --- | --- | --- |
| Co refaktoryzować | Najpierw jawny błąd wczytywania; podział `restore.ts` dopiero trzeci | **Podział `restore.ts`.** Zależy mi na czystym kodzie z rozdzielonymi zadaniami, który łatwiej testować. Wiem, że to nie naprawia znikających rysunków |
| Ryzyko podziału | Niskie ryzyko, koszt mały do średniego | **Zakwestionowane.** Testy były słabe, a podział łatwo kończy się w połowie i z regresją. AI przyznało rację. Liczba znanych luk wzrosła z 11 do 56, więc testy powstały najpierw |
| Najważniejszy problem domeny | Sama klasyfikacja dawała utracie rysunku trzecie miejsce, bo to obszar wspierający | **Pierwsze miejsce.** Po utracie pracy przestaję używać narzędzia, bo nie mogę mu ufać. Nie wiemy, jak często to się zdarza |
| Uszkodzone dane | Odłożyć kopię automatycznie | **Najpierw zapytać użytkownika.** Problem widać zwykle przy starcie, zanim powstanie nowa praca do ochrony |
| Firebase czy zapisany rysunek | Najpierw zapisany rysunek | **Zgoda.** On już dziś traci pracę. Firebase dotyczy kluczowej funkcji, ale nic tam nie jest zepsute |
