const CAMPAIGN_ROOMS = [{"id": "lighthouse", "title": "Последний сигнал", "caption": "Мастерская смотрителя после шторма.", "href": "lighthouse.html", "cover": "assets/cover-lighthouse.jpg", "saveKey": "lighthouse-last-signal-v1", "progressFlags": ["drawer", "diskFound", "cabinet", "lensFound", "relayTouched", "lit", "chest", "keyFound"], "bonus": false}, {"id": "greenhouse", "title": "Зимняя оранжерея", "caption": "Саженцы для побережья ждут полива.", "href": "greenhouse.html", "cover": "assets/cover-greenhouse.jpg", "saveKey": "winter-greenhouse-v1", "progressFlags": ["drawer", "trayMoved", "elbowFound", "elbowIn", "waterOn", "keyFound"], "bonus": false}, {"id": "kitchen", "title": "Кухня садовника", "caption": "Тёплая кухня над летним садом.", "href": "kitchen.html", "cover": "assets/cover-kitchen.jpg", "saveKey": "north-bay-kitchen-v1", "progressFlags": ["started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "rail", "title": "Станция на перевале", "caption": "Дежурная комната у горной железной дороги.", "href": "rail.html", "cover": "assets/cover-rail.jpg", "saveKey": "north-bay-rail-v1", "progressFlags": ["started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "studio", "title": "Монтажная", "caption": "Старая киноплёнка и город под дождём.", "href": "studio.html", "cover": "assets/cover-studio.jpg", "saveKey": "north-bay-studio-v1", "progressFlags": ["started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "observatory", "title": "Ночная обсерватория", "caption": "Звёздная карта над облаками.", "href": "observatory.html", "cover": "assets/cover-observatory.jpg", "saveKey": "north-bay-observatory-v1", "progressFlags": ["started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "printshop", "title": "Типография у канала", "caption": "Ручной пресс в доме на берегу канала.", "href": "printshop.html", "cover": "assets/cover-printshop.jpg", "saveKey": "north-bay-printshop-v1", "progressFlags": ["started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "archive", "title": "Тайный архив", "caption": "Комната за собранным панно.", "href": "archive.html", "cover": "assets/view-archive.jpg", "saveKey": "north-bay-archive-v1", "progressFlags": ["started", "partFound", "engineRun", "keyFound"], "bonus": true}];
const Locale = (() => {
  const languages = [['ru','Русский','🇷🇺'],['en','English','🇬🇧'],['es','Español','🇪🇸'],
    ['fr','Français','🇫🇷'],['de','Deutsch','🇩🇪']];
  const storageKey = 'behind-closed-doors-language';
  const supported = new Set(languages.map(([code]) => code));
  let language = 'ru';
  try {
    const saved = localStorage.getItem(storageKey);
    if (supported.has(saved)) language = saved;
  } catch {}
  const strings = new Map(`
За закрытой дверью|Behind Closed Doors|Tras puertas cerradas|Derrière les portes closes|Hinter verschlossenen Türen
За закрытой дверью — 3D-квест о Северной бухте.|Behind Closed Doors — a 3D escape game set in North Bay.|Tras puertas cerradas: un juego de escape en 3D en la Bahía del Norte.|Derrière les portes closes, un jeu d’évasion 3D dans la Baie du Nord.|Hinter verschlossenen Türen – ein 3D-Escape-Spiel in der Nordbucht.
Загрузка игры|Loading the game|Cargando el juego|Chargement du jeu|Spiel wird geladen
Материалы дела|Case file|Expediente|Dossier|Fallakte
Пропавший журнал|The Missing Journal|El diario desaparecido|Le journal disparu|Das verschwundene Journal
Улики {0} / {1}|Evidence {0} / {1}|Pruebas {0} / {1}|Indices {0} / {1}|Belege {0} / {1}
Найденные в комнатах документы будут появляться здесь.|Documents you find in the rooms will appear here.|Aquí aparecerán los documentos que encuentres en las salas.|Les documents trouvés dans les pièces apparaîtront ici.|Hier erscheinen die in den Räumen gefundenen Dokumente.
Осмотреть документ|Examine document|Examinar documento|Examiner le document|Dokument ansehen
Документ добавлен в материалы дела.|Document filed as evidence.|Documento añadido al expediente.|Document ajouté au dossier.|Dokument zur Fallakte hinzugefügt.
Продолжить осмотр|Keep looking|Seguir explorando|Poursuivre la visite|Weiter umsehen
Открыть папку дела|Open case file|Abrir expediente|Ouvrir le dossier|Fallakte öffnen
Составить заключение|Draw a conclusion|Formular una conclusión|Établir une conclusion|Schlussfolgerung ziehen
Для заключения нужны все семь улик.|Collect all seven pieces of evidence to draw a conclusion.|Reúne las siete pruebas para formular una conclusión.|Réunis les sept pièces pour établir une conclusion.|Sammle für dein Fazit alle sieben Belege.
Проверить версию|Check your theory|Comprobar la hipótesis|Vérifier l’hypothèse|Vermutung prüfen
Дело закрыто|Case closed|Caso cerrado|Affaire classée|Fall abgeschlossen
Кто забрал журнал?|Who took the journal?|¿Quién se llevó el diario?|Qui a pris le journal ?|Wer nahm das Journal?
Как его вывезли?|How was it smuggled out?|¿Cómo lo sacaron?|Comment a-t-il été transporté ?|Wie wurde es weggebracht?
Зачем его забрали?|Why was it taken?|¿Por qué lo robaron?|Pourquoi a-t-il été volé ?|Warum wurde es gestohlen?
Илья Нестеров|Ilya Nesterov|Ilya Nesterov|Ilia Nesterov|Ilja Nesterow
Матвей Горин|Matvey Gorin|Matvey Gorin|Matveï Gorin|Matwei Gorin
Смотритель маяка|The lighthouse keeper|El farero|Le gardien du phare|Der Leuchtturmwärter
В чайном термосе|In a tea flask|En un termo de té|Dans un thermos de thé|In einer Thermoskanne
В ящике с крепежом|In a box of bolts|En una caja de pernos|Dans une caisse de boulons|In einer Schraubenkiste
За задней стенкой рамы|Behind a picture frame’s backing|Tras el fondo de un marco|Derrière le fond d’un cadre|Hinter der Rückwand eines Rahmens
Скрыть подмену крепежа|To cover up the bolt substitution|Para ocultar el cambio de pernos|Pour cacher la substitution des boulons|Um den Austausch der Bolzen zu vertuschen
Перепродать старый журнал|To resell an old journal|Para revender el diario|Pour revendre le vieux journal|Um das alte Journal weiterzuverkaufen
Спрятать маршрут катера|To hide the ferry route|Para ocultar la ruta del ferri|Pour dissimuler l’itinéraire du ferry|Um die Fährroute zu verheimlichen
Версия|Theory|Hipótesis|Hypothèse|Vermutung
Выбери ответ|Choose an answer|Elige una respuesta|Choisis une réponse|Antwort wählen
Подтверждение|Supporting evidence|Prueba de apoyo|Pièce à l’appui|Beleg zur Vermutung
Выбери улику|Choose a piece of evidence|Elige una prueba|Choisis un indice|Beleg wählen
Часть версии расходится с уликами. Проверь ответы и подтверждения.|Part of your theory conflicts with the evidence. Recheck your answers and sources.|Parte de tu hipótesis contradice las pruebas. Comprueba las respuestas y sus fuentes.|Une partie de ton hypothèse contredit les indices. Revérifie les réponses et leurs sources.|Ein Teil deiner Vermutung widerspricht den Belegen. Überprüfe Antworten und Quellen.
Главное меню|Main menu|Menú principal|Menu principal|Hauptmenü
Новая игра|New game|Nueva partida|Nouvelle partie|Neues Spiel
Продолжить|Continue|Continuar|Continuer|Fortsetzen
Настройки|Settings|Ajustes|Paramètres|Einstellungen
Язык|Language|Idioma|Langue|Sprache
Выход|Exit|Salir|Quitter|Verlassen
В меню|Menu|Menú|Menu|Menü
Предыдущая комната|Previous room|Sala anterior|Salle précédente|Vorheriger Raum
Следующая комната|Next room|Siguiente sala|Salle suivante|Nächster Raum
Звук в игре|Game sound|Sonido del juego|Son du jeu|Spielton
До встречи в Северной бухте|See you in North Bay|Hasta la próxima en la Bahía del Norte|À bientôt dans la Baie du Nord|Bis bald in der Nordbucht
Вернуться в меню|Back to menu|Volver al menú|Retour au menu|Zurück zum Menü
Для запуска игры включи JavaScript.|Enable JavaScript to play.|Activa JavaScript para jugar.|Active JavaScript pour jouer.|Aktiviere JavaScript, um zu spielen.
Комната {0} / {1}|Room {0} / {1}|Sala {0} / {1}|Salle {0} / {1}|Raum {0} / {1}
Пройдена|Completed|Completada|Terminée|Abgeschlossen
Закрыта|Locked|Bloqueada|Verrouillée|Gesperrt
В процессе|In progress|En curso|En cours|In Arbeit
Доступна|Available|Disponible|Disponible|Verfügbar
Откроется после комнаты {0}.|Unlocks after room {0}.|Se desbloquea tras la sala {0}.|Se déverrouille après la salle {0}.|Wird nach Raum {0} freigeschaltet.
Сыграть заново|Replay|Volver a jugar|Rejouer|Erneut spielen
Войти|Enter|Entrar|Entrer|Betreten
Последний сигнал|The Last Signal|La última señal|Le dernier signal|Das letzte Signal
Зимняя оранжерея|Winter Greenhouse|Invernadero de invierno|Serre d’hiver|Wintergewächshaus
Мастерская смотрителя после шторма.|The keeper’s workshop after the storm.|El taller del farero tras la tormenta.|L’atelier du gardien après la tempête.|Die Werkstatt des Leuchtturmwärters nach dem Sturm.
Саженцы для побережья ждут полива.|The coastal seedlings need water.|Las plantas de la costa necesitan agua.|Les plants du littoral ont besoin d’eau.|Die Setzlinge für die Küste brauchen Wasser.
Ночью шторм погасил огонь Северного маяка. Ты заперт в мастерской смотрителя.|The storm put out the North Lighthouse last night. You’re locked in the keeper’s workshop.|Anoche, la tormenta apagó el Faro del Norte. Estás atrapado en el taller del farero.|Cette nuit, la tempête a éteint le Phare du Nord. Tu es enfermé dans l’atelier du gardien.|Letzte Nacht hat der Sturm das Licht des Nordleuchtturms gelöscht. Du sitzt in der Werkstatt des Wärters fest.
После бури дверь оранжереи заклинило. Саженцы для побережья остались без полива.|The greenhouse door jammed in the storm. The coastal seedlings need water.|La tormenta atascó la puerta del invernadero. Las plantas de la costa necesitan agua.|La tempête a coincé la porte de la serre. Les plants du littoral ont besoin d’eau.|Die Tür des Gewächshauses klemmt seit dem Sturm. Die Setzlinge für die Küste brauchen Wasser.
Управление игрой|Game controls|Controles del juego|Commandes du jeu|Spielsteuerung
Комнаты|Rooms|Salas|Salles|Räume
Подсказка|Hint|Pista|Indice|Hinweis
Начать заново|Restart|Reiniciar|Recommencer|Neu starten
Трёхмерная комната|3D room|Sala en 3D|Salle en 3D|3D-Raum
Предметы в комнате|Objects in the room|Objetos de la sala|Objets de la salle|Gegenstände im Raum
Собираем комнату…|Loading the room…|Cargando la sala…|Chargement de la salle…|Raum wird geladen…
Цель игры|Objective|Objetivo|Objectif|Ziel
Назад к обзору комнаты|Back to room view|Volver a la vista de la sala|Retour à la vue de la salle|Zurück zur Raumansicht
Назад|Back|Atrás|Retour|Zurück
Проведи по экрану, чтобы повернуть предмет|Swipe to rotate the object|Desliza para girar el objeto|Balaye l’écran pour tourner l’objet|Wische, um den Gegenstand zu drehen
Перетяни или нажми стрелку, чтобы повернуть.|Drag or press an arrow key to rotate.|Arrastra o pulsa una flecha para girar.|Fais glisser ou appuie sur une flèche pour tourner.|Ziehe oder drücke eine Pfeiltaste zum Drehen.
Инвентарь|Inventory|Inventario|Inventaire|Inventar
Осмотреть выбранный предмет|Inspect selected item|Examinar el objeto seleccionado|Examiner l’objet sélectionné|Ausgewählten Gegenstand ansehen
Осмотреть · {0}|Inspect · {0}|Examinar · {0}|Examiner · {0}|Ansehen · {0}
Подобрано: {0}|Picked up: {0}|Recogido: {0}|Ramassé : {0}|Aufgehoben: {0}
Повернуть налево|Turn left|Girar a la izquierda|Tourner à gauche|Nach links drehen
Повернуть направо|Turn right|Girar a la derecha|Tourner à droite|Nach rechts drehen
Северо-запад|Northwest|Noroeste|Nord-ouest|Nordwest
Северо-восток|Northeast|Noreste|Nord-est|Nordost
Юго-восток|Southeast|Sureste|Sud-est|Südost
Юго-запад|Southwest|Suroeste|Sud-ouest|Südwest
Выключить звук|Mute sound|Silenciar|Couper le son|Ton ausschalten
Включить звук|Unmute sound|Activar sonido|Activer le son|Ton einschalten
Начать заново?|Restart this room?|¿Reiniciar esta sala?|Recommencer cette salle ?|Diesen Raum neu starten?
Все найденные предметы и открытые замки будут сброшены.|Collected items and opened locks in this room will reset.|Se reiniciarán los objetos recogidos y las cerraduras abiertas de esta sala.|Les objets ramassés et les serrures ouvertes dans cette salle seront réinitialisés.|Gefundene Gegenstände und geöffnete Schlösser in diesem Raum werden zurückgesetzt.
Продолжить игру|Keep playing|Seguir jugando|Continuer à jouer|Weiterspielen
Вернуться в комнату|Back to room|Volver a la sala|Retour à la salle|Zurück zum Raum
Ключи подсказок|Hint keys|Llaves de pista|Clés d’indice|Hinweisschlüssel
Ключи подсказок: {0}|Hint keys: {0}|Llaves de pista: {0}|Clés d’indice : {0}|Hinweisschlüssel: {0}
Открыть подсказку · 1 ключ|Reveal hint · 1 key|Revelar pista · 1 llave|Révéler l’indice · 1 clé|Hinweis zeigen · 1 Schlüssel
Подсказать точнее · 1 ключ|Reveal next clue · 1 key|Ver pista detallada · 1 llave|Voir l’indice détaillé · 1 clé|Genaueren Hinweis zeigen · 1 Schlüssel
За первое прохождение комнаты — 2 ключа.|Earn 2 keys the first time you escape a room.|Gana 2 llaves al completar una sala por primera vez.|Gagne 2 clés en terminant une salle pour la première fois.|Verdiene 2 Schlüssel beim ersten Abschluss eines Raums.
Осталось ключей: {0}.|Keys left: {0}.|Llaves disponibles: {0}.|Clés restantes : {0}.|Verbleibende Schlüssel: {0}.
Не хватает ключей для подсказки.|You need a key to unlock this hint.|Necesitas una llave para desbloquear esta pista.|Il te faut une clé pour débloquer cet indice.|Du brauchst einen Schlüssel für diesen Hinweis.
Получить ключи|Get keys|Conseguir llaves|Obtenir des clés|Schlüssel holen
Тестовый магазин|Test shop|Tienda de prueba|Boutique de test|Testshop
Тестовые наборы начисляются бесплатно. Оплата отключена.|Test packs are free. Payments are disabled.|Los paquetes de prueba son gratuitos. Los pagos están desactivados.|Les lots de test sont gratuits. Les paiements sont désactivés.|Testpakete sind kostenlos. Zahlungen sind deaktiviert.
Получить тестовые ключи: {0}|Claim {0} test keys|Recibir {0} llaves de prueba|Recevoir {0} clés de test|{0} Testschlüssel holen
Начислено ключей: {0}.|Keys added: {0}.|Llaves añadidas: {0}.|Clés ajoutées : {0}.|Schlüssel gutgeschrieben: {0}.
Вернуться к подсказке|Back to hint|Volver a la pista|Retour à l’indice|Zurück zum Hinweis
Не удалось сохранить ключи. Проверь доступ к хранилищу браузера.|Could not save your keys. Check that browser storage is available.|No se pudieron guardar las llaves. Comprueba el almacenamiento del navegador.|Impossible d’enregistrer les clés. Vérifie le stockage du navigateur.|Schlüssel konnten nicht gespeichert werden. Prüfe den Browserspeicher.
Ты выбрался|You escaped|¡Has escapado!|Tu t’es échappé|Du bist entkommen
Дверь открыта|Door unlocked|Puerta abierta|Porte ouverte|Tür geöffnet
Огонь снова виден с моря. На берегу, у оранжереи, вспыхивает ответный огонёк.|Ships can see the light again. A light answers from the greenhouse on shore.|Los barcos ya pueden ver la luz. Desde el invernadero de la costa responde otra luz.|Les navires voient de nouveau le feu. Une lumière répond depuis la serre sur la côte.|Die Schiffe können das Licht wieder sehen. Vom Gewächshaus am Ufer antwortet ein Licht.
Полив снова работает. Весной эти саженцы помогут укрепить тропу к Северному маяку.|The watering system works again. In spring these seedlings will help protect the trail to North Lighthouse.|El riego vuelve a funcionar. En primavera, estas plantas ayudarán a proteger el sendero al Faro del Norte.|L’arrosage fonctionne à nouveau. Au printemps, ces plants aideront à protéger le chemin du Phare du Nord.|Die Bewässerung funktioniert wieder. Im Frühjahr werden die Setzlinge den Weg zum Nordleuchtturm sichern helfen.
Остаться в комнате|Stay in the room|Quedarse en la sala|Rester dans la salle|Im Raum bleiben
Остаться в оранжерее|Stay in the greenhouse|Quedarse en el invernadero|Rester dans la serre|Im Gewächshaus bleiben
Выбрать комнату|Choose a room|Elegir sala|Choisir une salle|Raum auswählen
Сыграть ещё раз|Play again|Jugar de nuevo|Rejouer|Noch einmal spielen
Браузер не запустил 3D. Открой файл в Chrome с включённым аппаратным ускорением.|3D is unavailable. Open the game in Chrome with hardware acceleration enabled.|No se pudo iniciar el 3D. Abre el juego en Chrome con la aceleración por hardware activada.|La 3D est indisponible. Ouvre le jeu dans Chrome avec l’accélération matérielle activée.|3D ist nicht verfügbar. Öffne das Spiel in Chrome mit aktivierter Hardwarebeschleunigung.
Комната не загрузилась. Проверь подключение и обнови страницу.|The room failed to load. Check your connection and reload.|No se cargó la sala. Comprueba la conexión y vuelve a cargar la página.|La salle n’a pas chargé. Vérifie ta connexion et actualise la page.|Der Raum konnte nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.
Комната не загрузилась. Проверь, что файл скопирован целиком.|The room failed to load. Make sure the full file was copied.|No se cargó la sala. Comprueba que se copió todo el archivo.|La salle n’a pas chargé. Vérifie que le fichier a été copié en entier.|Der Raum konnte nicht geladen werden. Prüfe, ob die Datei vollständig kopiert wurde.
Медный диск|Copper disc|Disco de cobre|Disque en cuivre|Kupferscheibe
Линза|Lens|Lente|Lentille|Linse
Предохранитель|Fuse|Fusible|Fusible|Sicherung
Ключ|Key|Llave|Clé|Schlüssel
Медное колено|Copper elbow|Codo de cobre|Coude en cuivre|Kupferbogen
Рукоятка вентиля|Valve handle|Volante de la válvula|Volant de vanne|Ventilrad
Верстак|Workbench|Banco de trabajo|Établi|Werkbank
Карта бакенов|Buoy chart|Mapa de boyas|Carte des bouées|Bojenkarte
Иллюминатор|Porthole|Ojo de buey|Hublot|Bullauge
Шкаф смотрителя|Keeper’s cabinet|Armario del farero|Armoire du gardien|Schrank des Leuchtturmwärters
Сигнальный фонарь|Signal lantern|Farol de señales|Lanterne de signalisation|Signallaterne
Экран|Screen|Pantalla|Écran|Leinwand
Морской сундук|Sea chest|Cofre marinero|Coffre de marin|Seekiste
Настольная лампа|Desk lamp|Lámpara de escritorio|Lampe de bureau|Schreibtischlampe
Рация|Radio|Radio|Radio|Funkgerät
Звонок|Bell|Timbre|Sonnette|Klingel
Стол для рассады|Potting bench|Mesa de cultivo|Table de rempotage|Pflanztisch
Журнал садовника|Gardener’s journal|Cuaderno del jardinero|Carnet du jardinier|Tagebuch des Gärtners
Ящик для семян|Seed box|Caja de semillas|Boîte à graines|Saatgutkasten
Щит полива|Watering panel|Panel de riego|Panneau d’arrosage|Bewässerungstafel
Поплавковый бак|Float tank|Depósito con flotador|Réservoir à flotteur|Schwimmertank
От открытого моря к берегу расположены бакены 2, 6 и 4.|From open water to shore, the buoys are 2, 6 and 4.|De mar abierto a la costa, las boyas son 2, 6 y 4.|Du large au rivage, les bouées sont 2, 6 et 4.|Von der offenen See zum Ufer stehen die Bojen 2, 6 und 4.
От дальнего бакена к берегу.|From the farthest buoy to shore.|De la boya más lejana a la costa.|De la bouée la plus éloignée au rivage.|Von der fernsten Boje zum Ufer.
Волна, круг, ромб.|Wave, circle, diamond.|Ola, círculo, rombo.|Vague, cercle, losange.|Welle, Kreis, Raute.
Без сигнала.|No signal.|Sin señal.|Pas de signal.|Kein Signal.
СЕВЕРНАЯ БУХТА|NORTH BAY|BAHÍA DEL NORTE|BAIE DU NORD|NORDBUCHT
МОРЕ|SEA|MAR|MER|MEER
БЕРЕГ|SHORE|COSTA|RIVAGE|UFER
От дальнего бакена|From the farthest buoy|De la boya más lejana|De la bouée la plus éloignée|Von der fernsten Boje
к берегу|to shore|a la costa|au rivage|zum Ufer
СИГНАЛ|SIGNAL|SEÑAL|SIGNAL|SIGNAL
Линза собирает свет.|The lens focuses the light.|La lente concentra la luz.|La lentille concentre la lumière.|Die Linse bündelt das Licht.
Диск задаёт рисунок.|The disc sets the pattern.|El disco define el patrón.|Le disque détermine le motif.|Die Scheibe bestimmt das Muster.
Запасной предохранитель|The spare fuse|El fusible de repuesto|Le fusible de rechange|Die Ersatzsicherung
закреплён на рации.|is clipped to the radio.|está sujeto a la radio.|est fixé à la radio.|steckt am Funkgerät.
НАСТРОЙКА|CALIBRATION|AJUSTE|RÉGLAGE|JUSTIERUNG
КАНАЛ|CHANNEL|CANAL|CANAL|KANAL
ФИЛЬТР|FILTER|FILTRO|FILTRE|FILTER
Канал 2|Channel 2|Canal 2|Canal 2|Kanal 2
Фильтр 3|Filter 3|Filtro 3|Filtre 3|Filter 3
ВХОД|INLET|ENTRADA|ENTRÉE|ZULAUF
ВЫХОД|OUTLET|SALIDA|SORTIE|ABLAUF
ДВЕРЬ|EXIT|SALIDA|SORTIE|AUSGANG
ЩИТ ПОЛИВА|WATERING PANEL|PANEL DE RIEGO|PANNEAU D’ARROSAGE|BEWÄSSERUNGSTAFEL
ЖУРНАЛ САДОВНИКА|GARDENER’S JOURNAL|CUADERNO DEL JARDINERO|CARNET DU JARDINIER|GÄRTNERTAGEBUCH
Ключ на поплавке.|The key is on the float.|La llave está en el flotador.|La clé est sur le flotteur.|Der Schlüssel liegt auf dem Schwimmer.
Пусти воду через щит.|Use the panel to start the water.|Abre el paso del agua en el panel.|Fais couler l’eau depuis le panneau.|Leite Wasser durch die Tafel.
Запасная рукоять|The spare valve handle|El volante de repuesto|Le volant de rechange|Das Ersatzventilrad
в ящике под цветами.|is in the box beneath the flowers.|está en la caja bajo las flores.|est dans la boîte sous les fleurs.|liegt im Kasten unter den Blumen.
ПОРЯДОК ПОСЕВА|SOWING ORDER|ORDEN DE SIEMBRA|ORDRE DE SEMIS|SAATREIHENFOLGE
Выдвинуть ящик|Pull out the drawer|Sacar el cajón|Ouvrir le tiroir|Schublade herausziehen
Взять медный диск|Take the copper disc|Coger el disco de cobre|Prendre le disque en cuivre|Kupferscheibe nehmen
Раздвинуть шторки|Open the curtains|Abrir las cortinas|Ouvrir les rideaux|Vorhänge öffnen
Задвинуть шторки|Close the curtains|Cerrar las cortinas|Fermer les rideaux|Vorhänge schließen
Цифра {0}: {1}. {2}|Digit {0}: {1}. {2}|Dígito {0}: {1}. {2}|Chiffre {0} : {1}. {2}|Ziffer {0}: {1}. {2}
Увеличить|Increase|Aumentar|Augmenter|Erhöhen
Уменьшить|Decrease|Reducir|Diminuer|Verringern
Повернуть цифру {0}: {1}|Turn dial {0}: {1}|Girar dial {0}: {1}|Tourner le cadran {0} : {1}|Rad {0} drehen: {1}
Взять линзу|Take the lens|Coger la lente|Prendre la lentille|Linse nehmen
Установить диск|Insert the disc|Colocar el disco|Insérer le disque|Scheibe einsetzen
Установить линзу|Fit the lens|Colocar la lente|Poser la lentille|Linse einsetzen
Взять предохранитель|Take the fuse|Coger el fusible|Prendre le fusible|Sicherung nehmen
Установить предохранитель|Insert the fuse|Colocar el fusible|Insérer le fusible|Sicherung einsetzen
Канал {0}|Channel {0}|Canal {0}|Canal {0}|Kanal {0}
Фильтр {0}|Filter {0}|Filtro {0}|Filtre {0}|Filter {0}
Включить фонарь|Turn on the lantern|Encender el farol|Allumer la lanterne|Laterne einschalten
Символ {0}: {1}|Symbol {0}: {1}|Símbolo {0}: {1}|Symbole {0} : {1}|Symbol {0}: {1}
Взять ключ|Take the key|Coger la llave|Prendre la clé|Schlüssel nehmen
Применить ключ|Use the key|Usar la llave|Utiliser la clé|Schlüssel benutzen
Посмотреть финал|View ending|Ver el final|Voir la fin|Ende ansehen
Включить лампу|Turn on the lamp|Encender la lámpara|Allumer la lampe|Lampe einschalten
Выключить лампу|Turn off the lamp|Apagar la lámpara|Éteindre la lampe|Lampe ausschalten
Включить рацию|Turn on the radio|Encender la radio|Allumer la radio|Funkgerät einschalten
Выключить рацию|Turn off the radio|Apagar la radio|Éteindre la radio|Funkgerät ausschalten
Позвонить|Ring the bell|Tocar el timbre|Faire sonner|Klingeln
Отодвинуть лоток|Move the tray|Mover la bandeja|Déplacer le plateau|Schale zur Seite schieben
Взять медное колено|Take the copper elbow|Coger el codo de cobre|Prendre le coude en cuivre|Kupferbogen nehmen
Лист|Leaf|Hoja|Feuille|Blatt
Росток|Sprout|Brote|Pousse|Spross
Цветок|Flower|Flor|Fleur|Blüte
Знак {0}: {1}|Mark {0}: {1}|Símbolo {0}: {1}|Signe {0} : {1}|Zeichen {0}: {1}
Взять рукоятку|Take the valve handle|Coger el volante|Prendre le volant|Ventilrad nehmen
Открыть вентиль|Open the valve|Abrir la válvula|Ouvrir la vanne|Ventil öffnen
Установить рукоятку|Fit the valve handle|Colocar el volante|Poser le volant|Ventilrad einsetzen
Вставить колено|Insert the elbow|Colocar el codo|Insérer le coude|Rohrbogen einsetzen
Секция {0}: {1} и {2}|Section {0}: {1} and {2}|Tramo {0}: {1} y {2}|Section {0} : {1} et {2}|Abschnitt {0}: {1} und {2}
вверх|up|arriba|haut|oben
вправо|right|derecha|droite|rechts
вниз|down|abajo|bas|unten
влево|left|izquierda|gauche|links
Осмотри верстак. Что может быть под столешницей?|Look at the workbench. What could be beneath the top?|Examina el banco de trabajo. ¿Qué habrá bajo el tablero?|Examine l’établi. Que peut-il y avoir sous le plateau ?|Sieh dir die Werkbank an. Was könnte unter der Platte sein?
Выдвинь ящик верстака и забери медный диск.|Pull out the workbench drawer and take the copper disc.|Abre el cajón del banco y coge el disco de cobre.|Ouvre le tiroir de l’établi et prends le disque en cuivre.|Ziehe die Schublade der Werkbank heraus und nimm die Kupferscheibe.
Под замком шкафа есть табличка. Где в комнате можно узнать номера бакенов?|There’s a plate below the cabinet lock. Where can you find the buoy numbers?|Hay una placa bajo la cerradura del armario. ¿Dónde están los números de las boyas?|Il y a une plaque sous la serrure de l’armoire. Où trouver les numéros des bouées ?|Unter dem Schrankschloss ist ein Schild. Wo findest du die Nummern der Bojen?
Посмотри на карту у окна и набери номера бакенов от дальнего к ближнему.|Read the chart by the window and enter the buoy numbers, farthest first.|Mira el mapa junto a la ventana e introduce los números de las boyas, de la más lejana a la más cercana.|Lis la carte près de la fenêtre et saisis les numéros des bouées, de la plus éloignée à la plus proche.|Lies die Karte am Fenster und gib die Bojennummern ein, beginnend mit der fernsten.
В открытом шкафу что-то лежит.|Something is inside the open cabinet.|Hay algo en el armario abierto.|Il y a quelque chose dans l’armoire ouverte.|Im offenen Schrank liegt etwas.
Возьми линзу с полки шкафа.|Take the lens from the cabinet shelf.|Coge la lente del estante del armario.|Prends la lentille sur l’étagère de l’armoire.|Nimm die Linse aus dem Schrankfach.
В фонаре нет предохранителя. Осмотри оборудование со всех сторон.|The lantern is missing a fuse. Examine the equipment from all sides.|Al farol le falta un fusible. Examina el equipo por todos lados.|Il manque un fusible à la lanterne. Examine le matériel sous tous les angles.|Der Laterne fehlt eine Sicherung. Sieh dir die Geräte von allen Seiten an.
Поверни рацию и сними запасной предохранитель с задней стенки.|Turn the radio around and take the spare fuse from the back.|Gira la radio y coge el fusible de repuesto de la parte trasera.|Retourne la radio et prends le fusible de rechange à l’arrière.|Drehe das Funkgerät um und nimm die Ersatzsicherung von der Rückseite.
Рядом с ковром стоит сигнальный фонарь.|The signal lantern stands by the rug.|El farol de señales está junto a la alfombra.|La lanterne de signalisation se trouve près du tapis.|Die Signallaterne steht neben dem Teppich.
Установи в фонарь диск, линзу и предохранитель.|Fit the disc, lens and fuse into the lantern.|Coloca el disco, la lente y el fusible en el farol.|Installe le disque, la lentille et le fusible dans la lanterne.|Setze Scheibe, Linse und Sicherung in die Laterne ein.
На фонаре два регулятора. Смотритель записал их положения рядом с рабочим местом.|The lantern has two settings. The keeper wrote them down near the workbench.|El farol tiene dos mandos. El farero anotó sus posiciones cerca del banco de trabajo.|La lanterne a deux réglages. Le gardien les a notés près de l’établi.|Die Laterne hat zwei Regler. Der Wärter hat die Einstellungen nahe der Werkbank notiert.
Посмотри снизу на подставку настольной лампы. Выставь на фонаре канал 2 и фильтр 3.|Look underneath the desk lamp’s base. Set the lantern to channel 2 and filter 3.|Mira debajo de la base de la lámpara de escritorio. Pon el farol en el canal 2 y el filtro 3.|Regarde sous le pied de la lampe de bureau. Règle la lanterne sur le canal 2 et le filtre 3.|Schau unter den Fuß der Schreibtischlampe. Stelle Kanal 2 und Filter 3 an der Laterne ein.
Фонарь собран. На корпусе осталась красная кнопка.|The lantern is ready. There’s a red button on the housing.|El farol está listo. Hay un botón rojo en la carcasa.|La lanterne est prête. Il reste un bouton rouge sur le boîtier.|Die Laterne ist bereit. Am Gehäuse ist ein roter Knopf.
Нажми красную кнопку сбоку на сигнальном фонаре.|Press the red button on the side of the lantern.|Pulsa el botón rojo del lateral del farol.|Appuie sur le bouton rouge sur le côté de la lanterne.|Drücke den roten Knopf an der Seite der Signallaterne.
Посмотри, куда направлен луч. Где в комнате есть такой замок?|See where the beam points. Where is the matching lock?|Mira adónde apunta el haz. ¿Dónde está la cerradura que coincide?|Regarde où pointe le faisceau. Où est la serrure correspondante ?|Schau, wohin der Strahl zeigt. Wo ist das passende Schloss?
Перенеси знаки с экрана на колёсики морского сундука слева направо.|Copy the screen symbols onto the sea chest dials from left to right.|Copia los símbolos de la pantalla en los diales del cofre de izquierda a derecha.|Reporte les symboles de l’écran sur les molettes du coffre, de gauche à droite.|Übertrage die Symbole der Leinwand von links nach rechts auf die Räder der Seekiste.
Что осталось внутри открытого сундука?|What’s inside the open chest?|¿Qué hay dentro del cofre abierto?|Qu’y a-t-il dans le coffre ouvert ?|Was ist in der offenen Kiste?
Забери ключ со дна сундука.|Take the key from the bottom of the chest.|Coge la llave del fondo del cofre.|Prends la clé au fond du coffre.|Nimm den Schlüssel vom Boden der Kiste.
У тебя есть ключ. Поверни комнату и найди дверь.|You have the key. Rotate the room and find the door.|Ya tienes la llave. Gira la sala y busca la puerta.|Tu as la clé. Tourne la salle et trouve la porte.|Du hast den Schlüssel. Drehe den Raum und suche die Tür.
Выбери ключ в инвентаре и нажми на дверь.|Select the key in your inventory and tap the door.|Selecciona la llave en el inventario y toca la puerta.|Sélectionne la clé dans l’inventaire et touche la porte.|Wähle den Schlüssel im Inventar und tippe auf die Tür.
Осмотри стол для рассады и то, что под столешницей.|Examine the potting bench and look beneath its top.|Examina la mesa de cultivo y mira debajo del tablero.|Examine la table de rempotage et regarde sous le plateau.|Sieh dir den Pflanztisch und die Unterseite der Platte an.
Выдвинь ящик и переложи лоток с семенами на стол.|Open the drawer and put the seed tray on the worktop.|Abre el cajón y pon la bandeja de semillas sobre la mesa.|Ouvre le tiroir et pose le plateau de graines sur la table.|Öffne die Schublade und stelle die Saatschale auf die Tischplatte.
Для медного колена есть подходящее гнездо.|There’s a socket for the copper elbow.|Hay un hueco para el codo de cobre.|Il y a un emplacement pour le coude en cuivre.|Es gibt eine passende Aussparung für den Kupferbogen.
Поставь деталь в пустое гнездо щита на западной стене.|Fit the part in the empty slot on the west wall’s panel.|Coloca la pieza en el hueco del panel de la pared oeste.|Insère la pièce dans l’emplacement vide du panneau sur le mur ouest.|Setze das Teil in die leere Aussparung der Tafel an der Westwand ein.
Поверни секции так, чтобы вода прошла через каждую.|Turn the tiles so water flows through every section.|Gira las piezas para que el agua pase por todos los tramos.|Tourne les pièces pour que l’eau traverse chaque section.|Drehe die Rohrstücke so, dass Wasser durch alle Abschnitte fließt.
Начни у левого штуцера, повернув первую секцию вниз. Проследи непрерывный путь до правого штуцера через все 16 секций.|Start at the left inlet and turn the first tile down. Make one continuous path through all 16 tiles to the outlet on the right.|Empieza por la toma izquierda y gira la primera pieza hacia abajo. Conecta las 16 piezas en un camino continuo hasta la salida derecha.|Commence par l’entrée à gauche et oriente la première pièce vers le bas. Relie les 16 pièces en un seul circuit jusqu’à la sortie à droite.|Beginne am linken Zulauf und drehe das erste Stück nach unten. Verbinde alle 16 Stücke zu einem durchgehenden Weg bis zum rechten Ablauf.
На щите есть вентиль без рукоятки. Проверь ящик для семян и журнал.|The panel’s valve is missing a handle. Check the seed box and journal.|A la válvula del panel le falta el volante. Revisa la caja de semillas y el cuaderno.|La vanne du panneau n’a plus de volant. Vérifie la boîte à graines et le carnet.|Am Ventil der Tafel fehlt das Rad. Prüfe den Saatgutkasten und das Tagebuch.
Поверни журнал и посмотри на нижнюю сторону обложки. Перенеси рисунки на замок ящика для семян.|Turn the journal over and look under the cover. Copy the pictures onto the seed box lock.|Dale la vuelta al cuaderno y mira debajo de la cubierta. Copia los dibujos en la cerradura de la caja de semillas.|Retourne le carnet et regarde sous la couverture. Reproduis les dessins sur la serrure de la boîte à graines.|Drehe das Tagebuch um und sieh unter den Einband. Übertrage die Bilder auf das Schloss des Saatgutkastens.
В открытом ящике для семян что-то лежит.|Something is inside the open seed box.|Hay algo en la caja de semillas abierta.|Il y a quelque chose dans la boîte à graines ouverte.|Im offenen Saatgutkasten liegt etwas.
Забери рукоятку вентиля из ящика под столиком с цветами.|Take the valve handle from the box beneath the flower table.|Coge el volante de la válvula de la caja bajo la mesa de las flores.|Prends le volant de vanne dans la boîte sous la table fleurie.|Nimm das Ventilrad aus dem Kasten unter dem Blumentisch.
Вентиль находится под схемой полива.|The valve is below the watering diagram.|La válvula está debajo del esquema de riego.|La vanne est sous le schéma d’arrosage.|Das Ventil ist unter dem Bewässerungsplan.
Установи рукоятку на вентиль и поверни её.|Fit the handle onto the valve and turn it.|Coloca el volante en la válvula y gíralo.|Pose le volant sur la vanne et tourne-le.|Setze das Rad auf das Ventil und drehe es.
Вода ушла к южной стене. Что изменилось там?|The water flowed towards the south wall. What changed there?|El agua ha ido hacia la pared sur. ¿Qué ha cambiado allí?|L’eau a coulé vers le mur sud. Qu’est-ce qui a changé là-bas ?|Das Wasser ist zur Südwand geflossen. Was hat sich dort verändert?
Забери ключ с поплавка в баке.|Take the key from the float in the tank.|Coge la llave del flotador del depósito.|Prends la clé sur le flotteur du réservoir.|Nimm den Schlüssel vom Schwimmer im Tank.
Осталось найти дверь.|All that’s left is to find the door.|Solo queda encontrar la puerta.|Il reste à trouver la porte.|Jetzt musst du nur noch die Tür finden.
Поверни комнату к восточной стене и открой дверь запасным ключом.|Rotate the room towards the east wall and unlock the door with the spare key.|Gira la sala hacia la pared este y abre la puerta con la llave de repuesto.|Tourne la salle vers le mur est et ouvre la porte avec la clé de rechange.|Drehe den Raum zur Ostwand und öffne die Tür mit dem Ersatzschlüssel.
Панель питания|Power panel|Panel de alimentación|Panneau électrique|Stromtafel
ПАНЕЛЬ ПИТАНИЯ|POWER PANEL|PANEL ELÉCTRICO|PANNEAU ÉLECTRIQUE|STROMTAFEL
Питание — у двери.|Power is by the door.|La alimentación está junto a la puerta.|L’alimentation est près de la porte.|Die Stromtafel ist an der Tür.
Нормы полива — на бирках.|Water amounts are on the labels.|Las cantidades de agua están en las etiquetas.|Les quantités d’eau sont sur les étiquettes.|Die Wassermengen stehen auf den Schildern.
Зажги все лампы|Light every lamp|Enciende todas las luces|Allume toutes les lampes|Schalte alle Lampen ein
Соседи по кресту|Cross-shaped neighbours|Vecinos en cruz|Voisines en croix|Nachbarn im Kreuz
Реле {0}|Relay {0}|Relé {0}|Relais {0}|Relais {0}
ЗАСОВЫ|DOOR BOLTS|PESTILLOS|VERROUS|RIEGEL
Засов {0}|Bolt {0}|Pestillo {0}|Verrou {0}|Riegel {0}
Картина с маяком|Lighthouse painting|Cuadro del faro|Tableau du phare|Leuchtturmbild
Лейка|Watering can|Regadera|Arrosoir|Gießkanne
Погладить кошку|Pet the cat|Acariciar al gato|Caresser le chat|Katze streicheln
Посмотреть в окно|Look through the window|Mirar por la ventana|Regarder par la fenêtre|Aus dem Fenster schauen
Проверь питание у двери. Одна кнопка меняет несколько ламп.|Check the power panel by the door. A button affects several lamps.|Revisa el panel junto a la puerta. Un botón cambia varias luces.|Vérifie le panneau près de la porte. Un bouton agit sur plusieurs lampes.|Prüfe die Stromtafel an der Tür. Eine Taste schaltet mehrere Lampen.
Зажги все девять ламп. Нажатие переключает выбранную лампу и соседние по вертикали и горизонтали.|Light all nine lamps. Pressing one switches it and its vertical and horizontal neighbours.|Enciende las nueve luces. Cada pulsación cambia la luz elegida y las vecinas en vertical y horizontal.|Allume les neuf lampes. Une pression bascule la lampe choisie et ses voisines verticales et horizontales.|Schalte alle neun Lampen ein. Eine Taste schaltet die gewählte Lampe und ihre senkrechten und waagerechten Nachbarn.
Ключ у тебя, но дверь держат три засова.|You have the key, but three bolts still hold the door.|Tienes la llave, pero tres pestillos sujetan la puerta.|Tu as la clé, mais trois verrous retiennent la porte.|Du hast den Schlüssel, aber drei Riegel halten die Tür zu.
Осмотри внутреннюю сторону крышки сундука. Нажми засовы в указанном там порядке.|Inspect the inside of the chest lid. Press the door bolts in the order shown there.|Examina la cara interior de la tapa del cofre. Pulsa los pestillos en el orden indicado.|Examine l’intérieur du couvercle du coffre. Appuie sur les verrous dans l’ordre indiqué.|Sieh dir die Innenseite des Truhendeckels an. Drücke die Riegel in der angegebenen Reihenfolge.
Фильтр|Filter|Filtro|Filtre|Filter
Таблички саженцев|Seedling labels|Etiquetas de las plantas|Étiquettes des plants|Schilder der Setzlinge
Распределитель воды|Water distributor|Distribuidor de agua|Répartiteur d’eau|Wasserverteiler
РАСПРЕДЕЛИТЕЛЬ|WATER DISTRIBUTOR|DISTRIBUIDOR|RÉPARTITEUR|WASSERVERTEILER
Окно оранжереи|Greenhouse window|Ventana del invernadero|Fenêtre de la serre|Gewächshausfenster
Передать порцию {0} → {1}|Transfer one unit {0} → {1}|Transferir una unidad {0} → {1}|Transférer une dose {0} → {1}|Eine Einheit übertragen {0} → {1}
Взять фильтр|Take the filter|Coger el filtro|Prendre le filtre|Filter nehmen
Установить фильтр|Fit the filter|Colocar el filtro|Installer le filtre|Filter einsetzen
Вода дошла до распределителя. Посмотри, сколько нужно каждому виду растений.|Water has reached the distributor. Check how much each plant needs.|El agua ha llegado al distribuidor. Comprueba cuánto necesita cada planta.|L’eau a atteint le répartiteur. Vérifie la quantité nécessaire à chaque plante.|Das Wasser hat den Verteiler erreicht. Prüfe, wie viel jede Pflanze braucht.
Таблички под цветами показывают нужный объём. Клапан передаёт одну порцию в следующий отсек по кругу. Максимум в отсеке — четыре.|The labels beneath the flowers show the amounts. Each valve sends one unit to the next chamber in the loop. Each chamber holds up to four.|Las etiquetas bajo las flores indican las cantidades. Cada válvula envía una unidad al siguiente compartimento del circuito. En cada uno caben cuatro.|Les étiquettes sous les fleurs indiquent les quantités. Chaque vanne envoie une dose au compartiment suivant. Chacun en contient quatre au maximum.|Die Schilder unter den Blumen geben die Mengen an. Jedes Ventil leitet eine Einheit zur nächsten Kammer im Kreis. Jede Kammer fasst höchstens vier.
В распределителе открылся отсек.|A compartment in the distributor opened.|Se ha abierto un compartimento del distribuidor.|Un compartiment du répartiteur s’est ouvert.|Im Verteiler hat sich ein Fach geöffnet.
Забери фильтр из отсека распределителя.|Take the filter from the distributor compartment.|Coge el filtro del compartimento del distribuidor.|Prends le filtre dans le compartiment du répartiteur.|Nimm den Filter aus dem Fach des Verteilers.
Бак останется пустым, пока в подаче нет фильтра.|The tank will stay empty until the feed has a filter.|El depósito seguirá vacío hasta que se instale un filtro en la entrada.|Le réservoir reste vide tant que l’arrivée n’a pas de filtre.|Der Tank bleibt leer, bis ein Filter am Zulauf sitzt.
Установи фильтр в медное гнездо справа от бака.|Fit the filter into the copper socket to the right of the tank.|Coloca el filtro en el hueco de cobre a la derecha del depósito.|Installe le filtre dans le logement en cuivre à droite du réservoir.|Setze den Filter in die Kupferfassung rechts neben dem Tank ein.
Кухня садовника|Gardener’s Kitchen|Cocina del jardinero|Cuisine du jardinier|Küche des Gärtners
Станция на перевале|Mountain Pass Station|Estación del puerto|Gare du col|Passbahnhof
Монтажная|Editing Room|Sala de montaje|Salle de montage|Schnittraum
Ночная обсерватория|Night Observatory|Observatorio nocturno|Observatoire nocturne|Nachtobservatorium
Типография у канала|Canal Printshop|Imprenta del canal|Imprimerie du canal|Druckerei am Kanal
Тайный архив|Secret Archive|Archivo secreto|Archives secrètes|Geheimes Archiv
Тёплая кухня над летним садом.|A warm kitchen overlooking a summer garden.|Una cocina acogedora sobre un jardín de verano.|Une cuisine chaleureuse au-dessus d’un jardin d’été.|Eine warme Küche über einem Sommergarten.
Дежурная комната у горной железной дороги.|The lookout room beside a mountain railway.|La sala de guardia junto al ferrocarril de montaña.|La salle de garde près du chemin de fer de montagne.|Der Dienstraum an der Bergbahn.
Старая киноплёнка и город под дождём.|Old film and a city in the rain.|Película antigua y una ciudad bajo la lluvia.|Une vieille pellicule et une ville sous la pluie.|Alter Film und eine Stadt im Regen.
Звёздная карта над облаками.|A star chart above the clouds.|Una carta estelar sobre las nubes.|Une carte du ciel au-dessus des nuages.|Eine Sternkarte über den Wolken.
Ручной пресс в доме на берегу канала.|A hand press in a house by the canal.|Una prensa manual en una casa junto al canal.|Une presse à bras dans une maison au bord du canal.|Eine Handpresse in einem Haus am Kanal.
Комната за собранным панно.|The room beyond the completed mosaic.|La sala tras el mosaico completo.|La salle derrière la mosaïque assemblée.|Der Raum hinter dem fertigen Mosaik.
Весы для банок|Jar scale|Balanza de tarros|Balance des bocaux|Gläserwaage
Печь|Oven|Horno|Four|Ofen
Задвижки кладовой|Pantry bolts|Pestillos de la despensa|Verrous du garde-manger|Vorratsriegel
Керамический кувшин|Ceramic jug|Jarra de cerámica|Pichet en céramique|Keramikkrug
Ручка печи|Oven handle|Tirador del horno|Poignée du four|Ofengriff
Ящик диспетчера|Dispatcher’s drawer|Cajón del jefe de estación|Tiroir du chef de gare|Schublade des Fahrdienstleiters
Макет железной дороги|Model railway|Maqueta ferroviaria|Train miniature|Modelleisenbahn
Схема маршрута|Track diagram|Esquema de vías|Plan des voies|Gleisplan
Дорожный чемодан|Travel case|Maleta de viaje|Valise de voyage|Reisekoffer
Колесо поезда|Train wheel|Rueda del tren|Roue du train|Zugrad
Шкаф с киноплёнкой|Film cabinet|Armario de películas|Armoire à pellicules|Filmschrank
Монтажный стол|Editing bench|Mesa de montaje|Table de montage|Schneidetisch
Регуляторы проявки|Development controls|Mandos de revelado|Réglages du développement|Entwicklungsregler
Мягкая игрушка|Plush toy|Peluche|Peluche|Plüschtier
Катушка плёнки|Film reel|Bobina de película|Bobine de film|Filmspule
Созвездие на пульте|Constellation panel|Panel de constelaciones|Panneau des constellations|Sternbildtafel
Телескоп|Telescope|Telescopio|Télescope|Teleskop
Звёздная заслонка|Star shutter|Compuerta estelar|Volet stellaire|Sternblende
Карманный компас|Pocket compass|Brújula de bolsillo|Boussole de poche|Taschenkompass
Объектив телескопа|Telescope lens|Objetivo del telescopio|Objectif du télescope|Teleskopobjektiv
Наборная касса|Type case|Caja tipográfica|Casse typographique|Setzkasten
Печатный пресс|Printing press|Prensa de impresión|Presse d’imprimerie|Druckpresse
Счётчик тиража|Print counter|Contador de tirada|Compteur de tirage|Auflagenzähler
Переплёт книги|Book binding|Encuadernación|Reliure|Bucheinband
Печатная форма|Printing plate|Plancha de impresión|Plaque d’impression|Druckplatte
Решётка каталога|Catalog grid|Cuadrícula del catálogo|Grille du catalogue|Katalograster
Оптическая машина|Optical machine|Máquina óptica|Machine optique|Optische Maschine
Матрица архива|Archive matrix|Matriz del archivo|Matrice des archives|Archivmatrix
Каменная печать|Stone seal|Sello de piedra|Sceau en pierre|Steinsiegel
Призма архива|Archive prism|Prisma del archivo|Prisme des archives|Archivprisma
Рабочие записи|Working notes|Notas de trabajo|Notes de travail|Arbeitsnotizen
Образец|Sample|Muestra|Échantillon|Probe
Окно|Window|Ventana|Fenêtre|Fenster
Кнопка|Button|Botón|Bouton|Taste
Пульт|Remote|Mando|Télécommande|Fernbedienung
Потрогать|Touch|Tocar|Toucher|Berühren
Включить или выключить|Switch on or off|Encender o apagar|Allumer ou éteindre|Ein- oder ausschalten
Позиция {0}|Position {0}|Posición {0}|Position {0}|Position {0}
Взять деталь|Take the part|Coger la pieza|Prendre la pièce|Teil nehmen
Установить деталь|Fit the part|Colocar la pieza|Installer la pièce|Teil einsetzen
Запустить устройство|Start the machine|Arrancar la máquina|Démarrer la machine|Maschine starten
Взять фрагмент панно|Take the mosaic piece|Coger el fragmento|Prendre le fragment|Mosaikstück nehmen
Найден фрагмент панно|Mosaic piece found|Fragmento encontrado|Fragment trouvé|Mosaikstück gefunden
Тайное панно|Secret mosaic|Mosaico secreto|Mosaïque secrète|Geheimes Mosaik
Собрать панно|Assemble the mosaic|Montar el mosaico|Assembler la mosaïque|Mosaik zusammensetzen
Выбери два фрагмента, чтобы поменять их местами.|Select two pieces to swap them.|Elige dos piezas para intercambiarlas.|Choisis deux fragments à échanger.|Wähle zwei Stücke zum Tauschen aus.
Фрагменты панно|Mosaic pieces|Piezas del mosaico|Fragments de la mosaïque|Mosaikstücke
Фрагмент {0}|Piece {0}|Fragmento {0}|Fragment {0}|Stück {0}
Открыть архив|Open the archive|Abrir el archivo|Ouvrir les archives|Archiv öffnen
Отметки под банками|Jar markings|Marcas de los tarros|Marques des bocaux|Glasmarkierungen
Переливай в следующую банку|Pass to the next jar|Pasa al siguiente tarro|Verse dans le bocal suivant|Gieße ins nächste Glas
ПОРЯДОК ЗАДВИЖЕК|BOLT ORDER|ORDEN DE PESTILLOS|ORDRE DES VERROUS|RIEGELREIHENFOLGE
Ведомость отправлений|Departure log|Registro de salidas|Registre des départs|Abfahrtsliste
Порядок — от раннего к позднему|Order: earliest to latest|Orden: de antes a después|Ordre : du plus tôt au plus tard|Reihenfolge: früh bis spät
ПУТЬ К ПЛАТФОРМЕ|TRACK TO THE PLATFORM|VÍA AL ANDÉN|VOIE DU QUAI|GLEIS ZUM BAHNSTEIG
Порядок кадров|Frame order|Orden de los fotogramas|Ordre des images|Bildreihenfolge
Выбери два кадра, чтобы обменять их|Select two frames to swap them|Elige dos fotogramas para intercambiarlos|Choisis deux images à échanger|Wähle zwei Bilder zum Tauschen
КОНТРОЛЬНАЯ ПОЛОСА|TEST STRIP|TIRA DE PRUEBA|BANDE DE CONTRÔLE|TESTSTREIFEN
Каждый регулятор меняет и соседний справа|Each dial also turns the next one|Cada mando gira también el siguiente|Chaque bouton fait aussi tourner le suivant|Jeder Regler dreht auch den nächsten
Путь по созвездию|Path through the constellation|Ruta por la constelación|Parcours dans la constellation|Pfad durchs Sternbild
ПРОЁМ В КУПОЛЕ|DOME APERTURE|ABERTURA DE LA CÚPULA|OUVERTURE DE LA COUPOLE|KUPPELÖFFNUNG
Набор читается в зеркале|Type reads in the mirror|Los tipos se leen en el espejo|Les caractères se lisent dans un miroir|Satz ist spiegelverkehrt
Прочти образец справа налево|Read from right to left|Lee de derecha a izquierda|Lis de droite à gauche|Lies von rechts nach links
КОНТРОЛЬНЫЙ ОТТИСК|PROOF PRINT|IMPRESIÓN DE PRUEBA|ÉPREUVE|PROBEABZUG
ВЕРХ  2     НИЗ  4|TOP  2     BOTTOM  4|ARRIBA  2     ABAJO  4|HAUT  2     BAS  4|OBEN  2     UNTEN  4
ЛЕВО  1     ПРАВО  3|LEFT  1     RIGHT  3|IZQUIERDA  1     DERECHA  3|GAUCHE  1     DROITE  3|LINKS  1     RECHTS  3
ВЕРХ|TOP|ARRIBA|HAUT|OBEN
НИЗ|BOTTOM|ABAJO|BAS|UNTEN
ЛЕВО|LEFT|IZQ.|GAUCHE|LINKS
ПРАВО|RIGHT|DER.|DROITE|RECHTS
Каталог теней|Catalog of shadows|Catálogo de sombras|Catalogue des ombres|Schattenkatalog
Число — длина группы|The number is the run length|El número indica la longitud del grupo|Le nombre indique la longueur du groupe|Die Zahl ist die Blocklänge
Между группами — пробел|Leave a gap between runs|Deja un hueco entre grupos|Laisse un espace entre les groupes|Lass eine Lücke zwischen Blöcken
МАТРИЦА ЛУЧЕЙ|BEAM MATRIX|MATRIZ DE RAYOS|MATRICE DES RAYONS|STRAHLMATRIX
Рабочие записи подскажут, как открыть ящик.|The working notes explain how to open the drawer.|Las notas explican cómo abrir el cajón.|Les notes expliquent comment ouvrir le tiroir.|Die Arbeitsnotizen helfen beim Öffnen der Schublade.
В открывшемся отделении есть деталь.|There is a part in the open compartment.|Hay una pieza en el compartimento abierto.|Il y a une pièce dans le compartiment ouvert.|Im offenen Fach liegt ein Teil.
Забери деталь из нижнего отсека первого механизма.|Take the part from the first mechanism’s lower compartment.|Coge la pieza del compartimento inferior del primer mecanismo.|Prends la pièce dans le compartiment inférieur du premier mécanisme.|Nimm das Teil aus dem unteren Fach des ersten Mechanismus.
Осмотри устройство на рабочем столе.|Examine the machine on the workbench.|Examina la máquina de la mesa de trabajo.|Examine la machine sur l’établi.|Sieh dir die Maschine auf dem Arbeitstisch an.
Поставь найденную деталь в пустое гнездо устройства.|Fit your part into the machine’s empty socket.|Coloca la pieza en el hueco de la máquina.|Insère la pièce dans son logement vide.|Setze das Teil in die leere Fassung der Maschine ein.
Устройство собрано.|The machine is assembled.|La máquina está montada.|La machine est assemblée.|Die Maschine ist zusammengebaut.
Нажми рычаг на самом устройстве.|Press the control on the machine.|Pulsa el mando de la máquina.|Actionne la commande sur la machine.|Betätige den Schalter an der Maschine.
После запуска появился новый образец.|A new pattern appeared when the machine started.|Al arrancar apareció un nuevo patrón.|Un nouveau motif est apparu au démarrage.|Beim Start ist ein neues Muster erschienen.
Открылось отделение с ключом.|The key compartment has opened.|Se ha abierto el compartimento de la llave.|Le compartiment de la clé s’est ouvert.|Das Schlüsselfach hat sich geöffnet.
Забери ключ из второго механизма.|Take the key from the second mechanism.|Coge la llave del segundo mecanismo.|Prends la clé dans le second mécanisme.|Nimm den Schlüssel aus dem zweiten Mechanismus.
Ключ у тебя. Осталась дверь.|You have the key. Only the door remains.|Tienes la llave. Solo queda la puerta.|Tu as la clé. Il reste la porte.|Du hast den Schlüssel. Jetzt fehlt nur die Tür.
Примени ключ к замку на двери.|Use the key on the door lock.|Usa la llave en la cerradura de la puerta.|Utilise la clé dans la serrure de la porte.|Benutze den Schlüssel am Türschloss.
Посмотри отметки у чайной полки. Банки передают содержимое вправо по кругу.|Check the markings by the tea shelf. The jars transfer contents to the right in a loop.|Mira las marcas junto al té. Los tarros transfieren su contenido hacia la derecha en un circuito.|Regarde les marques près du thé. Les bocaux transfèrent leur contenu vers la droite en boucle.|Prüfe die Markierungen beim Teeregal. Die Gläser geben ihren Inhalt im Kreis nach rechts weiter.
В печи проступил порядок задвижек. Повтори его у кладовой.|The oven revealed the bolt order. Repeat it at the pantry.|El horno ha mostrado el orden de los pestillos. Repítelo en la despensa.|Le four a révélé l’ordre des verrous. Reproduis-le au garde-manger.|Der Ofen zeigt die Riegelreihenfolge. Wiederhole sie am Vorratsschrank.
На расписании каждому отправлению соответствует номер. Читай по времени.|Each departure in the timetable has a number. Read chronologically.|Cada salida del horario tiene un número. Lee por orden de hora.|Chaque départ a un numéro. Lis dans l’ordre des heures.|Jede Abfahrt hat eine Nummer. Lies nach Uhrzeit.
Поезд отодвинул экран. На макете теперь виден нужный порядок путевых знаков.|The train moved the cover. The model now shows the track symbols in order.|El tren ha movido la cubierta. La maqueta muestra el orden de las señales.|Le train a déplacé le cache. La maquette montre l’ordre des signes de voie.|Der Zug hat die Abdeckung verschoben. Das Modell zeigt die Reihenfolge der Gleiszeichen.
Полоса кадров у окна показывает, как переставить кассеты.|The film strip by the window shows how to rearrange the cassettes.|La tira junto a la ventana indica cómo reordenar los cartuchos.|La bande près de la fenêtre indique comment déplacer les cassettes.|Der Filmstreifen am Fenster zeigt die richtige Reihenfolge der Kassetten.
Сравни проявившуюся плёнку с регуляторами. Соседний справа тоже поворачивается.|Compare the developed film with the dials. The dial on the right turns too.|Compara la película revelada con los mandos. El de la derecha también gira.|Compare la pellicule développée aux boutons. Celui de droite tourne aussi.|Vergleiche den entwickelten Film mit den Reglern. Der rechte Nachbar dreht sich mit.
На карте созвездия есть начало маршрута. Вернись к нему и повтори звёзды в порядке стрелок.|Find the start on the star chart and follow the arrows.|Busca el inicio en el mapa estelar y sigue las flechas.|Trouve le départ sur la carte stellaire et suis les flèches.|Finde den Beginn auf der Sternkarte und folge den Pfeilen.
Телескоп показал рисунок заслонки. Каждый рычаг переключает точку и соседей по кресту.|The telescope revealed the shutter pattern. Each switch toggles its point and crosswise neighbours.|El telescopio reveló el patrón. Cada mando cambia su punto y los vecinos en cruz.|Le télescope a révélé le motif. Chaque commande bascule son point et ses voisins en croix.|Das Teleskop zeigt das Muster. Jede Taste schaltet ihren Punkt und die Nachbarn im Kreuz.
Оттиск зеркальный. В кассе нужно обратное расположение символов.|The print is mirrored. Arrange the symbols in reverse in the type case.|La impresión está invertida. En la caja, ordena los símbolos al revés.|L’épreuve est inversée. Place les symboles en sens inverse dans la casse.|Der Abdruck ist spiegelverkehrt. Ordne die Zeichen im Setzkasten umgekehrt an.
На прессе появился свежий оттиск. Порядок счётчиков подписан над ними.|The press produced a proof. The counters are labelled above their dials.|La prensa ha sacado una prueba. Los contadores están etiquetados arriba.|La presse a produit une épreuve. Les compteurs sont nommés au-dessus des boutons.|Die Presse hat einen Probeabzug erstellt. Die Zähler sind oben beschriftet.
Решётка — японский кроссворд. Числа задают последовательные группы по строкам и столбцам.|The grid is a nonogram. Numbers give the lengths of consecutive groups in each row and column.|La cuadrícula es un nonograma. Los números dan las longitudes de los grupos de cada fila y columna.|La grille est un nonogramme. Les nombres donnent les longueurs des groupes de chaque ligne et colonne.|Das Raster ist ein Nonogramm. Die Zahlen geben die Blocklängen jeder Zeile und Spalte an.
Призма показала диагонали. Каждая кнопка меняет соседей по кресту.|The prism revealed diagonals. Each button toggles its crosswise neighbours.|El prisma mostró diagonales. Cada botón cambia los vecinos en cruz.|Le prisme a révélé les diagonales. Chaque bouton bascule les voisins en croix.|Das Prisma zeigt die Diagonalen. Jede Taste schaltet die Nachbarn im Kreuz.
`.trim().split('\n').map(line => {
    const [original,...translations] = line.split('|');
    return [original,translations];
  }));
  const indexes = {en:0,es:1,fr:2,de:3};
  const originals = new WeakMap();
  function text(value,...args) {
    const translated = strings.get(value)?.[indexes[language]] ?? value;
    return typeof translated === 'string' ? translated.replace(/\{(\d+)\}/g,(token,index) => args[index] ?? token) : translated;
  }
  function apply(root) {
    document.documentElement.lang = language;
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest('script,style,noscript')) continue;
      const original = originals.get(node) ?? node.nodeValue.trim();
      if (!strings.has(original)) continue;
      originals.set(node,original);
      node.nodeValue = text(original);
    }
    for (const element of root.querySelectorAll('[title],[aria-label]')) {
      const attributes = originals.get(element) ?? {};
      for (const name of ['title','aria-label']) {
        const original = attributes[name] ?? element.getAttribute(name);
        if (!strings.has(original)) continue;
        attributes[name] = original;
        element.setAttribute(name,text(original));
      }
      originals.set(element,attributes);
    }
  }
  function choose(code) {
    if (!supported.has(code)) return;
    language = code;
    try { localStorage.setItem(storageKey,code); } catch {}
  }
  return {languages,current:() => language,text,apply,choose};
})();
const t = Locale.text;

const Campaign = (() => {
  const key = 'behind-closed-doors-campaign-v1';
  const soundKey = 'behind-closed-doors-sound';
  const rooms = CAMPAIGN_ROOMS;
  const mosaicKey = 'behind-closed-doors-mosaic-v1';
  const mosaicDraftKey = 'behind-closed-doors-mosaic-order-v1';
  const fragmentKey = id => 'behind-closed-doors-fragment-'+id;
  const hasFragment = id => read(fragmentKey(id)) === true;
  const collectFragment = id => write(fragmentKey(id),true);
  const mosaicReady = () => {
    const progress = snapshot();
    return rooms.filter(room => !room.bonus).every(room => hasFragment(room.id) && progress.completed.has(room.id));
  };
  const mosaicComplete = () => read(mosaicKey) === true;
  const correctTiles = order => Array.isArray(order) && order.length===9 && order[0]===0 && order[8]===8 &&
    new Set(order).size===9 && order.every(tile=>Number.isInteger(tile) && tile>=0 && tile<=8);
  const mosaicDraft = () => {
    const saved=read(mosaicDraftKey);
    return correctTiles(saved) ? saved : [0,5,7,2,6,1,4,3,8];
  };
  function completeMosaic(order) {
    if (mosaicReady() && correctTiles(order)) {
      write(mosaicDraftKey,order);
      if(order.every((tile,position)=>tile===position)) write(mosaicKey,true);
    }
    return mosaicComplete();
  }

  function read(name) {
    try {
      return JSON.parse(localStorage.getItem(name));
    } catch { return null; }
  }
  function write(name,value) {
    try { localStorage.setItem(name,JSON.stringify(value)); } catch {}
  }
  function snapshot() {
    const saved = read(key);
    const completed = new Set(Array.isArray(saved?.completed) ? saved.completed : []);
    const levels = Object.fromEntries(rooms.map(room => {
      const current = read(room.saveKey);
      if (current?.won) completed.add(room.id);
      return [room.id,current];
    }));
    return {last:saved?.last,completed,levels};
  }
  function unlocked(room,progress) {
    if (!room) return false;
    if (room.bonus) return mosaicComplete();
    const index = rooms.indexOf(room);
    return index === 0 || progress.completed.has(room.id) || progress.completed.has(rooms[index-1]?.id);
  }
  function freshProgress(room,progress) {
    const current = progress.levels[room.id];
    return Boolean(current && !current.won && room.progressFlags.some(flag => current[flag] === true));
  }
  function continueRoom(progress) {
    const last = rooms.find(room => room.id === progress.last);
    const lastUsable = last && unlocked(last,progress);
    if (lastUsable && !progress.levels[last.id]?.won) return last;
    const unfinished = rooms.filter(room => unlocked(room,progress) && freshProgress(room,progress));
    if (unfinished.length) return unfinished.at(-1);
    if (progress.completed.size) {
      return rooms.find(room => unlocked(room,progress) && !progress.completed.has(room.id));
    }
    return null;
  }
  function storeVisit(id,earned = false) {
    const progress = snapshot();
    if (earned) progress.completed.add(id);
    write(key,{last:id,completed:[...progress.completed]});
  }
  function soundEnabled() {
    try { return localStorage.getItem(soundKey) !== 'off'; } catch { return true; }
  }
  function setSound(enabled) {
    try { localStorage.setItem(soundKey,enabled ? 'on' : 'off'); } catch {}
  }
  return {rooms,snapshot,unlocked,freshProgress,continueRoom,storeVisit,soundEnabled,setSound,
    hasFragment,collectFragment,mosaicReady,mosaicComplete,mosaicDraft,completeMosaic};
})();

const HintKeys = (() => {
  const key = 'behind-closed-doors-hint-keys-v1';
  const packs = [5,15,30];
  function snapshot() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
    return {
      balance: Number.isSafeInteger(saved?.balance) && saved.balance >= 0 ? saved.balance : 3,
      clues: saved?.clues && typeof saved.clues === 'object' ? saved.clues : {},
      rewards: Array.isArray(saved?.rewards) ? saved.rewards : [],
    };
  }
  async function change(edit) {
    function commit() {
      const current = snapshot();
      const outcome = edit(current);
      if (outcome !== 'ok') return outcome;
      try {
        localStorage.setItem(key,JSON.stringify(current));
        return 'ok';
      } catch {
        return 'error';
      }
    }
    return navigator.locks?.request ? navigator.locks.request(key,commit) : commit();
  }
  function reveal(clue,level) {
    return change(current => {
      const shown = current.clues[clue] ?? 0;
      if (shown >= level) return 'already';
      if (shown !== level-1 || current.balance < 1) return 'unavailable';
      current.balance -= 1;
      current.clues[clue] = level;
      return 'ok';
    });
  }
  function reward(room) {
    return change(current => {
      if (current.rewards.includes(room)) return 'already';
      current.rewards.push(room);
      current.balance += 2;
      return 'ok';
    });
  }
  function claimTestPack(amount) {
    return change(current => {
      if (!packs.includes(amount) || !Number.isSafeInteger(current.balance+amount)) return 'unavailable';
      current.balance += amount;
      return 'ok';
    });
  }
  return {key,packs,snapshot,reveal,reward,claimTestPack};
})();

const Investigation = (() => {
  const languageIndex = {ru:0,en:1,es:2,fr:3,de:4};
  const localized = row => row.split('|')[languageIndex[Locale.current()]];
  const evidence = {
    lighthouse:{
      art:'letter',
      title:'Лист 47|Page 47|Página 47|Page 47|Blatt 47',
      date:'18 ноября · 21:10|18 November · 21:10|18 de noviembre · 21:10|18 novembre · 21 h 10|18. November · 21:10',
      body:`18 ноября. Опора № 3. После второго удара волны я снова спустился под настил. Мел, которым обвёл трещину утром, ушёл под воду, а трещина теперь выше мелового следа. Болт вынул рукой. На нём даже нет клейма.

В журнал я вклеил разворот с номерами опор и настоящими размерами болтов. Утром отнесу его инспектору. Дочь уже положила билет на катер рядом с чашкой. Надо ей сказать, чтобы не ехала.

На обороте, другим карандашом: «22:24. Журнал исчез. В шкафу ни одной щепки. Этот лист я вынул, когда пошёл звонить».|
18 November. Pier support No. 3. After the second big wave I went underneath again. The chalk line I drew around the crack this morning was underwater. The crack now runs above it. I pulled a bolt out by hand. It has no maker’s mark.

The journal lists every support and the actual bolt sizes. I’ll take it to the inspector in the morning. My daughter has already left her ferry ticket next to her cup. I have to tell her not to go.

On the back, in finer pencil: “22:24. Journal gone. The cabinet hasn’t been forced. I took this page when I went to make the call.”|
18 de noviembre. Pilar 3. Tras la segunda ola bajé de nuevo. La marca de tiza está bajo el agua y la grieta ya la ha sobrepasado. Saqué un perno con la mano. No lleva marca.

El diario tiene la lista de pilares y las medidas reales. Mañana se lo llevaré al inspector. Mi hija dejó su billete junto a la taza. Tengo que decirle que no tome el ferri.

Al dorso, con otro lápiz: «22:24. Ha desaparecido el diario. El armario está intacto. Arranqué esta hoja cuando salí a llamar».|
18 novembre. Pilier n° 3. Après la deuxième vague, je suis redescendu. Le trait de craie est sous l’eau et la fissure le dépasse. J’ai retiré un boulon à la main. Aucun marquage.

Le journal indique les piliers et les dimensions réelles des boulons. Je l’apporterai à l’inspecteur demain. Ma fille a posé son billet près de sa tasse. Il faut que je lui dise de ne pas prendre le ferry.

Au dos, d’un autre crayon : « 22 h 24. Le journal a disparu. L’armoire est intacte. J’ai pris cette page en allant téléphoner. »|
18. November. Pfeiler Nr. 3. Nach der zweiten Welle bin ich wieder hinunter. Die Kreidelinie liegt unter Wasser, der Riss reicht darüber hinaus. Einen Bolzen zog ich mit der Hand heraus. Keine Kennzeichnung.

Im Journal stehen die Pfeilernummern und die tatsächlichen Bolzenmaße. Morgen bringe ich es zum Prüfer. Meine Tochter hat ihre Fährkarte neben die Tasse gelegt. Ich muss ihr sagen, dass sie nicht fahren soll.

Rückseite, mit anderem Stift: „22:24. Journal weg. Der Schrank ist unversehrt. Dieses Blatt nahm ich mit zum Telefon.“`,
    },
    greenhouse:{
      art:'news',
      title:'Вырезка из «Вестей бухты»|Clipping from the Bay Gazette|Recorte de La Gaceta de la Bahía|Coupure de La Gazette de la baie|Ausschnitt aus dem Buchtenboten',
      date:'19 ноября · утренний выпуск|19 November · morning edition|19 de noviembre · edición matinal|19 novembre · édition du matin|19. November · Morgenausgabe',
      body:`ПРОПАЖА НА МАЯКЕ. У шкафа, откуда исчез судовой журнал, найден красный шарф станционного дежурного Ильи Нестерова. Сторож с причала видел красную полосу в окне мастерской около десяти вечера. Лица он не разглядел.

Полоса набрана со слов сторожа. У нижнего края вырезки приписано: «Это его шарф, я сама зашивала дырку. Но после обеда он ушёл без него. Спросите на кухне, кто остался ночевать в зале ожидания. М. Нестерова».|
LIGHTHOUSE JOURNAL MISSING. Station clerk Ilya Nesterov’s red scarf was found by the cabinet. A watchman saw a red stripe in the workshop window around ten. He never saw a face.

A note in the margin reads: “I know the scarf. I mended the hole myself. But he went out without it that afternoon. Ask at the kitchen who stayed in the station waiting room. M. Nesterova.”|
DESAPARICIÓN EN EL FARO. Hallaron la bufanda roja del ferroviario Ilya Nesterov junto al armario. El vigilante vio una franja roja en la ventana hacia las diez. No vio ningún rostro.

Al margen: «Es su bufanda. Yo misma la remendé. Pero salió sin ella aquella tarde. Pregunten en la cocina quién durmió en la sala de espera. M. Nesterova».|
DISPARITION AU PHARE. L’écharpe rouge du cheminot Ilya Nesterov a été retrouvée près de l’armoire. Vers dix heures, le gardien a vu une bande rouge à la fenêtre. Il n’a pas vu de visage.

En marge : « C’est son écharpe. Je l’ai raccommodée. Mais il est parti sans elle cet après-midi-là. Demandez en cuisine qui a dormi dans la salle d’attente. M. Nesterova. »|
VERSCHWUNDEN IM LEUCHTTURM. Am Schrank lag der rote Schal des Bahnhofswärters Ilja Nesterow. Um zehn sah der Wachmann einen roten Streifen im Fenster. Ein Gesicht sah er nicht.

Am Rand: „Sein Schal, ja. Ich habe ihn selbst geflickt. Aber am Nachmittag ging er ohne ihn. Fragt in der Küche, wer im Wartesaal übernachtet hat. M. Nesterowa.“`,
    },
    kitchen:{
      art:'receipt',
      title:'Талон на ночной ужин|Late supper stub|Vale de la cena|Ticket du repas de nuit|Bon fürs späte Abendessen',
      date:'18 ноября · 21:45–22:20|18 November · 21:45–22:20|18 de noviembre · 21:45–22:20|18 novembre · 21 h 45–22 h 20|18. November · 21:45–22:20',
      body:`«Горин. Один чай с собой, 21:34. Обмотал термос красным шарфом с сушилки. Сказал, завтра вернёт».

Ниже — список для подачи в зал ожидания: «Шесть порций. Нестеров встречал людей с первого автобуса в 21:45 и носил тарелки, пока в 22:20 не подошёл последний. Смотрительница попросила подпись, у них на станции сломались часы».

Подпись повара и штамп станции. От зала ожидания до маяка даже летом полчаса пешком.|
“Gorin. One tea to go, 21:34. Wrapped his flask in the red scarf from the drying rack. Said he’d bring it back tomorrow.”

Waiting room order: “Six bowls. Nesterov welcomed passengers off the first bus at 21:45 and served them until the last bus at 22:20. The steward asked him to sign since the station clock was broken.”

Signed by the cook and stamped at the station. Even in summer, the lighthouse is half an hour away on foot.|
«Gorin. Un té para llevar, 21:34. Envolvió el termo con la bufanda roja que se secaba. Dijo que la devolvería mañana».

Sala de espera: «Seis platos. Nesterov recibió el primer autobús a las 21:45 y sirvió hasta que llegó el último a las 22:20».

Firma del cocinero y sello de la estación. El faro está a media hora a pie, incluso en verano.|
« Gorin. Un thé à emporter, 21 h 34. A pris l’écharpe rouge qui séchait pour envelopper son thermos. La rapportera demain. »

Salle d’attente : « Six portions. Nesterov a accueilli le premier bus à 21 h 45 et servi jusqu’au dernier, à 22 h 20. »

Signature du cuisinier et cachet de la gare. Même l’été, il faut une demi-heure à pied pour rejoindre le phare.|
„Gorin. Tee zum Mitnehmen, 21:34. Wickelte seinen Thermosbehälter in den roten Schal vom Wäscheständer. Will ihn morgen zurückbringen.“

Wartesaal: „Sechs Portionen. Nesterow empfing den ersten Bus um 21:45 und servierte bis zur Ankunft des letzten um 22:20.“

Unterschrift des Kochs und Stempel. Zum Leuchtturm läuft man selbst im Sommer eine halbe Stunde.`,
    },
    rail:{
      art:'manifest',
      title:'Копия грузовой накладной|Freight waybill copy|Copia de la carta de porte|Copie du bordereau de fret|Kopie des Frachtbriefs',
      date:'18 ноября · 22:12|18 November · 22:12|18 de noviembre · 22:12|18 novembre · 22 h 12|18. November · 22:12',
      body:`Отправитель: М. Горин. Груз: рама № 4, пустая. Взято на борт у маячного причала, 22:12. К получению: склад за типографией, до открытия набережной.

Квитанция расщеплена у сгиба. Под ней — копирка с записью из другого бланка: «18:40. Подрядчику Горину выдан запасной ключ. Подходит к служебной двери и шкафу с журналами. Вернуть утром». На полях лодочник записал вес рамы дважды. Один раз — без груза, второй — почти на полкило больше.|
Sender: M. Gorin. Cargo: frame No. 4, empty. Loaded at the lighthouse landing, 22:12. Hold at the warehouse behind the print shop until the waterfront reopens.

The fold exposes a carbon copy of another form: “18:40. Spare key issued to contractor Gorin. Opens both service door and log cabinet. Return in the morning.” The boatman weighed the frame twice. The second time it was nearly half a kilo heavier.|
Remitente: M. Gorin. Carga: marco n.º 4, vacío. Embarque en el faro, 22:12. Destino: almacén tras la imprenta.

Bajo el pliegue hay un calco: «18:40. Entregada al contratista Gorin una llave de la puerta de servicio y del armario de diarios». El barquero pesó el marco dos veces. La segunda pesaba casi medio kilo más.|
Expéditeur : M. Gorin. Fret : cadre n° 4, vide. Embarqué au phare, 22 h 12. Destination : entrepôt derrière l’imprimerie.

Dans le pli, un double carbone : « 18 h 40. Double de la porte de service et de l’armoire des journaux remis à l’entrepreneur Gorin. » Le batelier a pesé le cadre deux fois. Presque un demi-kilo de plus au second passage.|
Absender: M. Gorin. Fracht: Rahmen Nr. 4, leer. Verladen am Leuchtturm, 22:12. Ziel: Lager hinter der Druckerei.

In der Falte steckt ein Durchschlag: „18:40. Ersatzschlüssel für Diensttür und Journalschrank an Bauunternehmer Gorin ausgehändigt.“ Der Fährmann wog den Rahmen zweimal. Beim zweiten Mal war er fast ein halbes Kilo schwerer.`,
    },
    studio:{
      art:'film',
      title:'Контактный отпечаток|Contact print|Hoja de contactos|Planche-contact|Kontaktabzug',
      date:'18 ноября · кадры 6–8|18 November · frames 6–8|18 de noviembre · fotogramas 6–8|18 novembre · vues 6–8|18. November · Bilder 6–8',
      body:`Кадр 6. В окне маяка человек держит термос. На стекле — только красный отблеск от тряпки вокруг термоса.

Кадр 7. У служебного стола открыта задняя стенка рамы с выжженной цифрой 4. Человек задвигает туда толстую книгу с латунными уголками. Перстень на руке тот же, что на портрете Горина из газетного архива.

Кадр 8. Над башней белая вспышка. На конверте лаборант написал: «Плёнку снимал через бухту. Часы в камере сбились. Последние два кадра сняты с разницей в десять секунд».|
Frame 6. A figure by the lighthouse window is holding a flask. The red in the glass is the reflection of the cloth wrapped around it.

Frame 7. The back of a picture frame marked 4 is open. The figure slides in a thick book with brass corners. The ring on his hand matches Gorin’s in the newspaper archive.

Frame 8. A white flash above the tower. The technician wrote on the envelope: “Shot from across the bay. Camera clock was wrong. Last two exposures ten seconds apart.”|
Fotograma 6. Una figura sostiene un termo. El rojo de la ventana es el reflejo del paño que lo envuelve.

Fotograma 7. Alguien mete un libro con esquinas de latón en el reverso abierto del marco 4. Lleva el mismo anillo que Gorin en el retrato del periódico.

Fotograma 8. Un destello blanco sobre la torre. «Tomado desde la otra orilla. Reloj de la cámara desajustado. Diez segundos entre las dos últimas tomas».|
Vue 6. Une silhouette tient un thermos. Le rouge dans la vitre vient du tissu qui l’enveloppe.

Vue 7. Un homme glisse un livre aux coins de laiton derrière le cadre n° 4. Il porte la même bague que Gorin sur le portrait du journal.

Vue 8. Un éclair blanc au-dessus de la tour. « Pris depuis l’autre rive. Horloge de l’appareil déréglée. Dix secondes entre les deux dernières vues. »|
Bild 6. Jemand hält eine Thermosflasche. Das Rot im Fenster ist die Spiegelung des Tuchs darum.

Bild 7. Der Mann schiebt ein Buch mit Messingecken in die offene Rückwand von Rahmen Nr. 4. Er trägt denselben Ring wie Gorin auf dem Zeitungsfoto.

Bild 8. Weißer Blitz über dem Turm. „Vom anderen Ufer aufgenommen. Kamerauhr verstellt. Zehn Sekunden zwischen den letzten beiden Bildern.“`,
    },
    observatory:{
      art:'letter',
      title:'Отметка дежурного астронома|Night observer’s log|Registro del astrónomo de guardia|Relevé de l’astronome de garde|Aufzeichnung der Nachtwache',
      date:'18 ноября · 21:56|18 November · 21:56|18 de noviembre · 21:56|18 novembre · 21 h 56|18. November · 21:56',
      body:`«21:56:40, по хронометру. Одиночный белый разряд над маяком. Перегорел ввод на западной стене. Больше вспышек за ночь не было».

Дежурный сверял хронометр по эфирному сигналу. Рядом есть запись о сбившихся станционных часах: «Стоят на 22:05, стрелки переводили вручную ещё до грозы. Ждать мастера».

Кадр с книгой сделан в 21:56:30. В это время Нестеров уже подавал ужин в зале ожидания.|
“21:56:40 by chronometer. Single white flash above the lighthouse. The feed on the west wall burnt out. No further flashes that night.”

The observer set his chronometer by the radio time signal. A note alongside reads: “Station clock stopped at 22:05. Hands moved manually before the storm. Awaiting repair.”

That puts the frame with the book at 21:56:30. Nesterov was already serving supper in the waiting room.|
«21:56:40, por cronómetro. Un único destello blanco sobre el faro. Ningún otro en toda la noche».

El astrónomo ajustó su cronómetro por radio. «El reloj de la estación marca las 22:05 desde antes de la tormenta».

La toma del libro es de las 21:56:30. Nesterov ya servía la cena en la estación.|
« 21 h 56 min 40 s au chronomètre. Un seul éclair blanc au-dessus du phare de toute la nuit. »

Le chronomètre est réglé par signal radio. « L’horloge de la gare est arrêtée à 22 h 05 depuis avant l’orage. »

La photo du livre date donc de 21 h 56 min 30 s. Nesterov servait déjà le repas à la gare.|
„21:56:40 laut Chronometer. Ein einziger weißer Blitz über dem Leuchtturm in der ganzen Nacht.“

Der Chronometer wurde per Funksignal gestellt. „Die Bahnhofsuhr steht seit vor dem Gewitter auf 22:05.“

Das Buch wurde um 21:56:30 fotografiert. Nesterow servierte da bereits im Wartesaal.`,
    },
    printshop:{
      art:'proof',
      title:'Невыпущенная полоса|Unpublished proof|Prueba de imprenta sin publicar|Épreuve non publiée|Unveröffentlichter Andruck',
      date:'17 ноября · пробный оттиск|17 November · press proof|17 de noviembre · prueba|17 novembre · épreuve|17. November · Andruck',
      body:`Текст вычеркнут красным. Под графой «Усиленный морской крепёж, опоры 1–8» стоит подпись Матвея Горина. В приложенной складской ведомости по той же накладной — обычные болты меньшего диаметра. Остаток денег списан как оплата уже выполненного монтажа.

Наборщик оставил записку: «Не пустили в тираж. Сказали, бумаги можно истолковать по-разному и нужен независимый замер. Смотритель болты уже мерил и записал размеры в судовой журнал. Инспектор приезжает утренним катером».|
The text is struck out in red. Matvey Gorin signed for reinforced marine fasteners for supports 1–8. The warehouse copy of the same invoice lists ordinary bolts of a smaller diameter. The remaining money was booked as labour already completed.

The typesetter left a note: “They stopped the press. Said we’d need an independent measurement. The keeper already measured the bolts and wrote it in the journal. The inspector arrives on the morning ferry.”|
Texto tachado en rojo. Matvey Gorin firmó la recepción de pernos marinos reforzados. La copia del almacén indica pernos corrientes de menor diámetro. El dinero sobrante se declaró como mano de obra.

Nota del tipógrafo: «Pararon la tirada. Quieren medidas independientes. El farero ya las anotó en el diario. El inspector llega en el ferri de la mañana».|
Texte barré en rouge. Matveï Gorin a signé pour des boulons marins renforcés. La copie du dépôt indique des boulons ordinaires plus fins. Le solde a été comptabilisé en main-d’œuvre.

Mot du typographe : « Tirage arrêté. Ils veulent une mesure indépendante. Le gardien a déjà noté les dimensions dans le journal. L’inspecteur arrive par le ferry du matin. »|
Rot gestrichen. Matwei Gorin quittierte verstärkte Schiffsbolzen. Die Lagerkopie nennt gewöhnliche, dünnere Bolzen. Der Restbetrag wurde als bereits geleistete Arbeit verbucht.

Notiz des Setzers: „Druck gestoppt. Sie wollen unabhängige Messungen. Der Wärter hat sie ins Journal geschrieben. Der Prüfer kommt mit der Morgenfähre.“`,
    },
  };
  const brief = `Ночью, пока бухту трепал шторм, из шкафа на маяке пропал судовой журнал. Утром здесь ждут инспектора, а газета уже назвала подозреваемого. Собери материалы, сопоставь свидетельства и составь заключение.|
While the storm battered the bay, a journal vanished from the lighthouse cabinet. An inspector is due in the morning, and the papers already have a suspect. Collect the records and compare the accounts.|
Durante la tormenta desapareció un diario del armario del faro. El inspector llega por la mañana y el periódico ya tiene sospechoso. Reúne las pruebas y contrasta las versiones.|
Pendant la tempête, un journal a disparu de l’armoire du phare. Un inspecteur est attendu le matin et la presse a déjà un suspect. Réunis les pièces et confronte les témoignages.|
Während des Sturms verschwand ein Journal aus dem Leuchtturmschrank. Morgens kommt der Prüfer, die Zeitung hat schon einen Verdächtigen. Sammle die Belege und vergleiche die Aussagen.`;
  const ending = `В 05:40 лодочник открыл склад за типографией. Раму № 4 он узнал по весу. Из-за её задней стенки достали судовой журнал. На корешке осталась полоса красной шерсти: Горин обернул книгу шарфом перед тем, как вложить её в раму. Сам шарф он оставил у шкафа.

Инспектор перенаправил утренний катер к старой пристани. Когда сняли настил у третьей опоры, два болта упали в воду сами. На следующий день «Вести бухты» напечатали опровержение и рядом — имена тех, кому Илья Нестеров разносил ужин в ту ночь.

Смотритель бережно вклеил лист 47 обратно. Билет дочери лежал между страницами, сухой и с целым уголком.|
At 05:40 the boatman opened the warehouse behind the print shop. He recognised frame No. 4 by its weight. The journal was behind its backing. A strand of red wool was caught on the spine: Gorin had wrapped the book in the scarf before fitting it into the frame. He had left the scarf itself by the cabinet.

The inspector diverted the morning ferry to the old landing. Two bolts fell into the water when the boards over support No. 3 came up. The next day, the Gazette printed a correction and the names of the passengers Ilya Nesterov had fed that night.

The keeper pasted page 47 back in. His daughter’s ticket lay between the pages, dry and unpunched.|
A las 05:40 el barquero abrió el almacén. Reconoció el marco 4 por su peso. Detrás estaba el diario, con un hilo rojo en el lomo: Gorin había envuelto el diario con la bufanda antes de encajarlo en el marco. Dejó la bufanda junto al armario.

El inspector desvió el ferri al viejo embarcadero. Al levantar las tablas del pilar 3, dos pernos cayeron al agua. El periódico publicó una rectificación y los nombres de las personas a las que Nesterov dio de cenar.

El farero pegó de nuevo la página 47. Entre las hojas guardó el billete intacto de su hija.|
À 5 h 40, le batelier a ouvert l’entrepôt. Il a reconnu le cadre n° 4 à son poids. Le journal se trouvait derrière, un fil rouge pris dans sa reliure : Gorin avait enveloppé le livre dans l’écharpe avant de le glisser dans le cadre. Il avait laissé l’écharpe près de l’armoire.

L’inspecteur a dérouté le ferry vers le vieux quai. En soulevant les planches du pilier n° 3, deux boulons sont tombés à l’eau. La Gazette a publié un rectificatif et les noms des voyageurs servis par Nesterov.

Le gardien a recollé la page 47. Le billet intact de sa fille reposait entre les pages.|
Um 05:40 öffnete der Fährmann das Lager. Er erkannte Rahmen Nr. 4 am Gewicht. Dahinter lag das Journal, ein roter Wollfaden am Rücken: Gorin hatte das Buch vor dem Einlegen in den Rahmen in den Schal gewickelt. Den Schal ließ er am Schrank zurück.

Der Prüfer leitete die Fähre zur alten Anlegestelle um. Beim Abheben der Bohlen über Pfeiler Nr. 3 fielen zwei Bolzen ins Wasser. Die Zeitung druckte eine Richtigstellung und die Namen der Reisenden, denen Nesterow das Abendessen gebracht hatte.

Der Wärter klebte Blatt 47 wieder ein. Die trockene, unbenutzte Fahrkarte seiner Tochter lag zwischen den Seiten.`;
  const questions = [
    {label:'Кто забрал журнал?', choices:['Илья Нестеров','Матвей Горин','Смотритель маяка'], answer:1, sources:['studio','kitchen','observatory']},
    {label:'Как его вывезли?', choices:['В чайном термосе','В ящике с крепежом','За задней стенкой рамы'], answer:2, sources:['studio','rail']},
    {label:'Зачем его забрали?', choices:['Скрыть подмену крепежа','Перепродать старый журнал','Спрятать маршрут катера'], answer:0, sources:['printshop','lighthouse']},
  ];
  function artwork(id,ctx,width,height) {
    const item = evidence[id];
    const art = item.art;
    const paper = {letter:'#e8d5a5',news:'#dfcba2',receipt:'#f4e3b8',manifest:'#b4cac0',film:'#ded4b6',proof:'#e6c6b0'};
    ctx.fillStyle = paper[art];
    ctx.fillRect(0,0,width,height);
    ctx.strokeStyle = '#58462f';
    ctx.lineWidth = 3;
    ctx.strokeRect(10,10,width-20,height-20);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#362e27';
    ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText(localized(item.title),width*.5,46,width-40);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(localized(item.date),width*.5,height-20,width-42);
    if (art === 'film') {
      const gap = 8;
      const frameWidth = (width-48-gap*2)/3;
      for(let index=0;index<3;index++) {
        const x = 24+index*(frameWidth+gap);
        ctx.fillStyle = '#353a37';
        ctx.fillRect(x,64,frameWidth,height-103);
        ctx.fillStyle = '#777c6c';
        ctx.fillRect(x+6,72,frameWidth-12,height-120);
        ctx.strokeStyle = '#cbbd9e';
        ctx.strokeRect(x+15,84,frameWidth-30,height-142);
        if (index===0) {
          ctx.fillStyle = '#9b4738';
          ctx.fillRect(x+frameWidth*.40,110,frameWidth*.32,15);
          ctx.fillStyle = '#c8c0a9';
          ctx.fillRect(x+frameWidth*.48,99,frameWidth*.18,50);
        } else if (index===1) {
          ctx.fillStyle = '#3e4134';
          ctx.fillRect(x+20,91,frameWidth-40,height-158);
          ctx.fillStyle = '#c0a77c';
          ctx.fillRect(x+39,109,frameWidth-65,39);
          ctx.fillStyle = '#312e2a';
          ctx.fillText('4',x+28,110);
        } else {
          ctx.fillStyle = '#3b4544';
          ctx.fillRect(x+frameWidth*.37,114,frameWidth*.24,64);
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#fff2cd';
          ctx.beginPath();
          ctx.moveTo(x+frameWidth*.64,77);
          ctx.lineTo(x+frameWidth*.45,102);
          ctx.lineTo(x+frameWidth*.59,98);
          ctx.lineTo(x+frameWidth*.47,121);
          ctx.stroke();
        }
      }
      return;
    }
    const columns = art==='news' ? 2 : 1;
    const columnWidth = (width-58)/columns;
    ctx.fillStyle = art==='manifest' ? '#526c63' : '#74604d';
    for(let column=0;column<columns;column++) {
      for(let line=0;line<7;line++) {
        const lineWidth = (columnWidth-11)*(line%3===2 ? .64 : .93);
        ctx.fillRect(26+columnWidth*column,70+14*line,lineWidth,line%3===0 ? 3 : 2);
      }
    }
    if (art==='proof' || art==='manifest' || art==='receipt') {
      ctx.strokeStyle = art==='manifest' ? '#427672' : '#a24d3b';
      ctx.lineWidth = 4;
      ctx.save();
      ctx.translate(width*.75,height*.63);
      ctx.rotate(-.27);
      ctx.strokeRect(-35,-16,70,32);
      ctx.beginPath();
      ctx.moveTo(-26,5);
      ctx.lineTo(-8,-5);
      ctx.lineTo(3,3);
      ctx.lineTo(26,-8);
      ctx.stroke();
      ctx.restore();
    }
  }
  const prefix = 'north-bay-investigation-v1:';
  function read(key) {
    try { return localStorage.getItem(prefix+key) === '1'; } catch { return false; }
  }
  function write(key) {
    try { localStorage.setItem(prefix+key,'1'); } catch { return false; }
    return true;
  }
  function complete(answers) {
    if (!Object.keys(evidence).every(read)) return false;
    const correct = questions.every(({answer,sources},index) =>
      answers[index]?.choice === answer && sources.includes(answers[index]?.source));
    return correct && write('solved');
  }
  return {
    entries:Object.keys(evidence),
    document(id) {
      const item = evidence[id];
      if (!item) return null;
      return {art:item.art,title:localized(item.title),date:localized(item.date),body:localized(item.body)};
    },
    artwork,
    has:read,
    add:id => Object.hasOwn(evidence,id) && write(id),
    solved:() => read('solved'),
    complete,
    questions:questions.map(({label,choices}) => ({label,choices})),
    brief:() => localized(brief),
    ending:() => localized(ending),
  };
})();
