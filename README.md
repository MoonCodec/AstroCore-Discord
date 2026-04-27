# 🛰️ AstroCore Discord

**AstroCore** est un terminal d'astronomie haute performance pour Discord, alimenté par les API de la NASA. Conçu pour la précision et la stabilité, il transforme votre serveur en un véritable centre de contrôle spatial capable de monitorer le Deep Space en temps réel.

---

## 🚀 Fonctionnalités Premium

Le bot exploite des flux de données NASA de pointe pour offrir une immersion totale :

* **🔭 Imagerie Deep Space** : Accès aux archives APOD (Astronomy Picture of the Day) avec support HD, métadonnées complètes et gestion des vidéos.
* **🚨 Radar NEO (Near-Earth Objects)** : Surveillance tactique des objets géocroiseurs avec détection des menaces et calcul des distances lunaires (LD).
* **🔴 Exploration Martienne** : Transmission directe des dernières photos haute résolution du Rover Perseverance et analyses environnementales.
* **🛰️ Tracking ISS** : Télémétrie GPS en direct de la Station Spatiale Internationale avec reverse-geocoding et cartographie satellite.
* **👨‍🚀 Recensement Humain** : Monitoring en temps réel des équipages présents en orbite (ISS, Tiangong).
* **🌌 Aide à l'Observation** : Modèles prédictifs de "Stargazing" analysant la couverture nuageuse et la stabilité atmosphérique (Seeing).
* **📖 Catalogue Kepler** : Exploration interactive des exoplanètes découvertes avec détails sur l'habitabilité et la composition.

---

## 🛠️ Architecture & Performance

AstroCore est optimisé pour un environnement de production sur **Render** :

* **Moteur** : Node.js & Discord.js v14.
* **Système Keep-Alive** : Serveur Express intégré pour prévenir la mise en veille des instances Render Free Tier.
* **Robustesse** : Gestionnaire d'erreurs global (Anti-Crash) pour intercepter les exceptions et les expirations d'interactions API.
* **Localisation** : Traduction dynamique des données techniques NASA pour une accessibilité maximale.

---