# Element Call

Ouvrez un appel vidéo depuis la sonnette : l'intégration crée une salle Jitsi Meet ou Element Call privée et vous donne son lien.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Element Call** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Choisissez le **service vidéo** (Jitsi Meet ou Element Call) et l'adresse de votre serveur. Les valeurs par défaut pointent vers des serveurs publics ; pour rester entièrement en local, hébergez Jitsi Meet ou Element Call chez vous et saisissez son adresse (http ou https). Un suffixe aléatoire est ajouté à chaque nom de salle : un lien ne peut pas être deviné. L'intégration ne fait aucun appel réseau : elle construit seulement des liens. Le bouton **Générer un lien de test** en affiche un.

## Utilisation

Ajoutez l'appareil **Video intercom** depuis l'onglet Découverte. L'allumer ouvre un appel et publie le lien dans son texte **Call link** ; l'éteindre termine l'appel.

## Scènes et tableaux de bord

- **Déclencheur** _Appel vidéo lancé_ : émis quand une personne ouvre un appel depuis l'interrupteur ou le widget (variables : `url`, `room`, `provider`).
- **Action** _Lancer un appel vidéo_ : crée une salle et renvoie `url`, `room` et `provider`, à envoyer aux téléphones avec une action de message. Scène type : bouton de sonnette pressé, lancer un appel vidéo, envoyer le lien. Elle n'émet aucun déclencheur, pour éviter les boucles.
- **Action** _Terminer l'appel vidéo_ : oublie le lien en cours (sortie `ended`).
- **Widget** _Interphone vidéo_ : état de l'appel, lien, boutons pour lancer ou terminer un appel. Le bouton _Rejoindre_ exige un serveur https ; sinon copiez le lien affiché.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-element-call-jitsi-interphone-video/issues).
