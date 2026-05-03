# MoneyTrack — Guide d'installation

## Etape 1 — Creer le projet Expo de base

Ouvrir un terminal et executer :

```
npx create-expo-app@latest MoneyTrack --template blank
cd MoneyTrack
```

---

## Etape 2 — Installer les dependances

Copier-coller cette commande en une seule fois :

```
npm install @react-native-async-storage/async-storage @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-svg react-native-chart-kit expo-linear-gradient @expo/vector-icons
```

---

## Etape 3 — Copier les fichiers sources

Depuis ce ZIP, copier dans le dossier MoneyTrack :

- App.js           → remplace le App.js existant
- babel.config.js  → remplace le babel.config.js existant
- src/             → copier tout le dossier src dans MoneyTrack/

Structure finale attendue :
```
MoneyTrack/
├── App.js                        <- remplace l'existant
├── babel.config.js               <- remplace l'existant
├── package.json                  <- NE PAS remplacer
├── app.json                      <- NE PAS remplacer
└── src/
    ├── constants/index.js
    ├── utils/index.js
    ├── context/AppContext.js
    ├── navigation/AppNavigator.js
    ├── components/
    │   ├── UI.js
    │   └── TransactionItem.js
    └── screens/
        ├── OnboardingScreen.js
        ├── LoginScreen.js
        ├── RegisterScreen.js
        ├── HomeScreen.js
        ├── AddTransactionScreen.js
        ├── HistoryScreen.js
        ├── StatsScreen.js
        └── ProfileScreen.js
```

---

## Etape 4 — Lancer l'application

```
npx expo start
```

Scanner le QR code avec Expo Go sur votre telephone.

---

## Problemes courants

### "Cannot find module X"
Verifier que npm install s'est bien termine sans erreur fatale.

### Ecran blanc au demarrage
Vider le cache : `npx expo start --clear`

### Erreur reanimated
S'assurer que babel.config.js contient bien le plugin reanimated,
puis relancer avec : `npx expo start --clear`
