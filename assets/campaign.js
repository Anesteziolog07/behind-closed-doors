const CAMPAIGN_ROOMS = [{"id": "lighthouse", "title": "Последний сигнал", "caption": "Мастерская смотрителя после шторма.", "href": "lighthouse.html", "cover": "assets/cover-lighthouse.jpg", "saveKey": "lighthouse-last-signal-v1", "progressFlags": ["cellFound", "drawer", "diskFound", "cabinet", "lensFound", "fuseFound", "relayTouched", "lit", "chest", "keyFound"], "bonus": false}, {"id": "greenhouse", "title": "Зимняя оранжерея", "caption": "Саженцы для побережья ждут полива.", "href": "greenhouse.html", "cover": "assets/cover-greenhouse.jpg", "saveKey": "winter-greenhouse-v1", "progressFlags": ["benchKeyFound", "drawer", "trayMoved", "elbowFound", "elbowIn", "seedboxOpen", "wheelFound", "waterOn", "keyFound"], "bonus": false}, {"id": "kitchen", "title": "Кухня садовника", "caption": "Тёплая кухня над летним садом.", "href": "kitchen.html", "cover": "assets/cover-kitchen.jpg", "saveKey": "north-bay-kitchen-v1", "progressFlags": ["auxFound", "started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "rail", "title": "Станция на перевале", "caption": "Дежурная комната у горной железной дороги.", "href": "rail.html", "cover": "assets/cover-rail.jpg", "saveKey": "north-bay-rail-v1", "progressFlags": ["auxFound", "started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "studio", "title": "Монтажная", "caption": "Старая киноплёнка и город под дождём.", "href": "studio.html", "cover": "assets/cover-studio.jpg", "saveKey": "north-bay-studio-v1", "progressFlags": ["auxFound", "started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "observatory", "title": "Ночная обсерватория", "caption": "Звёздная карта над облаками.", "href": "observatory.html", "cover": "assets/cover-observatory.jpg", "saveKey": "north-bay-observatory-v1", "progressFlags": ["auxFound", "started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "printshop", "title": "Типография у канала", "caption": "Ручной пресс в доме на берегу канала.", "href": "printshop.html", "cover": "assets/cover-printshop.jpg", "saveKey": "north-bay-printshop-v1", "progressFlags": ["auxFound", "started", "partFound", "engineRun", "keyFound"], "bonus": false}, {"id": "archive", "title": "Тайный архив", "caption": "Комната за собранным панно.", "href": "archive.html", "cover": "assets/view-archive.jpg", "saveKey": "north-bay-archive-v1", "progressFlags": ["auxFound", "started", "partFound", "engineRun", "keyFound"], "bonus": true}];
const INVESTIGATION_ROOM_COUNT = 50;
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
Пустой гроб|The Empty Coffin|El ataúd vacío|Le cercueil vide|Der leere Sarg
Улики {0} / {1}|Evidence {0} / {1}|Pruebas {0} / {1}|Indices {0} / {1}|Belege {0} / {1}
Найденные в комнатах документы будут появляться здесь.|Documents you find in the rooms will appear here.|Aquí aparecerán los documentos que encuentres en las salas.|Les documents trouvés dans les pièces apparaîtront ici.|Hier erscheinen die in den Räumen gefundenen Dokumente.
Осмотреть документ|Examine document|Examinar documento|Examiner le document|Dokument ansehen
Документ добавлен в материалы дела.|Document filed as evidence.|Documento añadido al expediente.|Document ajouté au dossier.|Dokument zur Fallakte hinzugefügt.
Продолжить осмотр|Keep looking|Seguir explorando|Poursuivre la visite|Weiter umsehen
Открыть папку дела|Open case file|Abrir expediente|Ouvrir le dossier|Fallakte öffnen
Составить заключение|Draw a conclusion|Formular una conclusión|Établir une conclusion|Schlussfolgerung ziehen
Пройди комнату {0} и собери все материалы дела.|Complete room {0} and collect every piece of evidence.|Completa la sala {0} y reúne todas las pruebas.|Termine la pièce {0} et réunis toutes les pièces du dossier.|Schließe Raum {0} ab und sammle alle Belege.
В этой версии доступны материалы из {0} комнат.|This version has evidence in {0} rooms.|Esta versión tiene pruebas en {0} salas.|Cette version contient des indices dans {0} pièces.|Diese Version enthält Belege in {0} Räumen.
Глава {0} · Комнаты {1}–{2}|Chapter {0} · Rooms {1}–{2}|Capítulo {0} · Salas {1}–{2}|Chapitre {0} · Pièces {1}–{2}|Kapitel {0} · Räume {1}–{2}
Комната {0} · {1}|Room {0} · {1}|Sala {0} · {1}|Pièce {0} · {1}|Raum {0} · {1}
Пропущенные материалы|Missed evidence|Pruebas que faltan|Pièces manquantes|Übersehene Belege
Предъявить обвинение|Make the accusation|Presentar la acusación|Présenter l’accusation|Anklage erheben
Развязка|Resolution|Desenlace|Dénouement|Auflösung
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
Горшок с цветами|Flowerpot|Maceta con flores|Pot de fleurs|Blumentopf
Приподнять крышку|Lift the lid|Levantar la tapa|Soulever le couvercle|Deckel anheben
Перевести семафор|Change the signal|Cambiar la señal|Changer le signal|Signal umstellen
Прожектор|Studio light|Foco de estudio|Projecteur|Scheinwerfer
Повернуть глобус|Spin the globe|Girar el globo|Faire tourner le globe|Globus drehen
Пробные оттиски|Proof prints|Pruebas de imprenta|Épreuves|Probedrucke
Картотека|Card catalogue|Fichero|Fichier|Kartei
Батарейка|Battery|Pila|Pile|Batterie
Часы смотрителя|Keeper’s clock|Reloj del farero|Pendule du gardien|Uhr des Wärters
Открыть отсек|Open the compartment|Abrir el compartimento|Ouvrir le compartiment|Fach öffnen
Закрыть отсек|Close the compartment|Cerrar el compartimento|Fermer le compartiment|Fach schließen
Взять батарейку|Take the battery|Coger la pila|Prendre la pile|Batterie nehmen
Вставить батарейку|Insert the battery|Insertar la pila|Insérer la pile|Batterie einsetzen
Выключатель света|Light switch|Interruptor de luz|Interrupteur|Lichtschalter
Открыть|Open|Abrir|Ouvrir|Öffnen
Закрыть|Close|Cerrar|Fermer|Schließen
Тумба|Cupboard|Armario bajo|Meuble bas|Unterschrank
внизу шкафа. Батарейка — в часах.|below the coats. Battery in the clock.|bajo los abrigos. Pila en el reloj.|sous les manteaux. Pile dans la pendule.|unter den Mänteln. Batterie in der Uhr.
На нижней дверце шкафа есть знак батарейки.|There is a battery symbol on the lower wardrobe door.|Hay una pila dibujada en la puerta inferior del armario.|Une pile est dessinée sur la porte du bas de l’armoire.|Auf der unteren Schranktür ist ein Batteriesymbol.
Открой крышку под циферблатом настенных часов и возьми батарейку.|Open the cover below the clock face and take the battery.|Abre la tapa bajo la esfera del reloj y coge la pila.|Ouvre le cache sous le cadran de la pendule et prends la pile.|Öffne die Klappe unter dem Zifferblatt und nimm die Batterie.
Внизу платяного шкафа лежит предохранитель.|The spare fuse is at the bottom of the wardrobe.|Hay un fusible en la parte inferior del armario.|Un fusible se trouve en bas de l’armoire.|Die Sicherung liegt unten im Kleiderschrank.
Вставь батарейку в правую нижнюю дверцу и возьми предохранитель.|Put the battery in the lower right door and take the fuse.|Coloca la pila en la puerta inferior derecha y coge el fusible.|Insère la pile dans la porte en bas à droite et prends le fusible.|Setze die Batterie unten rechts in die Schranktür ein und nimm die Sicherung.
Ключ от стола|Workbench key|Llave de la mesa|Clé de l’établi|Schlüssel zur Werkbank
Взять ключ от стола|Take the workbench key|Coger la llave de la mesa|Prendre la clé de l’établi|Werkbankschlüssel nehmen
Открыть ключом|Unlock with the key|Abrir con la llave|Ouvrir avec la clé|Aufschließen
На ящике стола есть замочная скважина.|There is a keyhole in the workbench drawer.|El cajón de la mesa tiene cerradura.|Le tiroir de l’établi a une serrure.|Die Schublade hat ein Schlüsselloch.
Открой правую дверцу тумбы под горшками рядом с дверью.|Open the right cupboard door under the pots near the exit.|Abre la puerta derecha del armario bajo las macetas junto a la salida.|Ouvre la porte droite du meuble sous les pots près de la sortie.|Öffne die rechte Schranktür unter den Töpfen beim Ausgang.
У ключа короткая бородка.|The key has a short bit.|La llave tiene dientes cortos.|La clé a des dents courtes.|Der Schlüssel hat einen kurzen Bart.
Открой ключом ящик стола для рассады.|Unlock the potting bench drawer with the key.|Abre con la llave el cajón de la mesa de cultivo.|Ouvre le tiroir de l’établi de rempotage avec la clé.|Öffne die Schublade am Pflanztisch mit dem Schlüssel.
Термометр|Thermometer|Termómetro|Thermomètre|Thermometer
Жетон станции|Station token|Ficha de la estación|Jeton de la gare|Bahnhofsmarke
Светофильтр|Colour filter|Filtro de color|Filtre couleur|Farbfilter
Лунный фильтр|Moon filter|Filtro lunar|Filtre lunaire|Mondfilter
Ролик подачи|Feed roller|Rodillo de arrastre|Rouleau d’entraînement|Einzugsrolle
Кольцо шифра|Cipher ring|Anillo de cifrado|Anneau de chiffrement|Chiffrierring
Взять предмет|Take|Coger|Prendre|Nehmen
Установить предмет|Fit|Instalar|Installer|Einsetzen
Где раньше пекли хлеб?|Where did they bake bread?|¿Dónde horneaban el pan?|Où faisait-on cuire le pain ?|Wo wurde früher Brot gebacken?
Открой дверцу духовки под кастрюлей.|Open the oven below the pot.|Abre el horno debajo de la olla.|Ouvre le four sous la marmite.|Öffne den Ofen unter dem Topf.
Станционные часы остановились.|The station clock has stopped.|El reloj de la estación se ha parado.|L’horloge de la gare s’est arrêtée.|Die Bahnhofsuhr ist stehen geblieben.
Выставь время первого рейса на часах под чемоданами.|Set the clock below the suitcases to the first departure time.|Pon en el reloj bajo las maletas la hora de la primera salida.|Règle l’horloge sous les valises sur l’heure du premier départ.|Stelle auf der Uhr unter den Koffern die erste Abfahrtszeit ein.
На экране телевизора есть подсказка.|There is a clue on the TV screen.|Hay una pista en la pantalla del televisor.|Un indice se trouve sur l’écran de télévision.|Auf dem Fernseher gibt es einen Hinweis.
Включи телевизор пультом и найди отмеченный ящик картотеки.|Use the remote to turn on the TV. Find the marked file drawer.|Enciende la tele con el mando y busca el cajón marcado del fichero.|Allume la télé avec la télécommande et cherche le tiroir indiqué du fichier.|Schalte den Fernseher mit der Fernbedienung ein und suche die markierte Schublade.
Узоры на стене проявляются в темноте.|The marks on the wall glow in the dark.|Las marcas de la pared brillan en la oscuridad.|Les signes au mur brillent dans le noir.|Im Dunkeln leuchten die Zeichen an der Wand.
Погаси свет. Код на стене у окна открывает ящик за правой дверцей тумбы.|Turn off the light. The code by the window opens the drawer behind the right cupboard door.|Apaga la luz. El código junto a la ventana abre el cajón tras la puerta derecha del mueble.|Éteins la lumière. Le code près de la fenêtre ouvre le tiroir derrière la porte droite du meuble.|Schalte das Licht aus. Der Code am Fenster öffnet die Schublade hinter der rechten Schranktür.
В тумбе под книгами есть пометка переплётчика.|The bookbinder left a mark in the cupboard under the books.|El encuadernador dejó una nota en el armario bajo los libros.|Le relieur a laissé une note dans le meuble sous les livres.|Im Schrank unter den Büchern liegt eine Notiz des Buchbinders.
Открой левую дверцу. Вытяни книги в указанном порядке.|Open the left door. Pull out the books in the order shown.|Abre la puerta izquierda. Saca los libros en el orden indicado.|Ouvre la porte gauche. Tire les livres dans l’ordre indiqué.|Öffne die linke Tür. Ziehe die Bücher in der gezeigten Reihenfolge heraus.
В тумбе под окном есть схема каталога.|There is a catalogue diagram in the cupboard by the window.|Hay un esquema del catálogo en el armario junto a la ventana.|Un schéma du catalogue se trouve dans le meuble près de la fenêtre.|Im Schrank am Fenster ist ein Plan der Kartei.
Открой обе дверцы тумбы. Совмести отмеченные строку и столбец в картотеке.|Open both cupboard doors. Find where the marked row and column meet in the filing cabinet.|Abre ambas puertas del armario. Busca el cruce de la fila y la columna marcadas en el fichero.|Ouvre les deux portes. Cherche le tiroir à l’intersection de la ligne et de la colonne indiquées.|Öffne beide Schranktüren. Suche in der Kartei den Schnittpunkt der markierten Zeile und Spalte.
На основании устройства есть второе гнездо.|There is another socket on the base of the device.|Hay otro hueco en la base del aparato.|Il y a un second logement sur le socle de l’appareil.|Am Sockel des Geräts ist eine zweite Aussparung.
Поставь круглую деталь в гнездо с таким же знаком.|Fit the round part into the socket with the matching symbol.|Coloca la pieza redonda en el hueco con el mismo símbolo.|Place la pièce ronde dans le logement portant le même symbole.|Setze das runde Teil in die Aussparung mit dem gleichen Zeichen.
Станционные часы|Station clock|Reloj de la estación|Horloge de la gare|Bahnhofsuhr
Перевести часы|Advance the hour hand|Adelantar la hora|Avancer les heures|Stundenzeiger vorstellen
Перевести минуты|Advance the minute hand|Adelantar los minutos|Avancer les minutes|Minutenzeiger vorstellen
Духовка|Oven|Horno|Four|Backofen
Открыть духовку|Open the oven|Abrir el horno|Ouvrir le four|Backofen öffnen
Закрыть духовку|Close the oven|Cerrar el horno|Fermer le four|Backofen schließen
Выдвинуть ящик {0}|Slide drawer {0}|Mover el cajón {0}|Faire coulisser le tiroir {0}|Schublade {0} verschieben
Задвинуть ящик {0}|Close drawer {0}|Cerrar el cajón {0}|Fermer le tiroir {0}|Schublade {0} schließen
Передвинуть подушку|Move the cushion|Mover el cojín|Déplacer le coussin|Kissen verschieben
Стакан чая|Glass of tea|Vaso de té|Verre de thé|Teeglas
Штормовой фонарь|Storm lantern|Farol de tormenta|Lampe-tempête|Sturmlaterne
Спасательный круг|Life ring|Aro salvavidas|Bouée de sauvetage|Rettungsring
Комод|Chest of drawers|Cómoda|Commode|Kommode
Тумба под сейфом|Cabinet below the safe|Armario bajo la caja fuerte|Meuble sous le coffre|Schränkchen unter dem Tresor
Дверца {0}|Cupboard door {0}|Puerta {0}|Porte {0}|Schranktür {0}
Книжная полка|Bookshelf|Estantería|Étagère|Bücherregal
Передвинуть книгу {0}|Move book {0}|Mover el libro {0}|Déplacer le livre {0}|Buch {0} verschieben
Задвинуть ящик|Close the drawer|Cerrar el cajón|Fermer le tiroir|Schublade schließen
Платяной шкаф|Wardrobe|Ropero|Penderie|Kleiderschrank
Открыть шкаф|Open the wardrobe|Abrir el ropero|Ouvrir la penderie|Schrank öffnen
Закрыть шкаф|Close the wardrobe|Cerrar el ropero|Fermer la penderie|Schrank schließen
Подвинуть вешалку {0}|Move hanger {0}|Mover la percha {0}|Déplacer le cintre {0}|Bügel {0} verschieben
Настенный светильник|Wall light|Aplique|Applique|Wandleuchte
Кресло у окна|Reading chair|Sillón junto a la ventana|Fauteuil près de la fenêtre|Sessel am Fenster
Модель парусника|Model sailboat|Velero en miniatura|Maquette de voilier|Modellsegelboot
Лампа у окна|Window lamp|Lámpara de la ventana|Lampe de fenêtre|Fensterlampe
Открыть или закрыть ставни|Open or close the shutters|Abrir o cerrar las contraventanas|Ouvrir ou fermer les volets|Fensterläden öffnen oder schließen
Подвесное кашпо|Hanging planter|Maceta colgante|Jardinière suspendue|Hängeampel
Эфир|On air|Al aire|En direct|Auf Sendung
Включить|Power on|Encender|Allumer|Ein
Готов|Ready|Listo|Prêt|Bereit
Диск|Disc|Disco|Disque|Scheibe
Нет питания|No power|Sin corriente|Hors tension|Kein Strom
Нет линзы|No lens|Falta la lente|Sans lentille|Linse fehlt
Нет диска|No disc|Falta el disco|Sans disque|Scheibe fehlt
Нет предохранителя|No fuse|Falta el fusible|Sans fusible|Sicherung fehlt
Проверь настройки|Check settings|Revisar ajustes|Vérifier le réglage|Einstellung prüfen
Свет включён|Light on|Luz encendida|Feu allumé|Licht an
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
Меняются и соседние|Neighbours change too|Las vecinas también cambian|Les voisines changent aussi|Nachbarn wechseln mit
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
Вентилятор|Fan|Ventilador|Ventilateur|Ventilator
Включить или выключить|Switch on or off|Encender o apagar|Allumer ou éteindre|Ein- oder ausschalten
Позиция {0}|Position {0}|Posición {0}|Position {0}|Position {0}
Взять деталь|Take the part|Coger la pieza|Prendre la pièce|Teil nehmen
Установить деталь|Fit the part|Colocar la pieza|Installer la pièce|Teil einsetzen
Запустить устройство|Start the machine|Arrancar la máquina|Démarrer la machine|Maschine starten
Взять фрагмент панно|Take the mosaic piece|Coger el fragmento|Prendre le fragment|Mosaikstück nehmen
Найден фрагмент панно|Mosaic piece found|Fragmento encontrado|Fragment trouvé|Mosaikstück gefunden
Фрагмент найден|Piece found|Fragmento encontrado|Fragment trouvé|Teil gefunden
Фрагмент не найден|Piece missing|Falta el fragmento|Fragment manquant|Teil fehlt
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
  const mainRooms = rooms.filter(room => !room.bonus);
  const mosaicRooms = ['lighthouse','greenhouse','kitchen','rail','studio','observatory','printshop'];
  const mosaicKey = 'behind-closed-doors-mosaic-v1';
  const mosaicDraftKey = 'behind-closed-doors-mosaic-order-v1';
  const fragmentKey = id => 'behind-closed-doors-fragment-'+id;
  const hasFragment = id => read(fragmentKey(id)) === true;
  const collectFragment = id => write(fragmentKey(id),true);
  const mosaicReady = () => {
    const progress = snapshot();
    return mosaicRooms.every(id => hasFragment(id) && progress.completed.has(id));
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
    const index = mainRooms.indexOf(room);
    return index === 0 || progress.completed.has(room.id) || progress.completed.has(mainRooms[index-1]?.id);
  }
  function freshProgress(room,progress) {
    const current = progress.levels[room.id];
    if (!current || current.won) return false;
    // A previous win stays in the campaign during a replay. The level save
    // already belongs to that new run, even before its first puzzle is solved.
    return progress.last === room.id || progress.completed.has(room.id) ||
      room.progressFlags.some(flag => current[flag] === true);
  }
  function canReplay(room,progress) {
    return progress.completed.has(room.id) && !freshProgress(room,progress);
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
  return {rooms,mainRooms,mosaicRooms,snapshot,unlocked,freshProgress,canReplay,continueRoom,storeVisit,soundEnabled,setSound,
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

const INVESTIGATION_FINALE = null;
const Investigation = (() => {
  const languageIndex = {ru:0,en:1,es:2,fr:3,de:4};
  const localized = row => row.split('|')[languageIndex[Locale.current()]];
  const evidence = {
    lighthouse:{
      art:'letter',
      title:'Письмо из зала прощания|Letter from the viewing room|Carta de la sala de despedida|Lettre de la salle d’adieu|Brief aus dem Abschiedsraum',
      date:'18 ноября · утром|18 November · morning|18 de noviembre · mañana|18 novembre · le matin|18. November · morgens',
      body:`Я принесла папе свитер. Он говорил, в нём ветер не так свистит, когда идёшь вдоль воды.

В зале нас ждали смотрительница и человек из порта. Он велел ей оставить крышку закрытой. Мама спросила, с каких пор он решает, когда ей прощаться с мужем. Крышку всё-таки подняли.

Гроб оказался пуст. На ткани осталась вмятина в том месте, где прежде лежала голова. Мама положила туда свитер, разгладила рукава и вышла. Я осталась с человеком из порта. Он протянул мне акт с печатью «Место 17» и попросил расписаться, что мы забрали папу.

Я взяла акт. Расписываться он будет сам.

Вера Руднева.|
I brought Dad his jumper. He said the wind didn't whistle quite as loudly in it when he walked by the water.

The caretaker and a man from the harbour were waiting. He told her to keep the lid shut. Mum asked since when he decided when she could say goodbye to her husband. They lifted it.

The coffin was empty. There was still a hollow in the lining where his head had been. Mum laid the jumper in it, smoothed the sleeves and left. The man gave me a receipt stamped “Item 17” and asked me to sign that we'd taken Dad.

I took the receipt. He can sign it himself.

Vera Rudneva.|
Le llevé a papá su jersey. Decía que con él el viento silbaba menos junto al agua.

Nos esperaban la encargada y un hombre del puerto. Él pidió que dejaran la tapa cerrada. Mamá preguntó desde cuándo decidía él cuándo podía despedirse de su marido. Alzaron la tapa.

El ataúd estaba vacío. En la tela quedaba el hueco que había dejado la cabeza. Mamá puso allí el jersey, alisó las mangas y salió. El hombre me dio un recibo marcado «Bulto 17» para que firmara que nos habíamos llevado a papá.

Me quedé con el recibo. Que firme él.

Vera Rudneva.|
J’ai apporté le pull de papa. Il disait qu’avec lui, le vent sifflait moins quand il longeait l’eau.

La gardienne et un homme du port nous attendaient. Il a voulu garder le couvercle fermé. Maman lui a demandé depuis quand il décidait quand elle pouvait dire adieu à son mari. On a soulevé le couvercle.

Le cercueil était vide. Le tissu gardait le creux de sa tête. Maman y a posé le pull, lissé les manches, puis elle est partie. L’homme m’a tendu un reçu marqué « Colis 17 ». Il fallait signer que nous avions emmené papa.

J’ai pris le reçu. Qu’il signe lui-même.

Vera Roudneva.|
Ich brachte Papa seinen Pullover. Darin, sagte er, pfiff der Wind am Wasser ein bisschen leiser.

Die Hausmeisterin und ein Mann vom Hafen warteten. Er wollte den Deckel geschlossen halten. Mama fragte, seit wann er entscheide, wann sie sich von ihrem Mann verabschieden dürfe. Der Deckel hob sich.

Der Sarg war leer. Im Stoff blieb die Mulde, in der sein Kopf gelegen hatte. Mama legte den Pullover hinein, strich die Ärmel glatt und ging. Der Mann gab mir einen Beleg „Frachtstück 17“. Ich sollte unterschreiben, dass wir Papa abgeholt hätten.

Ich nahm den Beleg. Unterschreiben kann er selbst.

Wera Rudnewa.`,
    },
    greenhouse:{
      art:'news',
      title:'Некролог с пометкой редактора|Obituary with an editor’s mark|Necrológica con una nota del editor|Avis de décès annoté|Nachruf mit Redaktionsvermerk',
      date:'17 ноября · пробная полоса|17 November · proof page|17 de noviembre · prueba|17 novembre · épreuve|17. November · Andruck',
      body:`«Лоцман Артём Руднев погиб в 23:17 в результате несчастного случая. Начальник спасательной службы Лев Громов лично прибыл к западному причалу. “Мне нечего было ему сказать. Я просто сидел рядом, пока шёл дождь”».

На полях красным: «Набрано 22:52. Время смерти сверить перед выпуском».

С оборота проступает карандашная записка редактора: «Громов видел эту полосу первым и просил оставить 23:17. Мне бы спросить, откуда такая точность. Но он привёл с собой Веру. Она всё время держала его за рукав».|
“Harbour pilot Artyom Rudnev died in an accident at 23:17. Rescue chief Lev Gromov came to the west dock himself. ‘There was nothing I could say to him. I just sat beside him in the rain.’”

In red ink: “Set at 22:52. Check the time of death before printing.”

A pencilled note shows through from the back: “Gromov saw this page first and asked us to leave 23:17. I should have asked how he could be so sure. But he brought Vera. She never let go of his sleeve.”|
«El práctico Artiom Rudnev murió en un accidente a las 23:17. Lev Gromov, jefe de rescate, acudió al muelle oeste. “No tenía nada que decirle. Me quedé a su lado bajo la lluvia”».

En rojo: «Compuesto a las 22:52. Confirmar hora de la muerte antes de imprimir».

Al dorso: «Gromov leyó la página primero y pidió que dejáramos las 23:17. Debí preguntar cómo podía estar tan seguro. Pero vino con Vera. Ella no soltó su manga».|
« Le pilote Artëm Roudnev est mort dans un accident à 23 h 17. Lev Gromov, chef des secours, est venu au quai ouest en personne. “Je n’avais rien à lui dire. Je suis resté assis sous la pluie à côté de lui.” »

En rouge : « Composé à 22 h 52. Vérifier l’heure du décès. »

Au dos : « Gromov a vu la page le premier et a demandé de garder 23 h 17. J’aurais dû demander comment il le savait. Mais il est venu avec Vera. Elle n’a pas lâché sa manche. »|
„Der Lotse Artjom Rudnew starb um 23:17 bei einem Unfall. Rettungsleiter Lew Gromow kam selbst zum Westkai. ,Ich hatte ihm nichts zu sagen. Ich saß einfach neben ihm im Regen.‘“

In Rot: „Gesetzt um 22:52. Todeszeit vor Druck prüfen.“

Auf der Rückseite: „Gromow sah die Seite zuerst und bat, 23:17 stehen zu lassen. Ich hätte fragen sollen, woher er es so genau wusste. Aber er brachte Wera mit. Sie ließ seinen Ärmel nicht los.“`,
    },
    kitchen:{
      art:'receipt',
      title:'Два чая у западного окна|Two teas at the west window|Dos tés junto a la ventana oeste|Deux thés près de la fenêtre ouest|Zwei Tees am Westfenster',
      date:'17 ноября · 22:46|17 November · 22:46|17 de noviembre · 22:46|17 novembre · 22 h 46|17. November · 22:46',
      body:`Два чая. Один без сахара. Не оплачено.

Повар дописал: «Руднев ждал у окна, напротив него стояла ещё горячая чашка. Фёдор Власов пришёл в рабочих рукавицах и даже не сел. Сказал: “В списке было пятнадцать. Ты привёз на берег двенадцать. Я стоял у сходней и считал”. Руднев ответил: “Их забрали с борта уже после спасения. Я видел, кто за ними пришёл”.

Фёдор опрокинул чашку рукавицей. Я пошёл за тряпкой, а когда вернулся, Руднев уже был один. Он положил деньги и оставил мне визитку Веры: “Если не приду к утру, позвони дочке. Пусть сама пойдёт к редактору”».|
Two teas. One without sugar. Unpaid.

The cook added: “Rudnev was at the window with a second hot cup across from him. Fyodor Vlasov came in with work gloves still on. He didn't sit. ‘Fifteen people on the list. You brought twelve ashore. I counted them at the gangway.’ Rudnev said, ‘Someone took them off the boat after the rescue. I saw who came for them.’

“Fyodor knocked the cup over with his glove. I went for a cloth. When I got back, Rudnev was alone. He left money and Vera's card. ‘If I'm not back by morning, call my daughter. Tell her to go to the editor herself.’”|
Dos tés. Uno sin azúcar. Pendiente de pago.

«Rudnev esperaba junto a la ventana. Fiódor Vlásov llegó con guantes de trabajo. Ni se sentó. “En la lista había quince. Trajiste a doce. Los conté en la pasarela”. Rudnev dijo: “Se los llevaron del barco después del rescate. Vi quién vino a por ellos”.

»Fiódor volcó la taza. Fui por un paño. Al volver, Rudnev estaba solo. Dejó dinero y la tarjeta de Vera. “Si no vuelvo por la mañana, llama a mi hija. Que vaya ella a ver al editor”».|
Deux thés. Un sans sucre. En attente de paiement.

« Roudnev attendait près de la fenêtre. Fiodor Vlassov est entré en gants de travail. Il n’a pas pris de chaise. “Quinze personnes sur la liste. Tu en as ramené douze. Je les ai comptées.” Roudnev a dit : “On les a emmenées après le sauvetage. J’ai vu qui est venu les chercher.”

» Fiodor a renversé la tasse. Quand je suis revenu avec un chiffon, Roudnev était seul. Il a laissé de l’argent et la carte de Vera. “Si je ne reviens pas demain, appelle ma fille. Qu’elle aille voir le rédacteur elle-même.” »|
Zwei Tees. Einer ohne Zucker. Noch offen.

„Rudnew wartete am Fenster. Fjodor Wlassow kam mit Arbeitshandschuhen herein. Er setzte sich nicht. ,Fünfzehn auf der Liste. Zwölf hast du an Land gebracht. Ich habe sie gezählt.‘ Rudnew sagte: ,Nach der Rettung wurden sie vom Schiff geholt. Ich habe gesehen, wer kam.‘

Fjodor stieß die Tasse um. Als ich mit einem Lappen zurückkam, war Rudnew allein. Er ließ Geld und Weras Karte da. ,Wenn ich bis morgen nicht da bin, ruf meine Tochter an. Sie soll selbst zur Redaktion gehen.‘“`,
    },
    rail:{
      art:'manifest',
      title:'Две накладные на место 17|Two waybills for item 17|Dos albaranes para el bulto 17|Deux bordereaux pour le colis 17|Zwei Frachtbriefe für Stück 17',
      date:'18 ноября · 00:28 и 00:41|18 November · 00:28 and 00:41|18 de noviembre · 00:28 y 00:41|18 novembre · 0 h 28 et 0 h 41|18. November · 00:28 und 00:41',
      body:`00:28. Место 17. Масса 102 кг. Выдано в боковой зал станции. Получатель расписался и забрал белый экземпляр.

00:41. Место 17. Масса 26 кг. Выдано в зал прощания. В графе «получатель» заранее проставлена фамилия Руднева.

Оба раза груз взвешивала Анна Вейц. Красная запись на копирке: «Накладные сказали скрепить и считать одной. Я оставила обе». У первой отрезан угол с подписью. Край не оборван: по нему видны две прямые полосы от ножниц.|
00:28. Item 17. Weight: 102 kg. Released to the station side hall. The recipient signed and took the white copy.

00:41. Item 17. Weight: 26 kg. Released to the viewing room. Rudneva's name had already been entered as recipient.

Anna Veitz weighed it both times. On the carbon copy in red: “They told me to staple the waybills together and file them as one. I kept both.” The signature corner on the first has been cut away. Two straight scissor marks remain.|
00:28. Bulto 17, 102 kg. Entregado en la sala lateral de la estación. El receptor firmó y se llevó el original blanco.

00:41. Bulto 17, 26 kg. Entregado en la sala de despedida. «Rudneva» ya figuraba como receptora.

Anna Veitz hizo ambos pesajes. En rojo: «Me dijeron que grapara los albaranes y los archivara como uno. Guardé los dos». En el primero recortaron con tijeras la esquina de la firma.|
0 h 28. Colis 17, 102 kg. Remis dans la salle latérale de la gare. Le destinataire a signé et pris l’original blanc.

0 h 41. Colis 17, 26 kg. Livré en salle d’adieu. Le nom Roudneva figurait déjà dans la case du destinataire.

Anna Veitz a effectué les deux pesées. En rouge : « On m’a dit d’agrafer les bordereaux et de les compter comme un seul. J’ai gardé les deux. » Le coin de la signature a été découpé sur le premier.|
00:28. Frachtstück 17, 102 kg. Ausgabe im Seitensaal des Bahnhofs. Der Empfänger unterschrieb und nahm das weiße Original.

00:41. Frachtstück 17, 26 kg. Ausgabe im Abschiedsraum. Im Empfängerfeld stand bereits Rudnewa.

Anna Weitz wog beide Sendungen. In Rot: „Ich sollte beide Frachtbriefe als einen abheften. Ich behielt beide.“ Beim ersten wurde die Ecke mit der Unterschrift abgeschnitten.`,
    },
    studio:{
      art:'film',
      title:'Три кадра под навесом|Three frames under the canopy|Tres fotogramas bajo el toldo|Trois vues sous l’auvent|Drei Bilder unter dem Vordach',
      date:'18 ноября · контактный отпечаток|18 November · contact print|18 de noviembre · hoja de contactos|18 novembre · planche-contact|18. November · Kontaktabzug',
      body:`Кадр 8. Станционный навес. Перед дверью стоят два человека. Одного закрыло стойкой, у второго в руках конверт.

Кадр 9. Второй поворачивается. Это Вера. Она протягивает конверт тому, кого закрыло стойкой.

Кадр 10. Через стекло видно Анну Вейц у весов. Она держит телефон у уха. Вера уже уходит, но в отражении под фонарём всё ещё стоят двое.

На конверте с плёнкой: «Вера сказала, что в эту ночь на станции не была. Я отдал ей увеличенный девятый кадр. Она долго рассматривала его и попросила проверить, был ли конверт запечатан».|
Frame 8. Two people stand under the station canopy. A support post hides one. The other holds an envelope.

Frame 9. The second person turns. It's Vera. She hands the envelope to the person behind the post.

Frame 10. Anna Veitz is visible through the window at the scales with a telephone to her ear. Vera is leaving, but there are still two reflections under the lamp.

On the sleeve: “Vera said she wasn't at the station that night. I gave her a blowup of frame nine. She looked at it for a long time and asked me to check if the envelope had been sealed.”|
Fotograma 8. Dos personas bajo el toldo. Una queda oculta por un poste. La otra sostiene un sobre.

Fotograma 9. La segunda se gira. Es Vera. Entrega el sobre a quien está detrás del poste.

Fotograma 10. Tras el cristal, Anna Veitz habla por teléfono al lado de la báscula. Vera se va. Bajo la luz siguen reflejándose dos figuras.

En la funda: «Vera dijo que no estuvo en la estación esa noche. Le di una ampliación del nueve. La miró mucho rato y me pidió que comprobara si el sobre estaba cerrado».|
Vue 8. Deux personnes sous l’auvent. Un poteau cache l’une. L’autre tient une enveloppe.

Vue 9. La seconde se retourne. C’est Vera. Elle tend l’enveloppe à la personne derrière le poteau.

Vue 10. Derrière la vitre, Anna Veitz téléphone près de la balance. Vera s’éloigne. Sous la lampe, on distingue toujours deux reflets.

Sur la pochette : « Vera dit qu’elle n’était pas à la gare cette nuit-là. Je lui ai donné un agrandissement de la vue neuf. Elle l’a regardé longtemps, puis elle a demandé si l’enveloppe était bien cachetée. »|
Bild 8. Zwei Personen unter dem Vordach. Ein Pfosten verdeckt eine. Die andere hält einen Umschlag.

Bild 9. Die zweite dreht sich um. Es ist Wera. Sie reicht den Umschlag hinter den Pfosten.

Bild 10. Hinter der Scheibe telefoniert Anna Weitz an der Waage. Wera geht. Unter der Lampe spiegeln sich immer noch zwei Gestalten.

Auf der Hülle: „Wera sagte, sie sei in jener Nacht nicht am Bahnhof gewesen. Ich gab ihr eine Vergrößerung von Bild neun. Sie sah lange darauf und bat mich zu prüfen, ob der Umschlag versiegelt war.“`,
    },
    observatory:{
      art:'letter',
      title:'Наблюдение с западной башни|West tower observation|Observación desde la torre oeste|Observation depuis la tour ouest|Beobachtung vom Westturm',
      date:'17 ноября · 23:03–23:23|17 November · 23:03–23:23|17 de noviembre · 23:03–23:23|17 novembre · 23 h 03–23 h 23|17. November · 23:03–23:23',
      body:`23:03. На западном причале зажёгся прожектор. Спасательный катер стоит у лестницы. Слева от него человек в светлой походной куртке. Имени не различить даже в трубу.

23:17. Лодочный колокол ударил дважды. От воды никто не подавал сигнала. Катер по-прежнему у лестницы.

23:23. Первый вызов к западному причалу по воздуху. Перед вызовом в кадре прожектора двое. Третий появляется уже после.

Дежурный добавил: «В утренней сводке сказано, что катер Громова до 23:40 был за внешним молом. На снимках один и тот же бортовой номер. Странно, что меня просят исправить время, а номер заклеить».|
23:03. The west dock floodlight came on. A rescue boat is at the ladder. A person in a pale outdoor jacket stands to its left. No name visible, even through the telescope.

23:17. The boat bell rang twice. No signal from the water. The boat is still by the ladder.

23:23. The first call to the west dock over the radio. Two people in the light before the call. A third arrives afterward.

The observer added: “The morning report places Gromov's boat beyond the outer breakwater until 23:40. The photographs show the same hull number. Odd that they're asking me to change the time and cover the number.”|
23:03. Se encendió el foco del muelle oeste. Lancha de rescate junto a la escalera. Al lado, alguien con chaqueta clara.

23:17. Dos campanadas. Ninguna señal desde el agua. La lancha sigue allí.

23:23. Primer aviso por radio. Había dos figuras a la luz del foco; la tercera llegó después.

«El parte sitúa la lancha de Gromov tras el rompeolas hasta las 23:40. En las fotos se ve el mismo número del casco. Quieren que cambie la hora y tape el número».|
23 h 03. Projecteur allumé au quai ouest. La vedette est à l’échelle. À gauche, une personne en veste claire.

23 h 17. Deux coups de cloche. Aucun signal depuis l’eau. La vedette est toujours là.

23 h 23. Premier appel radio. Deux silhouettes sous le projecteur avant l’appel. Une troisième arrive ensuite.

« Le rapport situe la vedette de Gromov derrière la digue jusqu’à 23 h 40. Le numéro de coque est le même sur les photos. On me demande de changer l’heure et de masquer le numéro. »|
23:03. Das Flutlicht am Westkai geht an. Das Rettungsboot liegt an der Leiter. Links davon jemand in heller Jacke.

23:17. Zwei Glockenschläge. Kein Signal vom Wasser. Das Boot liegt noch an der Leiter.

23:23. Erster Funkspruch zum Kai. Davor zwei Personen im Licht. Eine dritte kommt später hinzu.

„Laut Bericht war Gromows Boot bis 23:40 hinter der Mole. Auf den Fotos ist dieselbe Rumpfnummer. Ich soll die Uhrzeit ändern und die Nummer abdecken.“`,
    },
    printshop:{
      art:'proof',
      title:'Три имени между строк|Three names in the margins|Tres nombres entre líneas|Trois noms entre les lignes|Drei Namen am Rand',
      date:'18 ноября · снято с полосы|18 November · pulled from the front page|18 de noviembre · retirado de portada|18 novembre · retiré de la une|18. November · von der Titelseite genommen',
      body:`Из речи, которую Руднев хотел напечатать, осталось четыре строки:

«Мельников, Авдеев, Силантьев. Когда их вывели с катера, они были живы. Авдеев просил передать жене, что успел сойти на берег. Утром я пришёл к ней домой, а у неё на столе уже лежало извещение о смерти».

Наборщик исправил одну букву в фамилии и по привычке поднял старые полосы, чтобы свериться. Там все трое числились спасёнными. Под каждым именем стояла дата рождения. Архивную полосу напечатали шесть лет назад.

Внизу листка совсем свежим почерком: «Вера, если ищешь отца, сначала найди того, кто подписал эти три извещения».|
Four lines remain of the statement Rudnev wanted printed:

“Melnikov, Avdeev, Silantyev. They were alive when they were taken off the boat. Avdeev asked me to tell his wife he'd made it to shore. I went to her house in the morning. His death notice was already on the table.”

The typesetter corrected a letter and pulled old pages to check the spelling. All three were listed as rescued. Birth dates under each name. The archive page was printed six years ago.

In fresh handwriting at the bottom: “Vera, if you're looking for your father, find whoever signed those three notices first.”|
Quedan cuatro líneas de la declaración de Rudnev:

«Mélnikov, Avdéiev, Silántiev. Estaban vivos cuando los sacaron de la lancha. Avdéiev me pidió que avisara a su esposa de que había llegado a tierra. Fui a su casa al amanecer. El acta de defunción ya estaba en la mesa».

El tipógrafo buscó los apellidos en el archivo. Los tres figuraban como rescatados, con sus fechas de nacimiento. La página era de hacía seis años.

Una nota reciente: «Vera, si buscas a tu padre, busca primero a quien firmó esas tres actas».|
Il reste quatre lignes du texte de Roudnev :

« Melnikov, Avdeïev, Silantiev. Ils étaient vivants en quittant la vedette. Avdeïev m’a demandé de dire à sa femme qu’il avait atteint le rivage. Je suis passé chez elle le matin. L’avis de décès était déjà sur la table. »

Le typographe a vérifié les noms dans les archives. Tous trois figuraient parmi les rescapés, dates de naissance à l’appui. La page datait de six ans.

Une note récente : « Vera, si tu cherches ton père, commence par celui qui a signé ces trois avis. »|
Vier Zeilen von Rudnews Erklärung sind geblieben:

„Melnikow, Awdejew, Silantjew. Sie lebten, als man sie vom Boot holte. Awdejew bat mich, seiner Frau zu sagen, er habe das Ufer erreicht. Am Morgen ging ich zu ihr. Die Todesnachricht lag schon auf dem Tisch.“

Der Setzer prüfte die Namen im Archiv. Alle drei galten als gerettet, mit Geburtsdatum. Die Seite war sechs Jahre alt.

Eine frische Notiz: „Wera, wenn du deinen Vater suchst, finde zuerst heraus, wer diese drei Nachrichten unterschrieben hat.“`,
    },
  };
  const brief = `Порт объявил лоцмана Артёма Руднева погибшим. Утром его дочери дали открыть гроб. Там осталась только вмятина на ткани. Вере Рудневой нужны люди, которые видели её отца живым, и тот, кто видел его последним.|
The harbour announced pilot Artyom Rudnev's death. In the morning his daughter was allowed to open the coffin. Only a hollow in the lining remained. Vera Rudneva needs people who saw her father alive, and the one who saw him last.|
El puerto anunció la muerte del práctico Artiom Rudnev. Por la mañana su hija pudo abrir el ataúd. Solo quedaba un hueco en la tela. Vera necesita encontrar a quienes vieron vivo a su padre y a la última persona que lo vio.|
Le port a annoncé la mort du pilote Artëm Roudnev. Le matin, sa fille a pu ouvrir le cercueil. Il ne restait qu’un creux dans le tissu. Vera cherche ceux qui ont vu son père vivant et la dernière personne à l’avoir vu.|
Der Hafen meldete den Tod des Lotsen Artjom Rudnew. Am Morgen durfte seine Tochter den Sarg öffnen. Im Stoff blieb nur eine Mulde zurück. Wera sucht die Menschen, die ihren Vater lebend sahen, und denjenigen, der ihn zuletzt sah.`;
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
      const start = 25;
      const frameWidth = (width-66)/3;
      for (let frame=0;frame<3;frame++) {
        const x = start+frame*(frameWidth+8);
        ctx.fillStyle = '#2c3735';
        ctx.fillRect(x,64,frameWidth,113);
        const lantern = x+frameWidth*.73;
        const light = ctx.createRadialGradient(lantern,94,3,lantern,112,65);
        light.addColorStop(0,'#e1c28e');
        light.addColorStop(1,'#34433e');
        ctx.fillStyle = light;
        ctx.fillRect(x+5,73,frameWidth-10,91);
        ctx.fillStyle = '#262928';
        ctx.fillRect(x+5,73,frameWidth-10,12);
        ctx.fillRect(x+frameWidth*.31,82,12,83);
        ctx.fillStyle = '#424b44';
        ctx.fillRect(x+frameWidth*.70,89,frameWidth*.20,51);
        ctx.fillStyle = '#263532';
        ctx.fillRect(x+frameWidth*.42,123,18,40);
        ctx.beginPath();
        ctx.ellipse(x+frameWidth*.42+8,116,7,10,0,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#e0cfac';
        ctx.fillRect(x+frameWidth*.47,frame === 1 ? 128 : 141,18,9);
        ctx.fillText(String(frame+8),x+frameWidth/2,172);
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
  const goal = INVESTIGATION_ROOM_COUNT;
  const caseRooms = Campaign.mainRooms.slice(0,goal);
  const finalRoom = caseRooms[goal-1]?.id;
  const entries = caseRooms.filter(room=>Object.hasOwn(evidence,room.id)).map(room=>room.id);
  const questions = INVESTIGATION_FINALE?.questions ?? [];
  const prefix = 'north-bay-investigation-empty-coffin:';
  function read(key) {
    try { return localStorage.getItem(prefix+key) === '1'; } catch { return false; }
  }
  function write(key) {
    try { localStorage.setItem(prefix+key,'1'); } catch { return false; }
    return true;
  }
  function ready(progress=Campaign.snapshot()) {
    return Boolean(questions.length && finalRoom && progress.completed.has(finalRoom) &&
      entries.length===goal && entries.every(read));
  }
  function complete(answers) {
    if (!ready()) return false;
    const correct = questions.every(({answer,sources},index) =>
      answers[index]?.choice === answer &&
      sources.some(number=>caseRooms[number-1]?.id === answers[index]?.source));
    return correct && write('solved');
  }
  return {
    entries,goal,finalRoom,
    document(id) {
      const item = evidence[id];
      if (!item) return null;
      return {art:item.art,title:localized(item.title),date:localized(item.date),body:localized(item.body)};
    },
    artwork,
    has:read,
    add:id => entries.includes(id) && write(id),
    ready,
    solved:() => read('solved') && ready(),
    complete,
    questions:() => questions.map(({label,choices}) => ({label:localized(label),choices:choices.map(localized)})),
    brief:() => localized(brief),
    ending:() => INVESTIGATION_FINALE ? localized(INVESTIGATION_FINALE.ending) : '',
  };
})();
