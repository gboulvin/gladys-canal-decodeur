# Canal+ (décodeur)

Pilotez votre décodeur Canal+ UHD / G9 depuis Gladys sur le réseau local (sans cloud).

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes, cherchez **Canal+ (décodeur)** et cliquez sur **Installer**.

## Configuration

Renseignez l'**Adresse du décodeur** (adresse IP sur votre réseau ; réservez-la dans votre box pour qu'elle ne change pas). Le port et le chemin des commandes ne sont à modifier que si votre boîtier en utilise d'autres. Cliquez sur **Tester la connexion**.

> Important : Canal+ ne publie aucune API locale officielle. Cette intégration envoie les touches de télécommande en HTTP, à la manière des box d'opérateurs français. Elle n'a pas été vérifiée sur un vrai G9 : si le test échoue, ajustez le port et le chemin, et partagez vos observations dans une issue.

## Utilisation

L'appareil **Canal+ decoder** propose un interrupteur marche/veille (état lu chaque minute) et un capteur « joignable ».

## Scènes et tableaux de bord

- **Déclencheurs** : décodeur allumé ou éteint (filtre sur le nouvel état), décodeur injoignable.
- **Actions** : appuyer sur une touche (marche/arrêt, volume, chaînes, flèches, OK, retour, menu, lecture/pause) et allumer ou éteindre le décodeur (vérifie le résultat).
- **Widget** « Décodeur Canal+ » : état en direct, adresse, et boutons marche/arrêt, muet et volume.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-canal-decodeur/issues).
