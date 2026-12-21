// Idiomas de la tarjeta de puntos (index.html y tarjeta.html): castellano, català, English, français.
// · Textos fijos del HTML: se traducen solos si el texto está en el diccionario (o con data-t="clave").
// · Textos del JS: T('texto en castellano', { variables }).
// · Lo que manda el servidor (premios, logros, niveles, errores) también pasa por T(); si un texto no está
//   en el diccionario (p. ej. un premio nuevo creado en el panel) se queda en castellano.
// Para añadir una traducción: una línea más en D con [català, English, français].
(function () {
  var LANGS = ['es', 'ca', 'en', 'fr'], CLAVE = 'hk-fid-lang';
  var lang = null;
  try { lang = localStorage.getItem(CLAVE); } catch (e) {}
  if (LANGS.indexOf(lang) < 0) {
    var nav = (navigator.languages || [navigator.language || 'es']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    lang = 'es';
    for (var i = 0; i < nav.length; i++) if (LANGS.indexOf(nav[i]) >= 0) { lang = nav[i]; break; }
  }
  var IDX = { ca: 0, en: 1, fr: 2 }[lang];
  var LOCALE = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB', fr: 'fr-FR' }[lang];
  document.documentElement.lang = lang;

  var D = {
    // ---------- comunes / cabecera ----------
    'Mi tarjeta · Hanaki': ['La meva targeta · Hanaki', 'My card · Hanaki', 'Ma carte · Hanaki'],
    'Tarjeta de fidelidad · Hanaki Sushi Barcelona': ['Targeta de fidelitat · Hanaki Sushi Barcelona', 'Loyalty card · Hanaki Sushi Barcelona', 'Carte de fidélité · Hanaki Sushi Barcelona'],
    'Idioma': ['Idioma', 'Language', 'Langue'],
    // ---------- index.html ----------
    'Tarjeta de puntos': ['Targeta de punts', 'Points card', 'Carte de points'],
    'i.h1': ['Menja, suma punts<br>i <em>bescanvia’ls</em>.', 'Eat, earn points<br>and <em>redeem them</em>.', 'Mangez, cumulez des points<br>et <em>échangez-les</em>.'],
    'i.lead': [
      'Registra’t gratis en 30 segons. Cada vegada que vinguis, ensenya la teva targeta en pagar: per cada {e} del teu compte sumes {p}, i els bescanvies a la botiga per menús, bufets i regals.',
      'Sign up for free in 30 seconds. Every time you come, show your card when you pay: for every {e} on your bill you earn {p}, and you redeem them in the shop for set menus, buffets and gifts.',
      'Inscrivez-vous gratuitement en 30 secondes. À chaque visite, montrez votre carte au moment de payer : pour chaque tranche de {e} de votre addition, vous gagnez {p}, à échanger dans la boutique contre des menus, des buffets et des cadeaux.'],
    'Te registras aquí': ['Et registres aquí', 'Sign up here', 'Inscrivez-vous ici'],
    'Enseñas tu QR al pagar': ['Ensenyes el teu QR en pagar', 'Show your QR when you pay', 'Montrez votre QR en payant'],
    'Canjeas tus puntos': ['Bescanvies els teus punts', 'Redeem your points', 'Échangez vos points'],
    'La tienda': ['La botiga', 'The shop', 'La boutique'],
    '¿YA TIENES TARJETA? VER MI TARJETA': ['JA TENS TARGETA? VEURE LA MEVA TARGETA', 'ALREADY HAVE A CARD? SEE MY CARD', 'DÉJÀ UNE CARTE ? VOIR MA CARTE'],
    'Escribe el email con el que te registraste y te enviaremos un código para abrir tu tarjeta.': ['Escriu l’email amb què et vas registrar i t’enviarem un codi per obrir la teva targeta.', 'Type the email you signed up with and we’ll send you a code to open your card.', 'Saisissez l’e-mail utilisé lors de l’inscription et nous vous enverrons un code pour ouvrir votre carte.'],
    'EMAIL': ['EMAIL', 'EMAIL', 'E-MAIL'],
    'CÓDIGO DE 6 CIFRAS': ['CODI DE 6 XIFRES', '6-DIGIT CODE', 'CODE À 6 CHIFFRES'],
    'ENVIARME EL CÓDIGO': ['ENVIA’M EL CODI', 'SEND ME THE CODE', 'M’ENVOYER LE CODE'],
    '¿No te ha llegado? Pedir otro código': ['No t’ha arribat? Demana un altre codi', 'Didn’t get it? Ask for another code', 'Pas reçu ? Demander un autre code'],
    '¿Te registraste sin email o ya no lo usas? Pide al personal que te reenvíe tu tarjeta.': ['Et vas registrar sense email o ja no el fas servir? Demana al personal que et reenviï la targeta.', 'Signed up without an email or don’t use it anymore? Ask our staff to resend your card.', 'Inscrit sans e-mail ou vous ne l’utilisez plus ? Demandez au personnel de vous renvoyer votre carte.'],
    '¿Aún no la tienes?': ['Encara no la tens?', 'Don’t have one yet?', 'Vous ne l’avez pas encore ?'],
    'NOMBRE': ['NOM', 'NAME', 'PRÉNOM'],
    'TELÉFONO MÓVIL': ['TELÈFON MÒBIL', 'MOBILE PHONE', 'TÉLÉPHONE PORTABLE'],
    '(para recuperar tu tarjeta)': ['(per recuperar la targeta)', '(to recover your card)', '(pour récupérer votre carte)'],
    'i.priv': ['He llegit i accepto la <a href="/legal#privacidad" target="_blank">política de privacitat</a>.', 'I have read and accept the <a href="/legal#privacidad" target="_blank">privacy policy</a>.', 'J’ai lu et j’accepte la <a href="/legal#privacidad" target="_blank">politique de confidentialité</a>.'],
    'Quiero recibir promociones de Hanaki (opcional).': ['Vull rebre promocions de Hanaki (opcional).', 'I’d like to receive Hanaki promotions (optional).', 'Je souhaite recevoir les promotions de Hanaki (facultatif).'],
    'CREAR MI TARJETA': ['CREAR LA MEVA TARGETA', 'CREATE MY CARD', 'CRÉER MA CARTE'],
    'Los puntos se suman al pagar, a nombre del titular, por cada 10 € completos de la cuenta. No se pueden cambiar por dinero.': ['Els punts se sumen en pagar, a nom del titular, per cada 10 € complets del compte. No es poden canviar per diners.', 'Points are added when you pay, to the cardholder, for every full €10 on the bill. They can’t be exchanged for cash.', 'Les points sont crédités au paiement, au nom du titulaire, par tranche complète de 10 € de l’addition. Ils ne sont pas échangeables contre de l’argent.'],
    'ENVIANDO…': ['ENVIANT…', 'SENDING…', 'ENVOI…'],
    'COMPROBANDO…': ['COMPROVANT…', 'CHECKING…', 'VÉRIFICATION…'],
    'ABRIR MI TARJETA': ['OBRIR LA MEVA TARGETA', 'OPEN MY CARD', 'OUVRIR MA CARTE'],
    'CREANDO…': ['CREANT…', 'CREATING…', 'CRÉATION…'],
    'Escribe tu nombre.': ['Escriu el teu nom.', 'Enter your name.', 'Saisissez votre prénom.'],
    'Escribe tu teléfono.': ['Escriu el teu telèfon.', 'Enter your phone number.', 'Saisissez votre téléphone.'],
    'Escribe un email válido (lo necesitas para recuperar tu tarjeta).': ['Escriu un email vàlid (el necessites per recuperar la targeta).', 'Enter a valid email (you need it to recover your card).', 'Saisissez un e-mail valide (il sert à récupérer votre carte).'],
    'Escribe un email válido.': ['Escriu un email vàlid.', 'Enter a valid email.', 'Saisissez un e-mail valide.'],
    'Tienes que aceptar la política de privacidad.': ['Has d’acceptar la política de privacitat.', 'You need to accept the privacy policy.', 'Vous devez accepter la politique de confidentialité.'],
    'Algo ha fallado. Inténtalo de nuevo.': ['Alguna cosa ha fallat. Torna-ho a provar.', 'Something went wrong. Please try again.', 'Une erreur est survenue. Réessayez.'],
    'No se pudo crear la tarjeta.': ['No s’ha pogut crear la targeta.', 'The card couldn’t be created.', 'Impossible de créer la carte.'],
    'No se pudo crear la tarjeta. Inténtalo de nuevo.': ['No s’ha pogut crear la targeta. Torna-ho a provar.', 'The card couldn’t be created. Please try again.', 'Impossible de créer la carte. Réessayez.'],
    'El teléfono no es válido.': ['El telèfon no és vàlid.', 'That phone number isn’t valid.', 'Ce numéro de téléphone n’est pas valide.'],
    'Este teléfono ya tiene una tarjeta. Pulsa «Ver mi tarjeta» para abrirla.': ['Aquest telèfon ja té una targeta. Prem «Veure la meva targeta» per obrir-la.', 'This phone number already has a card. Tap “See my card” to open it.', 'Ce numéro a déjà une carte. Touchez « Voir ma carte » pour l’ouvrir.'],
    'Este email ya tiene una tarjeta. Pulsa «Ver mi tarjeta» para abrirla.': ['Aquest email ja té una targeta. Prem «Veure la meva targeta» per obrir-la.', 'This email already has a card. Tap “See my card” to open it.', 'Cet e-mail a déjà une carte. Touchez « Voir ma carte » pour l’ouvrir.'],
    'Este teléfono ya tiene una tarjeta.': ['Aquest telèfon ja té una targeta.', 'This phone number already has a card.', 'Ce numéro a déjà une carte.'],
    'Te hemos enviado un código de 6 cifras a tu email. Llega en un minuto; mira también en spam.': ['T’hem enviat un codi de 6 xifres al teu email. Arriba en un minut; mira també al correu brossa.', 'We’ve sent a 6-digit code to your email. It arrives within a minute; check your spam folder too.', 'Nous vous avons envoyé un code à 6 chiffres par e-mail. Il arrive en une minute ; vérifiez aussi vos spams.'],
    'No hay ninguna tarjeta con ese email. Revisa que esté bien escrito o crea tu tarjeta aquí abajo.': ['No hi ha cap targeta amb aquest email. Revisa que estigui ben escrit o crea la teva targeta aquí sota.', 'There’s no card with that email. Check the spelling or create your card below.', 'Aucune carte avec cet e-mail. Vérifiez l’orthographe ou créez votre carte ci-dessous.'],
    'Código incorrecto.': ['Codi incorrecte.', 'Wrong code.', 'Code incorrect.'],
    'El código ha caducado. Pide uno nuevo.': ['El codi ha caducat. Demana’n un de nou.', 'The code has expired. Ask for a new one.', 'Le code a expiré. Demandez-en un nouveau.'],
    'Demasiados intentos. Pide un código nuevo.': ['Massa intents. Demana un codi nou.', 'Too many attempts. Ask for a new code.', 'Trop de tentatives. Demandez un nouveau code.'],
    'Ya te hemos enviado varios códigos. Espera un rato o pide ayuda al personal.': ['Ja t’hem enviat diversos codis. Espera una estona o demana ajuda al personal.', 'We’ve already sent you several codes. Wait a while or ask our staff for help.', 'Nous vous avons déjà envoyé plusieurs codes. Patientez un peu ou demandez de l’aide au personnel.'],
    'No se pudo enviar el email. Inténtalo en unos minutos.': ['No s’ha pogut enviar l’email. Torna-ho a provar d’aquí a uns minuts.', 'The email couldn’t be sent. Try again in a few minutes.', 'Impossible d’envoyer l’e-mail. Réessayez dans quelques minutes.'],
    'Error inesperado. Inténtalo de nuevo.': ['Error inesperat. Torna-ho a provar.', 'Unexpected error. Please try again.', 'Erreur inattendue. Réessayez.'],
    'Petición no válida.': ['Petició no vàlida.', 'Invalid request.', 'Requête non valide.'],
    '{n} puntos': ['{n} punts', '{n} points', '{n} points'],
    // ---------- premios iniciales de la tienda ----------
    'Menú del día': ['Menú del dia', 'Set lunch menu', 'Menu du jour'],
    'De lunes a viernes al mediodía': ['De dilluns a divendres al migdia', 'Monday to Friday at lunchtime', 'Du lundi au vendredi le midi'],
    'Buffet de mediodía': ['Bufet de migdia', 'Lunch buffet', 'Buffet du midi'],
    'Sin platos especiales': ['Sense plats especials', 'Without special dishes', 'Sans plats spéciaux'],
    'Buffet con platos especiales': ['Bufet amb plats especials', 'Buffet with special dishes', 'Buffet avec plats spéciaux'],
    'Noches, fines de semana y festivos': ['Nits, caps de setmana i festius', 'Evenings, weekends and holidays', 'Soirs, week-ends et jours fériés'],
    'Gato de la suerte': ['Gat de la sort', 'Lucky cat', 'Chat porte-bonheur'],
    'Cada gato lleva sus puntos en la etiqueta': ['Cada gat porta els seus punts a l’etiqueta', 'Each cat has its points on the tag', 'Chaque chat a ses points sur l’étiquette'],
    'Según cuál elijas': ['Segons quin triïs', 'Depends on which one', 'Selon celui choisi'],
    'Próximamente': ['Properament', 'Coming soon', 'Bientôt'],
    'Reservar mesa': ['Reservar taula', 'Book a table', 'Réserver une table'],
    'A domicilio': ['A domicili', 'Delivery', 'Livraison'],
    'Para recoger': ['Per recollir', 'Pick-up', 'À emporter'],
    'Más de Hanaki': ['Més de Hanaki', 'More from Hanaki', 'Plus de Hanaki'],
    // ---------- tarjeta.html: fijos ----------
    'Cargando tu tarjeta…': ['Carregant la teva targeta…', 'Loading your card…', 'Chargement de votre carte…'],
    '¡Ya eres socio!': ['Ja ets soci!', 'You’re a member!', 'Vous êtes membre !'],
    'Bienvenido a': ['Benvingut a', 'Welcome to', 'Bienvenue chez'],
    'Guárdala en tu móvil con el botón rojo de debajo de la tarjeta y enséñala cada vez que vengas.': ['Desa-la al mòbil amb el botó vermell de sota la targeta i ensenya-la cada vegada que vinguis.', 'Save it on your phone with the red button under the card and show it every time you come.', 'Enregistrez-la sur votre téléphone avec le bouton rouge sous la carte et montrez-la à chaque visite.'],
    'MIS PUNTOS': ['ELS MEUS PUNTS', 'MY POINTS', 'MES POINTS'],
    'Tu compañero (tócalo)': ['El teu company (toca’l)', 'Your buddy (tap it)', 'Votre compagnon (touchez-le)'],
    'Cambiar de compañero': ['Canviar de company', 'Change buddy', 'Changer de compagnon'],
    '¡Ya puedes canjear!': ['Ja pots bescanviar!', 'Ready to redeem!', 'Vous pouvez échanger !'],
    'Enseña esta tarjeta al personal para canjear tus puntos.': ['Ensenya aquesta targeta al personal per bescanviar els teus punts.', 'Show this card to our staff to redeem your points.', 'Montrez cette carte au personnel pour échanger vos points.'],
    'Código QR de tu tarjeta': ['Codi QR de la teva targeta', 'Your card’s QR code', 'Code QR de votre carte'],
    'Añadir a pantalla de inicio': ['Afegir a la pantalla d’inici', 'Add to home screen', 'Ajouter à l’écran d’accueil'],
    'Tenla siempre a mano, como una app': ['Tingues-la sempre a mà, com una app', 'Always at hand, like an app', 'Toujours sous la main, comme une appli'],
    'Mis logros': ['Els meus èxits', 'My achievements', 'Mes succès'],
    'Mis puntos': ['Els meus punts', 'My points', 'Mes points'],
    'Mis reservas': ['Les meves reserves', 'My bookings', 'Mes réservations'],
    '+ RESERVAR': ['+ RESERVAR', '+ BOOK', '+ RÉSERVER'],
    'RESERVAS ANTERIORES': ['RESERVES ANTERIORS', 'PAST BOOKINGS', 'RÉSERVATIONS PASSÉES'],
    'Guárdala en tu móvil:': ['Desa-la al mòbil:', 'Save it on your phone:', 'Enregistrez-la sur votre téléphone :'],
    't.gios': ['A Safari, prem <b>Comparteix</b> <span aria-hidden="true">⎋</span> i després <b>«Afegeix a la pantalla d’inici»</b>. Et quedarà com una app.', 'In Safari, tap <b>Share</b> <span aria-hidden="true">⎋</span> and then <b>“Add to Home Screen”</b>. It will look like an app.', 'Dans Safari, touchez <b>Partager</b> <span aria-hidden="true">⎋</span> puis <b>« Sur l’écran d’accueil »</b>. Elle s’affichera comme une appli.'],
    't.gand': ['Prem <b>⋮</b> a dalt a la dreta i després <b>«Afegeix a la pantalla d’inici»</b>.', 'Tap <b>⋮</b> at the top right and then <b>“Add to Home screen”</b>.', 'Touchez <b>⋮</b> en haut à droite puis <b>« Ajouter à l’écran d’accueil »</b>.'],
    'Añade esta página a favoritos o a la pantalla de inicio de tu móvil.': ['Afegeix aquesta pàgina als preferits o a la pantalla d’inici del mòbil.', 'Bookmark this page or add it to your phone’s home screen.', 'Ajoutez cette page aux favoris ou à l’écran d’accueil de votre téléphone.'],
    'Si pierdes el enlace, pide al personal que te recupere la tarjeta con tu teléfono.': ['Si perds l’enllaç, demana al personal que et recuperi la targeta amb el teu telèfon.', 'If you lose the link, ask our staff to recover your card with your phone number.', 'Si vous perdez le lien, demandez au personnel de récupérer votre carte avec votre numéro.'],
    'Añádela a tu inicio': ['Afegeix-la a l’inici', 'Add it to your home screen', 'Ajoutez-la à l’accueil'],
    'Tres toques y la tendrás como una app, con tu compañero y tus puntos.': ['Tres tocs i la tindràs com una app, amb el teu company i els teus punts.', 'Three taps and it’s like an app, with your buddy and your points.', 'Trois touches et vous l’aurez comme une appli, avec votre compagnon et vos points.'],
    'COPIAR ENLACE DE MI TARJETA': ['COPIAR L’ENLLAÇ DE LA TARGETA', 'COPY MY CARD LINK', 'COPIER LE LIEN DE MA CARTE'],
    'ENTENDIDO': ['ENTESOS', 'GOT IT', 'COMPRIS'],
    'Elige tu compañero': ['Tria el teu company', 'Choose your buddy', 'Choisissez votre compagnon'],
    'Te acompañará hasta cada premio: cuanto más cerca estés, más contento se pone. Puedes cambiarlo cuando quieras.': ['T’acompanyarà fins a cada premi: com més a prop siguis, més content es posa. El pots canviar quan vulguis.', 'It’ll keep you company on the way to every reward: the closer you get, the happier it gets. You can change it whenever you like.', 'Il vous accompagne jusqu’à chaque récompense : plus vous approchez, plus il est content. Vous pouvez le changer quand vous voulez.'],
    'AHORA NO': ['ARA NO', 'NOT NOW', 'PAS MAINTENANT'],
    // ---------- tarjeta.html: guía «añadir a inicio» ----------
    'g.app1': ['Aquesta app no deixa desar pàgines. Prem <b>«Copiar l’enllaç»</b> aquí sota.', 'This app can’t save pages. Tap <b>“Copy link”</b> below.', 'Cette appli ne peut pas enregistrer de pages. Touchez <b>« Copier le lien »</b> ci-dessous.'],
    'g.app2': ['Obre <b>{nav}</b> i enganxa l’enllaç.', 'Open <b>{nav}</b> and paste the link.', 'Ouvrez <b>{nav}</b> et collez le lien.'],
    'g.app3': ['Allà prem aquest mateix botó vermell.', 'There, tap this same red button.', 'Là, touchez ce même bouton rouge.'],
    'g.ios1': ['Prem {sh} <b>Comparteix</b> a la barra de Safari (a baix; si no la veus, toca l’adreça).', 'Tap {sh} <b>Share</b> in the Safari bar (at the bottom; if you can’t see it, tap the address).', 'Touchez {sh} <b>Partager</b> dans la barre de Safari (en bas ; si vous ne la voyez pas, touchez l’adresse).'],
    'g.ios1b': ['Prem {sh} <b>Comparteix</b> a la barra del navegador.', 'Tap {sh} <b>Share</b> in your browser bar.', 'Touchez {sh} <b>Partager</b> dans la barre du navigateur.'],
    'g.ios2': ['Baixa i tria {mas} <b>«Afegeix a la pantalla d’inici»</b>.', 'Scroll down and choose {mas} <b>“Add to Home Screen”</b>.', 'Descendez et choisissez {mas} <b>« Sur l’écran d’accueil »</b>.'],
    'g.ios3': ['Prem <b>Afegeix</b>. Fet! Obre-la sempre des de la icona de Hanaki.', 'Tap <b>Add</b>. Done! Always open it from the Hanaki icon.', 'Touchez <b>Ajouter</b>. C’est fait ! Ouvrez-la toujours depuis l’icône Hanaki.'],
    'g.and1': ['Prem <b>⋮</b> (els tres punts) a dalt a la dreta.', 'Tap <b>⋮</b> (the three dots) at the top right.', 'Touchez <b>⋮</b> (les trois points) en haut à droite.'],
    'g.and2': ['Tria <b>«Afegeix a la pantalla d’inici»</b> o <b>«Instal·la l’aplicació»</b>.', 'Choose <b>“Add to Home screen”</b> or <b>“Install app”</b>.', 'Choisissez <b>« Ajouter à l’écran d’accueil »</b> ou <b>« Installer l’application »</b>.'],
    'g.and3': ['Confirma amb <b>Afegeix</b>. Fet!', 'Confirm with <b>Add</b>. Done!', 'Confirmez avec <b>Ajouter</b>. C’est fait !'],
    '¡ENLACE COPIADO!': ['ENLLAÇ COPIAT!', 'LINK COPIED!', 'LIEN COPIÉ !'],
    'Copia este enlace:': ['Copia aquest enllaç:', 'Copy this link:', 'Copiez ce lien :'],
    // ---------- tarjeta.html: compañero, nivel, logros ----------
    'Nivel {n}': ['Nivell {n}', 'Level {n}', 'Niveau {n}'],
    'Te faltan <b>{n}</b> puntos para {x}': ['Et falten <b>{n}</b> punts per {x}', '<b>{n}</b> points to go for {x}', 'Encore <b>{n}</b> points pour {x}'],
    'el cojín': ['el coixí', 'the cushion', 'le coussin'],
    'la medalla': ['la medalla', 'the medal', 'la médaille'],
    'la capa': ['la capa', 'the cape', 'la cape'],
    'el aura de oro': ['l’aura d’or', 'the golden aura', 'l’aura dorée'],
    'el nivel {n}': ['el nivell {n}', 'level {n}', 'le niveau {n}'],
    '¡Nivel máximo! Eres leyenda de Hanaki': ['Nivell màxim! Ets llegenda de Hanaki', 'Top level! You’re a Hanaki legend', 'Niveau maximum ! Vous êtes une légende Hanaki'],
    'Recién llegado': ['Nouvingut', 'Newcomer', 'Nouveau venu'],
    'Habitual': ['Habitual', 'Regular', 'Habitué'],
    'De la casa': ['De la casa', 'One of the family', 'De la maison'],
    'Fiel': ['Fidel', 'Loyal', 'Fidèle'],
    'Leyenda': ['Llegenda', 'Legend', 'Légende'],
    'Se desbloquea en tu visita {n}': ['Es desbloqueja a la visita {n}', 'Unlocks on visit {n}', 'Débloqué à la visite {n}'],
    'Nigiri': ['Nigiri', 'Nigiri', 'Nigiri'],
    'Onigiri': ['Onigiri', 'Onigiri', 'Onigiri'],
    'Maki': ['Maki', 'Maki', 'Maki'],
    'Edamames': ['Edamames', 'Edamame trio', 'Edamames'],
    'Gyoza dormilona': ['Gyoza dormilega', 'Sleepy gyoza', 'Gyoza endormie'],
    'Pollito': ['Pollet', 'Baby chick', 'Poussin'],
    'Conejito mochi': ['Conillet mochi', 'Mochi bunny', 'Lapin mochi'],
    'Gambita tempura': ['Gambeta tempura', 'Tempura prawn', 'Crevette tempura'],
    'Zorrito': ['Guineueta', 'Baby fox', 'Renardeau'],
    'Pez koi': ['Peix koi', 'Koi fish', 'Carpe koï'],
    'Flor de cerezo': ['Flor de cirerer', 'Cherry blossom', 'Fleur de cerisier'],
    'Pulpito': ['Popet', 'Little octopus', 'Petit poulpe'],
    '¡Conseguido!': ['Aconseguit!', 'Unlocked!', 'Obtenu !'],
    'Primera visita': ['Primera visita', 'First visit', 'Première visite'],
    'Suma puntos por primera vez': ['Suma punts per primera vegada', 'Earn points for the first time', 'Cumulez des points pour la première fois'],
    '5 visitas': ['5 visites', '5 visits', '5 visites'],
    '10 visitas': ['10 visites', '10 visits', '10 visites'],
    '25 visitas': ['25 visites', '25 visits', '25 visites'],
    'Tres en un mes': ['Tres en un mes', 'Three in a month', 'Trois en un mois'],
    '3 visitas en el mismo mes': ['3 visites el mateix mes', '3 visits in the same month', '3 visites dans le même mois'],
    'Primer premio': ['Primer premi', 'First reward', 'Première récompense'],
    'Canjea tu primer premio': ['Bescanvia el teu primer premi', 'Redeem your first reward', 'Échangez votre première récompense'],
    'Reserva online': ['Reserva en línia', 'Online booking', 'Réservation en ligne'],
    'Ven con una reserva hecha en la web': ['Vine amb una reserva feta a la web', 'Come with a booking made on the website', 'Venez avec une réservation faite sur le site'],
    'Noche Hanaki': ['Nit Hanaki', 'Hanaki night', 'Soirée Hanaki'],
    'Ven a cenar con reserva': ['Vine a sopar amb reserva', 'Come for dinner with a booking', 'Venez dîner avec une réservation'],
    'Gran mesa': ['Gran taula', 'Big table', 'Grande tablée'],
    'Ven con una reserva de 8 o más': ['Vine amb una reserva de 8 o més', 'Come with a booking for 8 or more', 'Venez avec une réservation de 8 personnes ou plus'],
    '50.000 puntos': ['50.000 punts', '50,000 points', '50 000 points'],
    'Gana 50.000 puntos en total': ['Guanya 50.000 punts en total', 'Earn 50,000 points in total', 'Gagnez 50 000 points au total'],
    'Coleccionista': ['Col·leccionista', 'Collector', 'Collectionneur'],
    'Desbloquea 10 compañeros': ['Desbloqueja 10 companys', 'Unlock 10 buddies', 'Débloquez 10 compagnons'],
    'Compañeros desbloqueados': ['Companys desbloquejats', 'Buddies unlocked', 'Compagnons débloqués'],
    '{n} compañeros nuevos': ['{n} companys nous', '{n} new buddies', '{n} nouveaux compagnons'],
    'Ya puedes elegirlos en «Cambiar de compañero».': ['Ja els pots triar a «Canviar de company».', 'You can now pick them in “Change buddy”.', 'Vous pouvez les choisir dans « Changer de compagnon ».'],
    'Compañero desbloqueado': ['Company desbloquejat', 'Buddy unlocked', 'Compagnon débloqué'],
    'Ya puedes elegirlo en «Cambiar de compañero».': ['Ja el pots triar a «Canviar de company».', 'You can now pick it in “Change buddy”.', 'Vous pouvez le choisir dans « Changer de compagnon ».'],
    '¡Subes de nivel!': ['Puges de nivell!', 'Level up!', 'Niveau supérieur !'],
    'Tu compañero gana {x}.': ['El teu company guanya {x}.', 'Your buddy gets {x}.', 'Votre compagnon gagne {x}.'],
    'Logro conseguido': ['Èxit aconseguit', 'Achievement unlocked', 'Succès obtenu'],
    // ---------- tarjeta.html: avisos ----------
    'av.ios': ['Per rebre <b>avisos</b> quan et sumin punts, desa la targeta a la pantalla d’inici (botó vermell de sota la targeta).', 'To get <b>notifications</b> when points are added, save the card to your home screen (red button under the card).', 'Pour recevoir des <b>notifications</b> quand vous gagnez des points, ajoutez la carte à l’écran d’accueil (bouton rouge sous la carte).'],
    'Los avisos están bloqueados. Puedes activarlos en los ajustes del móvil.': ['Els avisos estan bloquejats. Els pots activar a la configuració del mòbil.', 'Notifications are blocked. You can turn them on in your phone settings.', 'Les notifications sont bloquées. Vous pouvez les activer dans les réglages du téléphone.'],
    'av.on': ['<b>Avisos activats.</b> T’avisarem quan et sumin punts.', '<b>Notifications on.</b> We’ll let you know when points are added.', '<b>Notifications activées.</b> Nous vous préviendrons quand vous gagnerez des points.'],
    'av.off': ['<b>Avisa’m</b> quan em sumin punts o tingui un premi.', '<b>Notify me</b> when I get points or a reward.', '<b>Prévenez-moi</b> quand je gagne des points ou une récompense.'],
    'Quitar': ['Treure', 'Turn off', 'Désactiver'],
    'Activar': ['Activar', 'Turn on', 'Activer'],
    'Reintentar': ['Tornar-ho a provar', 'Try again', 'Réessayer'],
    'No se han podido activar los avisos en este navegador.': ['No s’han pogut activar els avisos en aquest navegador.', 'Notifications couldn’t be turned on in this browser.', 'Impossible d’activer les notifications dans ce navigateur.'],
    'En iPhone, ábrela desde el icono de la pantalla de inicio.': ['A l’iPhone, obre-la des de la icona de la pantalla d’inici.', 'On iPhone, open it from the home screen icon.', 'Sur iPhone, ouvrez-la depuis l’icône de l’écran d’accueil.'],
    // ---------- tarjeta.html: puntos, tienda, movimientos ----------
    'Te faltan <b>{n}</b> puntos para <b>{p}</b>': ['Et falten <b>{n}</b> punts per a <b>{p}</b>', '<b>{n}</b> points to go for <b>{p}</b>', 'Encore <b>{n}</b> points pour <b>{p}</b>'],
    '¡Tienes puntos para <b>todo</b> lo de la tienda!': ['Tens punts per a <b>tot</b> el de la botiga!', 'You have points for <b>everything</b> in the shop!', 'Vous avez des points pour <b>toute</b> la boutique !'],
    '¡Ya puedes canjear {p}!': ['Ja pots bescanviar: {p}!', 'You can now redeem: {p}!', 'Vous pouvez échanger : {p} !'],
    '¡Ya puedes canjear {n} premios!': ['Ja pots bescanviar {n} premis!', 'You can now redeem {n} rewards!', 'Vous pouvez échanger {n} récompenses !'],
    'Cada {e} € = {p} puntos': ['Cada {e} € = {p} punts', 'Every €{e} = {p} points', 'Chaque {e} € = {p} points'],
    '¡Ya puedes canjearlo!': ['Ja el pots bescanviar!', 'Ready to redeem!', 'Vous pouvez l’échanger !'],
    'Te faltan {n}': ['Et falten {n}', '{n} to go', 'Encore {n}'],
    'Pronto tendrás aquí los premios.': ['Aviat tindràs aquí els premis.', 'Rewards will appear here soon.', 'Les récompenses arrivent bientôt ici.'],
    'Cuenta de {e}': ['Compte de {e}', 'Bill of {e}', 'Addition de {e}'],
    'Canje: {p}': ['Bescanvi: {p}', 'Redeemed: {p}', 'Échange : {p}'],
    'Ajuste': ['Ajust', 'Adjustment', 'Ajustement'],
    'No encontramos tu tarjeta en este móvil.': ['No trobem la teva targeta en aquest mòbil.', 'We can’t find your card on this phone.', 'Nous ne trouvons pas votre carte sur ce téléphone.'],
    'VER MI TARJETA': ['VEURE LA MEVA TARGETA', 'SEE MY CARD', 'VOIR MA CARTE'],
    'No encontramos esta tarjeta.<br>Ábrela con tu email o crea una nueva.': ['No trobem aquesta targeta.<br>Obre-la amb el teu email o crea’n una de nova.', 'We can’t find this card.<br>Open it with your email or create a new one.', 'Nous ne trouvons pas cette carte.<br>Ouvrez-la avec votre e-mail ou créez-en une nouvelle.'],
    'ABRIR CON MI EMAIL': ['OBRIR AMB EL MEU EMAIL', 'OPEN WITH MY EMAIL', 'OUVRIR AVEC MON E-MAIL'],
    'No hay conexión. Vuelve a intentarlo en un momento.': ['No hi ha connexió. Torna-ho a provar d’aquí a un moment.', 'No connection. Try again in a moment.', 'Pas de connexion. Réessayez dans un instant.'],
    // ---------- tarjeta.html: reservas ----------
    'PENDIENTE': ['PENDENT', 'PENDING', 'EN ATTENTE'],
    'CONFIRMADA': ['CONFIRMADA', 'CONFIRMED', 'CONFIRMÉE'],
    'CANCELADA': ['CANCEL·LADA', 'CANCELLED', 'ANNULÉE'],
    'DISFRUTADA': ['GAUDIDA', 'ENJOYED', 'PROFITÉE'],
    'NO VINO': ['NO VA VENIR', 'NO-SHOW', 'ABSENT'],
    '1 persona': ['1 persona', '1 person', '1 personne'],
    '{n} personas': ['{n} persones', '{n} people', '{n} personnes'],
    'res.vacio': ['No tens reserves properes.<br><a href="/reservas/" style="color:var(--oro)">Reserva la teva taula en línia</a> i la veuràs aquí.', 'You have no upcoming bookings.<br><a href="/reservas/" style="color:var(--oro)">Book your table online</a> and it will show up here.', 'Aucune réservation à venir.<br><a href="/reservas/" style="color:var(--oro)">Réservez votre table en ligne</a> et elle apparaîtra ici.'],
  };
  // Mensajes con números dentro (vienen del servidor)
  var PATRONES = [
    [/^Código incorrecto\. Te quedan (\d+) intentos\.$/, ['Codi incorrecte. Et queden $1 intents.', 'Wrong code. $1 attempts left.', 'Code incorrect. Encore $1 tentatives.']],
  ];
  // Castellano para las claves (las que no son el propio texto)
  var ES = {
    'i.h1': 'Come, suma puntos<br>y <em>canjéalos</em>.',
    'i.lead': 'Regístrate gratis en 30 segundos. Cada vez que vengas, enseña tu tarjeta al pagar: por cada {e} de tu cuenta sumas {p}, y los canjeas en la tienda por menús, buffets y regalos.',
    'i.priv': 'He leído y acepto la <a href="/legal#privacidad" target="_blank">política de privacidad</a>.',
    't.gios': 'En Safari, pulsa <b>Compartir</b> <span aria-hidden="true">⎋</span> y luego <b>«Añadir a pantalla de inicio»</b>. Te quedará como una app.',
    't.gand': 'Pulsa <b>⋮</b> arriba a la derecha y luego <b>«Añadir a pantalla de inicio»</b>.',
    'g.app1': 'Esta app no deja guardar páginas. Pulsa <b>«Copiar enlace»</b> aquí abajo.',
    'g.app2': 'Abre <b>{nav}</b> y pega el enlace.',
    'g.app3': 'Allí pulsa este mismo botón rojo.',
    'g.ios1': 'Pulsa {sh} <b>Compartir</b> en la barra de Safari (abajo; si no la ves, toca la dirección).',
    'g.ios1b': 'Pulsa {sh} <b>Compartir</b> en la barra de tu navegador.',
    'g.ios2': 'Baja y elige {mas} <b>«Añadir a pantalla de inicio»</b>.',
    'g.ios3': 'Pulsa <b>Añadir</b>. ¡Listo! Ábrela siempre desde el icono de Hanaki.',
    'g.and1': 'Pulsa <b>⋮</b> (los tres puntos) arriba a la derecha.',
    'g.and2': 'Elige <b>«Añadir a pantalla de inicio»</b> o <b>«Instalar aplicación»</b>.',
    'g.and3': 'Confirma con <b>Añadir</b>. ¡Listo!',
    'av.ios': 'Para recibir <b>avisos</b> cuando te sumen puntos, guarda la tarjeta en la pantalla de inicio (botón rojo de debajo de la tarjeta).',
    'av.on': '<b>Avisos activados.</b> Te avisaremos cuando te sumen puntos.',
    'av.off': '<b>Avísame</b> cuando me sumen puntos o tenga un premio.',
    'res.vacio': 'No tienes reservas próximas.<br><a href="/reservas/" style="color:var(--oro)">Reserva tu mesa online</a> y la verás aquí.',
  };

  function T(s, v) {
    if (s == null) return '';
    s = String(s);
    var out = null, fila = D[s];
    if (IDX != null && fila) out = fila[IDX];
    if (out == null && IDX != null) for (var i = 0; i < PATRONES.length; i++) if (PATRONES[i][0].test(s)) { out = s.replace(PATRONES[i][0], PATRONES[i][1][IDX]); break; }
    if (out == null) out = ES[s] != null ? ES[s] : s;
    if (v) out = out.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; });
    return out;
  }
  // Separador de miles y formato de dinero/fechas según el idioma
  function num(n) {
    var x = Math.round(Number(n) || 0);
    return (x < 0 ? '−' : '') + String(Math.abs(x)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : lang === 'fr' ? ' ' : '.');
  }
  function euros(n) { return new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EUR' }).format(Number(n) || 0); }

  // Traduce el HTML fijo de la página
  function traducir(root) {
    if (IDX == null) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, nodos = [];
    while ((n = tw.nextNode())) nodos.push(n);
    nodos.forEach(function (t) {
      var p = t.parentNode; if (!p || /^(SCRIPT|STYLE)$/.test(p.nodeName) || p.closest('[data-t]')) return;
      var k = t.nodeValue.trim(); if (!k || !D[k]) return;
      t.nodeValue = t.nodeValue.replace(k, T(k));
    });
    root.querySelectorAll('[aria-label],[placeholder],[alt],[title]').forEach(function (el) {
      ['aria-label', 'placeholder', 'alt', 'title'].forEach(function (a) { var v = el.getAttribute(a); if (v && D[v]) el.setAttribute(a, T(v)); });
    });
    root.querySelectorAll('[data-t]').forEach(function (el) {
      var v = {}; el.querySelectorAll('[data-v]').forEach(function (x) { v[x.getAttribute('data-v')] = x.outerHTML; });
      el.innerHTML = T(el.getAttribute('data-t'), v);
    });
    if (D[document.title]) document.title = T(document.title);
  }

  // ---------- banderas ----------
  var US = (function () {
    var s = '<rect width="30" height="20" fill="#fff"/>';
    for (var i = 0; i < 13; i += 2) s += '<rect y="' + (i * 20 / 13).toFixed(2) + '" width="30" height="' + (20 / 13).toFixed(2) + '" fill="#B22234"/>';
    s += '<rect width="12" height="10.77" fill="#3C3B6E"/>';
    for (var r = 0; r < 5; r++) for (var c = 0; c < (r % 2 ? 4 : 5); c++) s += '<circle cx="' + (1.4 + c * 2.3 + (r % 2 ? 1.15 : 0)).toFixed(2) + '" cy="' + (1.3 + r * 2.05).toFixed(2) + '" r=".55" fill="#fff"/>';
    return s;
  })();
  var UK = '<svg x="-7.5" width="30" height="20" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice"><clipPath id="hk-uk-t"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#hk-uk-t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>';
  function senyera() { var s = '<rect width="30" height="20" fill="#FCDD09"/>'; for (var i = 0; i < 4; i++) s += '<rect y="' + (20 / 9 * (2 * i + 1)).toFixed(2) + '" width="30" height="' + (20 / 9).toFixed(2) + '" fill="#DA121A"/>'; return s; }
  var BANDERA = {
    es: '<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>',
    ca: senyera(),
    en: '<clipPath id="hk-en-i"><rect width="15" height="20"/></clipPath><clipPath id="hk-en-d"><rect x="15" width="15" height="20"/></clipPath>' +
        '<g clip-path="url(#hk-en-i)">' + UK + '</g><g clip-path="url(#hk-en-d)"><g transform="translate(15)">' + US + '</g></g><path d="M15,0v20" stroke="#fff" stroke-width=".8"/>',
    fr: '<rect width="30" height="20" fill="#fff"/><rect width="10" height="20" fill="#002395"/><rect x="20" width="10" height="20" fill="#ED2939"/>',
  };
  var NOMBRE = { es: 'Castellano', ca: 'Català', en: 'English', fr: 'Français' };
  function bandera(l) { return '<svg viewBox="0 0 30 20" width="30" height="20" aria-hidden="true">' + BANDERA[l] + '</svg>'; }

  function selector() {
    var cab = document.querySelector('.cab'); if (!cab || cab.querySelector('.idiomas')) return;
    var st = document.createElement('style');
    st.textContent = '.idiomas{display:flex;gap:6px;flex:none}' +
      '.idiomas button{display:block;padding:3px;border:1.5px solid transparent;border-radius:7px;background:none;cursor:pointer;line-height:0;opacity:.5;transition:opacity .2s,border-color .2s,transform .2s}' +
      '.idiomas button:hover{opacity:1;transform:translateY(-1px)}' +
      '.idiomas button[aria-pressed="true"]{opacity:1;border-color:#E0452E}' +
      '.idiomas svg{display:block;width:26px;height:auto;border-radius:3px;box-shadow:0 0 0 1px rgba(243,239,232,.25)}' +
      '@media(max-width:360px){.idiomas{gap:3px}.idiomas svg{width:22px}}';
    document.head.appendChild(st);
    var nav = document.createElement('div');
    nav.className = 'idiomas'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', T('Idioma'));
    nav.innerHTML = LANGS.map(function (l) { return '<button type="button" data-l="' + l + '" lang="' + l + '" aria-pressed="' + (l === lang) + '" title="' + NOMBRE[l] + '" aria-label="' + NOMBRE[l] + '">' + bandera(l) + '</button>'; }).join('');
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-l]'); if (!b) return;
      var l = b.getAttribute('data-l'); if (l === lang) return;
      try { localStorage.setItem(CLAVE, l); } catch (err) {}
      location.reload();
    });
    cab.appendChild(nav);
  }

  window.T = T;
  window.HK_I18N = { lang: lang, locale: LOCALE, T: T, num: num, euros: euros, traducir: traducir };
  function iniciar() { traducir(document.body); selector(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
