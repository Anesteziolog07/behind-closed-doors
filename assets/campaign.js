const CAMPAIGN_ROOMS = [{"id": "lighthouse", "title": "Последний сигнал", "caption": "Мастерская смотрителя после шторма.", "href": "lighthouse.html", "cover": "assets/cover-lighthouse.jpg", "saveKey": "lighthouse-last-signal-v1", "progressFlags": ["drawer", "diskFound", "cabinet", "lensFound", "relayTouched", "lit", "chest", "keyFound"]}, {"id": "greenhouse", "title": "Зимняя оранжерея", "caption": "Саженцы для побережья ждут полива.", "href": "greenhouse.html", "cover": "assets/cover-greenhouse.jpg", "saveKey": "winter-greenhouse-v1", "progressFlags": ["drawer", "trayMoved", "elbowFound", "elbowIn", "waterOn", "keyFound"]}];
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
  return {rooms,snapshot,unlocked,freshProgress,continueRoom,storeVisit,soundEnabled,setSound};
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
