Travel Mood Board
Nume Prenume: Flori Raluca-Andreea
Grupa: 1146
Link aplicație: https://travel-app-ten-neon.vercel.app/
Link repository: https://github.com/ralucaandr31-collab/travel-app
Link video prezentare: https://youtu.be/5UV_yhetbwA?si=pYVOxyRgqs1HD9aA

1. Introducere
Travel Mood Board este o aplicație web care permite utilizatorilor autentificați să exploreze destinații turistice din întreaga lume. Pentru fiecare destinație introdusă, aplicația afișează informații meteo în timp real, o descriere preluată de pe Wikipedia și fotografii reprezentative. Utilizatorii pot salva destinațiile preferate în contul personal și le pot vizualiza sau șterge ulterior.

2. Descriere problemă
Planificarea unei călătorii implică accesarea mai multor surse de informații: site-uri meteo, enciclopedii online și galerii foto. Această aplicație centralizează toate aceste informații într-un singur loc, oferind utilizatorului o experiență unitară și eficientă. Prin autentificarea cu contul Google, datele sunt persistate și accesibile la orice refresh al paginii.

3. Descriere API
Aplicația utilizează trei servicii externe accesate prin intermediul unor API-uri REST, fiecare având un rol bine definit în construirea profilului unei destinații.
Open-Meteo este serviciul responsabil pentru datele meteorologice în timp real. Acesta funcționează în două etape: mai întâi, printr-un endpoint de geocoding, numele destinației introduse de utilizator este transformat în coordonate geografice (latitudine și longitudine). Apoi, pe baza acestor coordonate, un al doilea endpoint returnează datele meteo curente — temperatură, cod de vreme, viteza vântului și umiditate. Open-Meteo este complet gratuit și nu necesită nicio cheie de autentificare, documentația fiind disponibilă la https://open-meteo.com/en/docs.
Unsplash este serviciul utilizat pentru obținerea fotografiilor reprezentative ale destinației. Printr-un singur endpoint de căutare, aplicația primește până la 6 fotografii de înaltă calitate, filtrate după orientare landscape. Autentificarea se realizează prin intermediul unui Access Key transmis în header-ul fiecărui request, cheie stocată securizat în variabilele de mediu ale serverului. Documentația este disponibilă la https://unsplash.com/developers.
Wikipedia completează informațiile cu o descriere text despre destinație, preluată din enciclopedia online în limba română. Acest serviciu nu necesită autentificare și este accesat
printr-un endpoint REST care returnează un rezumat al paginii corespunzătoare destinației căutate. Documentația este disponibilă la https://www.mediawiki.org/wiki/API:REST_API.
4. Flux de date
Când utilizatorul introduce o destinație și apasă butonul „Generează", cererea ajunge la endpoint-ul intern /api/generate din Next.js. Aici, aplicația apelează pe rând cele trei servicii externe: mai întâi Open-Meteo Geocoding pentru a determina coordonatele geografice ale destinației, apoi Open-Meteo Forecast pentru datele meteo curente, urmat de Wikipedia pentru descrierea textuală și în final Unsplash pentru fotografii. Toate rezultatele sunt combinate într-un singur răspuns JSON returnat clientului, care afișează imediat informațiile utilizatorului.
Dacă utilizatorul decide să salveze destinația, se trimite o nouă cerere către /api/moodboards, care stochează datele în baza de date MongoDB Atlas asociate contului său.
Exemple de request / response
Generarea unei destinații se face printr-un request POST către /api/generate cu destinația în body:
json
{ "destination": "Tokyo" }
Răspunsul conține toate informațiile agregate:
json
{
  "destination": "Tokyo, Japan",
  "description": "Tokyo este capitala Japoniei și unul dintre cele mai populate orașe din lume.",
  "weather": {
    "temperature": 18,
    "description": "Parțial noros ",
    "windspeed": 12,
    "humidity": 65
  },
  "photos": ["https://images.unsplash.com/photo-xxx"]
}
Salvarea unui mood board se face printr-un POST către /api/moodboards, iar ștergerea printr-un DELETE către /api/moodboards/{id}, care returnează { "success": true }.


Metode HTTP utilizate
•	POST /api/generate — generează informații pentru o destinație
•	GET /api/moodboards — listează mood board-urile salvate ale utilizatorului
•	POST /api/moodboards — salvează un mood board nou
•	DELETE /api/moodboards/{id} — șterge un mood board salvat
•	GET /api/auth/session — verifică sesiunea utilizatorului
Autentificare și autorizare
Autentificarea utilizatorilor este gestionată prin NextAuth.js, folosind Google OAuth 2.0 ca provider. La fiecare request către API-urile interne, sesiunea este verificată prin getServerSession() — dacă utilizatorul nu este autentificat, serverul returnează eroarea 401 Unauthorized. Datele din MongoDB sunt filtrate după userEmail, astfel încât fiecare utilizator are acces doar la propriile mood board-uri. Cheile API externe sunt stocate în variabile de mediu pe server și nu sunt niciodată expuse clientului.

5. Capturi ecran aplicație
Pagina de autentificare
 
Generare destinație
  
Mood board-uri salvate
  
Modal detalii
  
6. Referințe
•	Next.js Documentation
•	NextAuth.js Documentation
•	MongoDB Atlas
•	Open-Meteo API
•	Unsplash API
•	Wikipedia REST API
•	Vercel Platform
•	Tailwind CSS


