# Routenavigatie

Web-app om op de telefoon langs de adressen van een route te navigeren. De app leest een route via QR-codes; de route staat versleuteld op de telefoon zelf. De telefoon berekent de route zelf met het wegennet in `wegen.bin`; er gaan geen adressen of locaties naar een routeserver. Alleen kaartbeelden komen van PDOK (Kadaster).

**Zet hier nooit routebestanden, Excel-bestanden of afbeeldingen met persoonsgegevens neer.** In deze map hoort alleen de app.

De bestanden worden gebouwd uit het broncodepakket van de planner (`python3 build.py`, map `telefoon-app/`). Bijwerken: overschrijf de bestanden met een nieuwe bouw.

`wegen.bin` is gemaakt uit gegevens van © OpenStreetMap-bijdragers (kaart van 21 december 2026, via Geofabrik) en valt onder de [Open Database License](https://opendatacommons.org/licenses/odbl/).
