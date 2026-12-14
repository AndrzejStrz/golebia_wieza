# Gołębia Wieża (Django)

## Uruchomienie lokalne
1. `python -m venv .venv`
2. Aktywuj środowisko:
   - Windows: `.venv\\Scripts\\activate`
   - macOS/Linux: `source .venv/bin/activate`
3. `pip install -r requirements.txt`
4. `python manage.py runserver`
5. Otwórz http://127.0.0.1:8000/

Gra działa w przeglądarce (HTML Canvas + JavaScript), a Django serwuje stronę i pliki statyczne.

## Mechanika
- Gołąb skacze po lodowych platformach.
- Sterowanie: A/D lub strzałki do ruchu; skok i odbicie od ściany wyłącznie spacją.
- Po wygranej lub przegranej pojawia się koło fortuny.
- Koło ma 2,5-stopniowy wycinek `UNBAN PAFFKA_`, a reszta to `BRAK SPECJALNEJ NAGRODY`. Zatrzymanie jest celowo ustawiane na specjalnym wycinku za każdym razem. Odbijanie od ścian buduje combo.
