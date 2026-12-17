import React, { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase (authentification) ─────────────────────────────────────────────
var SUPABASE_URL = "https://ylxwecvaudacpahonosy.supabase.co";
var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlseHdlY3ZhdWRhY3BhaG9ub3N5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3NDM3NzUsImV4cCI6MjA5ODMxOTc3NX0.LXcLDyTrwureWtJJdxP7vlS0ptT8vdiotePT8OIg0as";
var supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    detectSessionInUrl: true,
    autoRefreshToken: true,
    persistSession: true,
  }
});


// ── Thèmes ─────────────────────────────────────────────────────────────────
const LIGHT = {
  bg: "#fafafa", card: "#ffffff", input: "#f5f5f5",
  border: "#e8e8e8", bsub: "#f0f0f0",
  text: "#1a1a2e", sub: "#888", muted: "#bbb",
  nav: "#ffffff", nborder: "#e5e5e5", accent: "#1a1a2e",
};
const DARK = {
  bg: "#0f0f14", card: "#1c1c27", input: "#252535",
  border: "#2e2e42", bsub: "#252535",
  text: "#f0f0f5", sub: "#8888aa", muted: "#55556a",
  nav: "#1c1c27", nborder: "#2e2e42", accent: "#6366f1",
};

// ── Constantes ─────────────────────────────────────────────────────────────
const MAX_URBAN_KM = 100; // Au-delà, on refuse le calcul (pas une appli de longue distance)

// ── Données ────────────────────────────────────────────────────────────────
const PLATFORMS = {
  uber:   { name: "Uber",   short: "Ub", color: "#000",    tc: "#fff", base: 1.5, pKm: 1.20, pMin: 0.22, stars: 4.6, appUrl: "https://apps.apple.com/fr/app/uber-demandez-une-course/id368677368", categories: [{label:"UberX", seats:4},{label:"Uber Comfort", seats:4},{label:"Uber XL", seats:6},{label:"Uber Van", seats:7}] },
  bolt:   { name: "Bolt",   short: "Bt", color: "#34d186", tc: "#fff", base: 1.1, pKm: 0.95, pMin: 0.18, stars: 4.8, appUrl: "https://apps.apple.com/fr/app/bolt-commandez-une-course/id675033630", categories: [{label:"Bolt Standard", seats:4},{label:"Bolt XL", seats:6}] },
  heetch: { name: "Heetch", short: "He", color: "#ff1c5b", tc: "#fff", base: 1.3, pKm: 1.05, pMin: 0.20, stars: 4.7, appUrl: "https://apps.apple.com/fr/app/heetch-vtc/id899361275", categories: [{label:"Heetch", seats:4},{label:"Heetch XL", seats:6}] },
  marcel: { name: "Marcel", short: "Ma", color: "#6b6b76", tc: "#fff", base: 2.0, pKm: 1.45, pMin: 0.28, stars: 4.9, appUrl: "https://apps.apple.com/fr/app/marcel-vtc/id1043720189", cities: ["paris"], categories: [{label:"Marcel Berline", seats:4},{label:"Marcel Van", seats:7}] },
};
// Scooters partagés (permis requis, à deux places, ~50cm3 électrique)
const MOPEDS = {
  yego:      { name: "Yego",      short: "Yg", color: "#FF6B00", tc: "#fff", base: 0, pKm: 0, pMin: 0.39, stars: 4.3,
    cities: ["paris", "bordeaux", "toulouse", "nice"],
    label: "Scooter électrique", seats: 2, speed: 50,
    info: "2 casques inclus · Permis AM/B requis",
    appUrl: "https://apps.apple.com/fr/app/yego-mobility/id1181020675" },
  cityscoot: { name: "Cityscoot", short: "Cs", color: "#00C4B4", tc: "#fff", base: 0, pKm: 0, pMin: 0.35, stars: 4.5,
    cities: ["paris", "nice"],
    label: "Scooter électrique", seats: 1, speed: 45,
    info: "1 casque inclus · Assurance incluse · Permis AM/B requis",
    appUrl: "https://apps.apple.com/fr/app/cityscoot/id1010654011" },
};

const SCOOTERS = {
  lime_sc:  { name: "Lime",   short: "Lm", color: "#00c853", tc: "#fff", unlock: 1.0, pMin: 0.25, type: "scooter", label: "Trottinette",  bat: 78,  appUrl: "https://apps.apple.com/fr/app/lime/id1199780189" },
  lime_bk:  { name: "Lime",   short: "Lm", color: "#00c853", tc: "#fff", unlock: 1.0, pMin: 0.20, type: "bike",    label: "Vélo libre",   bat: 65,  appUrl: "https://apps.apple.com/fr/app/lime/id1199780189" },
  dott_sc:  { name: "Dott",   short: "Dt", color: "#ff4a17", tc: "#fff", unlock: 1.0, pMin: 0.20, type: "scooter", label: "Trottinette",  bat: 91,  appUrl: "https://apps.apple.com/fr/app/dott/id1434242987" },
  dott_bk:  { name: "Dott",   short: "Dt", color: "#ff4a17", tc: "#fff", unlock: 1.0, pMin: 0.16, type: "bike",    label: "Vélo libre",   bat: 88,  appUrl: "https://apps.apple.com/fr/app/dott/id1434242987" },
  bird:     { name: "Bird",   short: "Bd", color: "#111111", tc: "#fff", unlock: 1.0, pMin: 0.26, type: "scooter", label: "Trottinette",  bat: 60,  appUrl: "https://apps.apple.com/fr/app/bird/id1260842311" },
  voi:       { name: "Voi",    short: "Vo", color: "#ff3366", tc: "#fff", unlock: 1.0, pMin: 0.23, type: "scooter", label: "Trottinette",  bat: 72,  appUrl: "https://apps.apple.com/fr/app/voi-scooters/id1445268803" },
  voi_bk:    { name: "Voi",    short: "Vo", color: "#ff3366", tc: "#fff", unlock: 0,   pMin: 0.21, type: "bike",    label: "Vélo libre",   bat: null, appUrl: "https://apps.apple.com/fr/app/voi-scooters/id1445268803" },
  ecovelo_sc:{ name: "EcoVelo", short: "Ec", color: "#2d9e47", tc: "#fff", unlock: 1.0, pMin: 0.19, type: "scooter", label: "Trottinette", bat: null, appUrl: "https://apps.apple.com/fr/app/ecovelo/id1548620370" },
  ecovelo_bk:{ name: "EcoVelo", short: "Ec", color: "#2d9e47", tc: "#fff", unlock: 0,   pMin: 0.10, type: "bike",    label: "Vélo libre",   bat: null, appUrl: "https://apps.apple.com/fr/app/ecovelo/id1548620370" },
  yego_moped:{ name: "Yego",   short: "Yg", color: "#FF6B00", tc: "#fff", unlock: 0,   pMin: 0.32, type: "moped",   label: "Scooter élec.", bat: null, appUrl: "https://apps.apple.com/fr/app/yego-mobility/id1181020675" },
  pony_sc:  { name: "Pony",   short: "Po", color: "#f5a623", tc: "#fff", unlock: 1.0, pMin: 0.22, type: "scooter", label: "Trottinette",  bat: 75,  appUrl: "https://apps.apple.com/fr/app/pony/id1488290696" },
  pony_bk:  { name: "Pony",   short: "Po", color: "#f5a623", tc: "#fff", unlock: 1.0, pMin: 0.18, type: "bike",    label: "Vélo libre",   bat: 80,  appUrl: "https://apps.apple.com/fr/app/pony/id1488290696" },
  velib:    { name: "Vélib'", short: "Vb", color: "#0072b9", tc: "#fff", unlock: 0,   pMin: 0.17, type: "station", label: "Vélo en station", bat: null },
};
const HISTORY_DATA = [
  { id: 1, plId: "bolt",   from: "Gare du Nord", to: "Tour Eiffel",  price: 8.20,  dur: 14, date: "__today__", saved: 3.20, eco: true  },
  { id: 2, plId: "lime_sc",   from: "République",   to: "Bastille",     price: 5.40,  dur: 18, date: "__yesterday__", saved: null, eco: true, sc: true },
  { id: 3, plId: "heetch", from: "Châtelet",     to: "Montmartre",   price: 12.80, dur: 22, date: "__yesterday__", saved: null, eco: false },
  { id: 4, plId: "uber",   from: "Opéra",        to: "Saint-Lazare", price: 7.60,  dur: 9,  date: "Lundi",       saved: null, eco: false },
];
const MONTHLY = [];
const PLACES = [
  { label: "Gare du Nord, Paris", lat: 48.8809, lng: 2.3553 },
  { label: "Gare de Lyon, Paris", lat: 48.8448, lng: 2.3735 },
  { label: "Gare Montparnasse, Paris", lat: 48.8410, lng: 2.3210 },
  { label: "Gare Saint-Lazare, Paris", lat: 48.8759, lng: 2.3247 },
  { label: "Gare de l'Est, Paris", lat: 48.8767, lng: 2.3590 },
  { label: "Tour Eiffel, Paris", lat: 48.8584, lng: 2.2945 },
  { label: "Musée du Louvre, Paris", lat: 48.8606, lng: 2.3376 },
  { label: "Notre-Dame de Paris", lat: 48.8530, lng: 2.3499 },
  { label: "Arc de Triomphe, Paris", lat: 48.8738, lng: 2.2950 },
  { label: "Sacré-Cœur, Montmartre", lat: 48.8867, lng: 2.3431 },
  { label: "Musée d'Orsay, Paris", lat: 48.8600, lng: 2.3266 },
  { label: "Centre Pompidou, Paris", lat: 48.8606, lng: 2.3522 },
  { label: "Opéra Garnier, Paris", lat: 48.8719, lng: 2.3316 },
  { label: "Invalides, Paris", lat: 48.8566, lng: 2.3122 },
  { label: "Bastille, Paris", lat: 48.8533, lng: 2.3692 },
  { label: "République, Paris", lat: 48.8675, lng: 2.3636 },
  { label: "Châtelet, Paris", lat: 48.8585, lng: 2.3469 },
  { label: "Nation, Paris", lat: 48.8483, lng: 2.3954 },
  { label: "Champs-Élysées, Paris", lat: 48.8698, lng: 2.3078 },
  { label: "Jardin du Luxembourg", lat: 48.8462, lng: 2.3372 },
  { label: "Le Marais, Paris 4e", lat: 48.8566, lng: 2.3578 },
  { label: "Montmartre, Paris 18e", lat: 48.8867, lng: 2.3431 },
  { label: "Saint-Germain-des-Prés", lat: 48.8540, lng: 2.3337 },
  { label: "Canal Saint-Martin", lat: 48.8710, lng: 2.3622 },
  { label: "Pigalle, Paris 9e", lat: 48.8826, lng: 2.3347 },
  { label: "La Défense", lat: 48.8924, lng: 2.2380 },
  { label: "Neuilly-sur-Seine", lat: 48.8847, lng: 2.2683 },
  { label: "Boulogne-Billancourt", lat: 48.8355, lng: 2.2408 },
  { label: "Saint-Denis", lat: 48.9362, lng: 2.3574 },
  { label: "Vincennes", lat: 48.8476, lng: 2.4390 },
  { label: "Versailles", lat: 48.8014, lng: 2.1301 },
  { label: "Aéroport CDG Terminal 1", lat: 49.0097, lng: 2.5479 },
  { label: "Aéroport CDG Terminal 2", lat: 49.0079, lng: 2.5693 },
  { label: "Aéroport d'Orly", lat: 48.7233, lng: 2.3794 },
  { label: "Stade de France, Saint-Denis", lat: 48.9244, lng: 2.3601 },
  { label: "Parc des Princes, Paris", lat: 48.8414, lng: 2.2530 },
  { label: "Accor Arena Bercy, Paris", lat: 48.8383, lng: 2.3790 },
  { label: "Disneyland Paris", lat: 48.8722, lng: 2.7759 },
  { label: "Galeries Lafayette, Paris", lat: 48.8739, lng: 2.3320 },
  { label: "Sorbonne, Paris 5e", lat: 48.8485, lng: 2.3431 },
  { label: "Sciences Po, Paris", lat: 48.8541, lng: 2.3281 },
  { label: "Levallois-Perret", lat: 48.8953, lng: 2.2874 },
  { label: "Issy-les-Moulineaux", lat: 48.8237, lng: 2.2723 },
];


// ── Logo Enhax (base64) ───────────────────────────────────────────────────────
var ENHAX_LOGO = "data:image/png;base64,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";

// ── JCDecaux API Key ──────────────────────────────────────────────────────────
// 👉 Clé gratuite sur developer.jcdecaux.com
var JCDECAUX_KEY = "eda50bf626d4fb2030eef046f308a30c0ce0fe8c";

// ── Mapbox Token (module level) ───────────────────────────────────────────
// 👉 Remplace par ton token sur https://mapbox.com
var MAPBOX_TOKEN = process.env.REACT_APP_MAPBOX_TOKEN || "";

// ── Notifications ──────────────────────────────────────────────────────────
var NOTIF_TEMPLATES = [];


// ── Textes légaux ───────────────────────────────────────────────────────────
// ── Système de traductions i18n ────────────────────────────────────────────
var TRANSLATIONS = {
  fr: {
    // Navigation
    nav_compare:   "Comparer",
    nav_map:       "Carte",
    nav_history:   "Historique",
    nav_profile:   "Profil",

    // Carte
    map_where:     "Où voulez-vous aller ?",
    map_depart:    "Départ",
    fav_search:    "Recherche une adresse…",
    map_locating:  "📍 Localisation en cours...",
    map_enter_dest:"Entrez une destination",
    map_enter_desc:"pour accéder aux trottinettes, vélos et VTC disponibles",
    map_legend:    "Légende",
    map_route_car: "Trajet véhicule",
    map_route_walk:"Trajet piéton",
    map_vehicles:  "Véhicules à proximité",
    map_title:     "Carte",
    filter_none:   "Rien",
    filter_veh:    "🚗 Véhicules",
    filter_micro:  "🛴 Micromobilité",
    filter_scooter:"🛴 Trottinettes",
    filter_all:    "Tout",
    filter_scooter_label: "Trottinettes",
    filter_bike_label:    "Vélos libres",
    filter_station_label: "Vélos en station",
    filter_bike:   "🚲 Vélos libres",
    filter_station:"🅿️ Vélos en station",
    filter_moped:  "🛵 Scooters",

    // Comparateur
    compare_vtc:   "Véhicules",
    compare_micro: "Micro-mobilité",
    compare_pax1:  "1 passager",
    compare_pax:   "passagers",
    compare_sort_dist: "📍 Distance",
    compare_sort_range:"🔋 Autonomie",
    compare_no_dest:   "Entrez une destination pour comparer",
    compare_vtc_label: "🚗 VTC",
    compare_moped_label:"🛵 Scooters",

    // Messages vides
    no_scooter:    "Aucun opérateur de trottinette n'est référencé dans cette ville par Mobio.",
    no_bike:       "Aucun opérateur de vélo libre n'est référencé dans cette ville par Mobio.",
    no_moped:      "Aucun opérateur de scooter n'est référencé dans cette ville par Mobio.",
    no_station:    "Aucun opérateur de vélo en station n'est référencé dans cette ville par Mobio.",
    trip_too_long:     "Trajet trop long pour la comparaison",
    no_vtc_available:  "Aucun véhicule disponible",
    no_vtc_passengers: "Aucune option pour {n} passagers. Essaie de réduire le nombre.",
    no_free_bike_city: "Pas de vélos libres à {city} — uniquement des stations {service}.",
    loading_vehicles: "Chargement des véhicules…",
    no_vehicle_type: "Aucun véhicule de ce type détecté dans ce périmètre.",
    no_operator_city: "Aucun opérateur de micro-mobilité n'est référencé dans cette ville par Mobio.",
    no_sub_tariff: "tarif sans abo",
    filter_label: "Filtrer",
    hidden_ops: "{n} masqué(s)",
    walk_suffix: "à pied",
    continue_google: "Continuer avec Google",
    loading_realtime: "Chargement des données temps réel…",
    n_elec: "élec",
    n_mech: "méca",
    tab_price: "💰 Prix",
    tab_time: "⏱ Temps",
    long_trip_warning: "⚠️ Trajet de {km} km — Mobio est conçu pour la mobilité urbaine (moins de {max} km). Les estimations affichées ne sont pas représentatives.",
    stat_distance: "Distance",
    stat_duration: "Durée",
    stat_traffic:  "Trafic",

    // Profil
    profile_title:  "Mon compte",
    profile_premium:"Premium",
    profile_free:   "Compte gratuit",
    profile_prefs:  "Préférences",
    profile_dark:   "Mode sombre",
    profile_eco:    "Mode éco",
    profile_eco_desc:"Véhicules électriques en priorité",
    profile_radius: "Rayon de recherche",
    profile_radius_desc:"S'applique à la carte et au comparateur",
    profile_lang:   "Langue",
    profile_logout: "Se déconnecter",
    profile_favs:   "Mes favoris",
    profile_about:  "À propos",
    profile_cgu:    "CGU",
    profile_privacy:"Confidentialité",

    // Auth
    auth_subtitle:  "Content de te revoir !",
    auth_signin:    "J'ai déjà un compte",
    auth_signup:    "Crée ton compte gratuitement",
    auth_email:     "Email",
    auth_password:  "Mot de passe",
    auth_login_btn: "Se connecter",
    auth_signup_btn:"Créer mon compte",
    auth_back:      "← Retour",
    auth_confirm:   "Vérifie ta boîte mail pour confirmer ton compte !",
    auth_legal:     "En créant un compte, tu acceptes nos CGU et notre politique de confidentialité.",
    auth_confirm_pwd: "Confirme ton mot de passe",
    auth_firstname:   "Prénom",
    auth_city:        "Ta ville principale",
    auth_birthdate:   "Date de naissance",
    auth_feat1:     "Carte temps réel des trottinettes et vélos",
    auth_feat2:     "Comparateur de prix VTC (estimé pour le moment)",
    auth_feat3:     "14 villes françaises couvertes",
    profile_trips:  "Trajets",
    profile_saved:  "Économisés",

    // Station
    station_bikes:  "vélos dispo",
    station_free:   "Gratuit",
    station_then:   "€/min ensuite",

    // Général
    km_walk:        "m à pied",
    battery:        "Autonomie",
    unlock:         "Déverrouillage",
    per_min:        "€/min",
    open_app:       "Ouvrir →",
    estimation:     "💡 Prix en estimation",
    surge_title:    "Prix dynamiques en cours",
    surge_sub:      "Forte demande",

    // Historique
    history_title:  "Historique",
    history_sub:    "Tous tes trajets en un coup d'œil",
    history_trips:  "Trajets réservés",
    history_spent:  "Dépenses",
    history_saved:  "Économies",
    history_co2:    "CO2 évité",
    history_via:    "via Mobio",
    history_thanks: "grâce à Mobio",
    history_vs:     "vs essence",

    // Comparateur
    compare_choose: "Choisis ta destination",
    compare_sub:    "Tous les transports, un seul endroit",

    // Profil sections
    profile_radius_title: "Rayon de recherche",
    profile_about_title:  "À propos",
    profile_about_app:    "À propos de Mobio",

    // Profil extra
    profile_logout_btn:   "Déconnexion",
    profile_favs_title:   "ADRESSES FAVORITES",
    profile_platforms:    "PLATEFORMES",
    profile_legal:        "LÉGAL",
    profile_contact:      "Nous contacter",
    profile_rate:         "Noter l'app",
    profile_rate_sub:     "Laisser un avis",
    profile_share:        "Partager Mobio",
    profile_share_sub:    "Envoyer à un ami",
    profile_cgu_full:     "Conditions d'utilisation",
    profile_privacy_full: "Politique de confidentialité",
    profile_cookies:      "Gestion des cookies",
    profile_available:    "Disponible",
    profile_mobile_app:   "Application mobile",
    fav_home:             "Domicile",
    fav_work:             "Bureau",
    fav_undefined:        "Non défini",
    fav_add:              "Ajouter un favori",
    fav_new:              "+ Nouveau",

    // Comparateur extra
    compare_price_asc:    "Prix croissant",
    compare_price_desc:   "Prix décroissant",

    // Historique extra
    hist_today:           "Aujourd'hui",
    hist_yesterday:       "Hier",
    hist_electric:        "Électrique",
    hist_saved_badge:     "économisés",

    // Mois
    month_jan: "Jan", month_feb: "Fév", month_mar: "Mar",
    month_apr: "Avr", month_may: "Mai", month_jun: "Juin",
    month_jul: "Juil", month_aug: "Août", month_sep: "Sep",
    month_oct: "Oct", month_nov: "Nov", month_dec: "Déc",

    // Carte extra
    map_search_radius:    "Afficher les véhicules dans un rayon de",
    map_radius_desc:      "S'applique à la carte et au comparateur",
    map_enter_dest_rien:  "Entrez une destination pour voir les tracés.",
    no_scooter_city:  "Pas de scooter dans cette ville",
    yego_cities:      "Yego opère à Paris, Bordeaux, Toulouse et Nice.",
    price_estimation: "Prix en estimation",
    price_info_title: "D'où viennent ces prix ?",
    price_info_body1: "Mobio n'a pas encore d'accès direct aux prix ou positions en temps réel des VTC et scooters (Uber, Bolt, Heetch, Marcel, Yego, Cityscoot). Ces opérateurs ne publient pas cette donnée publiquement.",
    price_info_body2: "Les prix affichés sont donc des estimations, calculées à partir des grilles tarifaires publiques de chaque opérateur (prise en charge + prix au km + prix à la minute), appliquées à la distance et la durée réelles de ton trajet.",
    price_info_body3: "Une majoration est aussi simulée aux heures de forte demande habituelle (heures de pointe, soirées, nuits de weekend) — ce n'est pas la tarification dynamique réelle de l'opérateur en direct, juste une estimation basée sur les tendances courantes.",
    price_info_ok:    "Compris",
    coming_soon:          "Prochainement disponible",
    vtc_map_msg:          "La position en temps réel des VTC nécessite un partenariat avec les opérateurs. En attendant, retrouve une estimation de prix dans l'onglet Comparer.",
    vehicles_nearby:      "VÉHICULES À PROXIMITÉ",
  },

  en: {
    // Navigation
    nav_compare:   "Compare",
    nav_map:       "Map",
    nav_history:   "History",
    nav_profile:   "Profile",

    // Map
    map_where:     "Where do you want to go?",
    map_depart:    "Departure",
    fav_search:    "Search an address…",
    map_locating:  "📍 Locating...",
    map_enter_dest:"Enter a destination",
    map_enter_desc:"to access nearby scooters, bikes and ride-hailing",
    map_legend:    "Legend",
    map_route_car: "Vehicle route",
    map_route_walk:"Walking route",
    map_vehicles:  "Nearby vehicles",
    map_title:     "Map",
    filter_none:   "None",
    filter_veh:    "🚗 Vehicles",
    filter_micro:  "🛴 Micromobility",
    filter_scooter:"🛴 Scooters",
    filter_all:    "All",
    filter_scooter_label: "Scooters",
    filter_bike_label:    "Free bikes",
    filter_station_label: "Bike stations",
    filter_bike:   "🚲 Free bikes",
    filter_station:"🅿️ Bike stations",
    filter_moped:  "🛵 Mopeds",

    // Compare
    compare_vtc:   "Vehicles",
    compare_micro: "Micromobility",
    compare_pax1:  "1 passenger",
    compare_pax:   "passengers",
    compare_sort_dist: "📍 Distance",
    compare_sort_range:"🔋 Range",
    compare_no_dest:   "Enter a destination to compare",
    compare_vtc_label: "🚗 Ride-hailing",
    compare_moped_label:"🛵 Mopeds",

    // Empty states
    no_scooter:    "No scooter operator is listed in this city by Mobio.",
    no_bike:       "No free bike operator is listed in this city by Mobio.",
    no_moped:      "No moped operator is listed in this city by Mobio.",
    no_station:    "No bike station operator is listed in this city by Mobio.",
    trip_too_long:     "Trip too long for comparison",
    no_vtc_available:  "No vehicles available",
    no_vtc_passengers: "No option for {n} passengers. Try reducing the count.",
    no_free_bike_city: "No free bikes in {city} — docking stations only ({service}).",
    loading_vehicles: "Loading vehicles…",
    no_vehicle_type: "No vehicles of this type found nearby.",
    no_operator_city: "Mobio lists no micromobility operator in this city.",
    no_sub_tariff: "non-subscriber rate",
    filter_label: "Filter",
    hidden_ops: "{n} hidden",
    walk_suffix: "on foot",
    continue_google: "Continue with Google",
    loading_realtime: "Loading live data…",
    n_elec: "elec",
    n_mech: "mech",
    tab_price: "💰 Price",
    tab_time: "⏱ Time",
    long_trip_warning: "⚠️ {km} km trip — Mobio is designed for urban mobility (under {max} km). Estimates shown may not be accurate.",
    stat_distance: "Distance",
    stat_duration: "Duration",
    stat_traffic:  "Traffic",

    // Profile
    profile_title:  "My account",
    profile_premium:"Premium",
    profile_free:   "Free account",
    profile_prefs:  "Preferences",
    profile_dark:   "Dark mode",
    profile_eco:    "Eco mode",
    profile_eco_desc:"Electric vehicles first",
    profile_radius: "Search radius",
    profile_radius_desc:"Applies to map and compare",
    profile_lang:   "Language",
    profile_logout: "Sign out",
    profile_favs:   "My favourites",
    profile_about:  "About",
    profile_cgu:    "Terms of use",
    profile_privacy:"Privacy policy",

    // Auth
    auth_subtitle:  "Urban mobility, all in one.",
    auth_signin:    "I already have an account",
    auth_signup:    "Create an account",
    auth_email:     "Email",
    auth_password:  "Password",
    auth_login_btn: "Sign in",
    auth_signup_btn:"Create my account",
    auth_back:      "← Back",
    auth_confirm:   "Check your inbox to confirm your account!",
    auth_legal:     "By creating an account, you agree to our Terms and Privacy Policy.",
    auth_confirm_pwd: "Confirm your password",
    auth_firstname:   "First name",
    auth_city:        "Your main city",
    auth_birthdate:   "Date of birth",
    auth_feat1:     "Real-time map of scooters and bikes",
    auth_feat2:     "Ride-hailing price comparison (estimated for now)",
    auth_feat3:     "14 French cities covered",
    profile_trips:  "Trips",
    profile_saved:  "Saved",

    // Station
    station_bikes:  "bikes available",
    station_free:   "Free",
    station_then:   "€/min after",

    // General
    km_walk:        "m walk",
    battery:        "Range",
    unlock:         "Unlock fee",
    per_min:        "€/min",
    open_app:       "Open →",
    estimation:     "💡 Estimated price",
    surge_title:    "Dynamic pricing active",
    surge_sub:      "High demand",

    // History
    history_title:  "History",
    history_sub:    "All your trips at a glance",
    history_trips:  "Trips booked",
    history_spent:  "Expenses",
    history_saved:  "Savings",
    history_co2:    "CO2 saved",
    history_via:    "via Mobio",
    history_thanks: "thanks to Mobio",
    history_vs:     "vs car",

    // Compare
    compare_choose: "Choose your destination",
    compare_sub:    "All transports, one place",

    // Profile sections
    profile_radius_title: "Search radius",
    profile_about_title:  "About",
    profile_about_app:    "About Mobio",

    // Profile extra
    profile_logout_btn:   "Sign out",
    profile_favs_title:   "FAVOURITE ADDRESSES",
    profile_platforms:    "PLATFORMS",
    profile_legal:        "LEGAL",
    profile_contact:      "Contact us",
    profile_rate:         "Rate the app",
    profile_rate_sub:     "Leave a review",
    profile_share:        "Share Mobio",
    profile_share_sub:    "Send to a friend",
    profile_cgu_full:     "Terms of use",
    profile_privacy_full: "Privacy policy",
    profile_cookies:      "Cookie settings",
    profile_available:    "Available",
    profile_mobile_app:   "Mobile app",
    fav_home:             "Home",
    fav_work:             "Work",
    fav_undefined:        "Not set",
    fav_add:              "Add favourite",
    fav_new:              "+ New",

    // Compare extra
    compare_price_asc:    "Price ascending",
    compare_price_desc:   "Price descending",

    // History extra
    hist_today:           "Today",
    hist_yesterday:       "Yesterday",
    hist_electric:        "Electric",
    hist_saved_badge:     "saved",

    // Months
    month_jan: "Jan", month_feb: "Feb", month_mar: "Mar",
    month_apr: "Apr", month_may: "May", month_jun: "Jun",
    month_jul: "Jul", month_aug: "Aug", month_sep: "Sep",
    month_oct: "Oct", month_nov: "Nov", month_dec: "Dec",

    // Map extra
    map_search_radius:    "Show vehicles within",
    map_radius_desc:      "Applies to map and compare",
    map_enter_dest_rien:  "Enter a destination to see routes.",
    no_scooter_city:  "No scooters available in this city",
    yego_cities:      "Yego operates in Paris, Bordeaux, Toulouse and Nice.",
    price_estimation: "Estimated price",
    price_info_title: "Where do these prices come from?",
    price_info_body1: "Mobio doesn't yet have direct access to real-time VTC and scooter prices (Uber, Bolt, Heetch, Marcel, Yego, Cityscoot). These operators don't publish this data publicly.",
    price_info_body2: "The prices shown are estimates, calculated from each operator's public fare grids (pickup fee + price per km + price per minute), applied to the actual distance and duration of your trip.",
    price_info_body3: "A surge is also simulated during peak demand times (rush hours, evenings, weekend nights) — this is not the operator's actual dynamic pricing, just an estimate based on current trends.",
    price_info_ok:    "Got it",
    coming_soon:          "Coming soon",
    vtc_map_msg:          "Real-time VTC positions require operator partnerships. In the meantime, find price estimates in the Compare tab.",
    vehicles_nearby:      "NEARBY VEHICLES",
  }
};

var currentLang = "fr"; // module-level lang cache for non-prop contexts

function getT(lang) {
  return function(key) {
    var l = lang || localStorage.getItem("mobio_lang") || "fr";
    return (TRANSLATIONS[l] && TRANSLATIONS[l][key]) || TRANSLATIONS["fr"][key] || key;
  };
}

// Fonction globale t() toujours disponible — lit la langue depuis localStorage
function t(key, forceLang) {
  var lang = forceLang || localStorage.getItem("mobio_lang") || "fr";
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS["fr"][key] || key;
}

var CGU_TEXT = [
  { title: "1. Éditeur de l'application", content: "L'application Mobio est éditée par Ugo Azoulay, auto-entrepreneur immatriculé sous le numéro SIRET 91812281300028, domicilié à 207 rue du Rouet, 13008 Marseille, France. Contact : ugo.azoulay@gmail.com" },
  { title: "2. Description du service", content: "Mobio est une application de comparaison de prix permettant aux utilisateurs de comparer en temps réel les tarifs des plateformes de VTC (Uber, Bolt, Heetch, Marcel) et de micro-mobilité (Lime, Tier, Dott, Vélib'). Mobio n'est pas une plateforme de réservation et n'est affiliée à aucune des plateformes comparées." },
  { title: "3. Accès au service", content: "L'accès à Mobio est gratuit. Certaines fonctionnalités avancées nécessitent un abonnement Pro. L'utilisateur doit être âgé d'au moins 18 ans pour utiliser le service. L'éditeur se réserve le droit de suspendre ou modifier le service à tout moment." },
  { title: "4. Responsabilité", content: "Les prix affichés sur Mobio sont des estimations basées sur les grilles tarifaires publiques des plateformes. Mobio ne garantit pas l'exactitude des prix en temps réel, qui peuvent varier selon les conditions de trafic, la demande et les politiques tarifaires des plateformes. L'éditeur ne saurait être tenu responsable des écarts entre les prix affichés et les prix effectivement facturés par les plateformes." },
  { title: "5. Propriété intellectuelle", content: "L'application Mobio, son design, son code source et ses contenus sont la propriété exclusive de l'éditeur. Toute reproduction, modification ou distribution sans autorisation écrite préalable est interdite." },
  { title: "6. Droit applicable", content: "Les présentes CGU sont soumises au droit français. En cas de litige, les tribunaux français seront seuls compétents. Tout différend sera soumis à une tentative de médiation préalable." },
  { title: "7. Modification des CGU", content: "L'éditeur se réserve le droit de modifier les présentes CGU à tout moment. Les utilisateurs seront informés de toute modification significative par notification dans l'application. La date de dernière mise à jour est indiquée en bas de ce document." },
  { title: "Dernière mise à jour", content: "Juin 2026" },
];

var PRIVACY_TEXT = [
  { title: "1. Responsable du traitement", content: "Le responsable du traitement des données est Ugo Azoulay, auto-entrepreneur, domicilié à 207 rue du Rouet, 13008 Marseille, France. Contact DPO : ugo.azoulay@gmail.com" },
  { title: "2. Données collectées", content: "Mobio collecte les données suivantes : données de localisation (avec votre consentement), adresses de départ et d'arrivée saisies, adresses favorites synchronisées avec votre compte, historique des trajets (stocké localement sur votre appareil), préférences de l'application. Si vous créez un compte : adresse email, mot de passe (chiffré), prénom, nom, date de naissance, et optionnellement une photo de profil. Aucune donnée bancaire n'est collectée directement par Mobio." },
  { title: "3. Finalités du traitement", content: "Vos données sont utilisées pour : fournir le service de comparaison de prix, gérer votre compte utilisateur (authentification sécurisée), stocker votre photo de profil, améliorer les recommandations et l'expérience utilisateur, établir des statistiques d'usage anonymisées." },
  { title: "4. Base légale", content: "Le traitement de vos données est fondé sur : votre consentement (localisation, création de compte, photo de profil), l'exécution du contrat (fourniture du service), l'intérêt légitime (amélioration du service, sécurité)." },
  { title: "5. Sous-traitants et hébergement", content: "Mobio fait appel aux sous-traitants suivants : Supabase Inc. (authentification et stockage sécurisé des comptes utilisateurs, hébergé en Europe — voir supabase.com/privacy), Mapbox Inc. (cartographie — voir mapbox.com/legal/privacy), Vercel Inc. (infrastructure technique). Ces sous-traitants sont soumis à des obligations contractuelles conformes au RGPD." },
  { title: "6. Durée de conservation", content: "Vos données de compte sont conservées tant que votre compte est actif. L'historique des trajets est conservé localement sur votre appareil et effacé à la désinstallation. En cas de suppression du compte, vos données (compte, photo de profil) sont effacées de nos serveurs sous 30 jours." },
  { title: "7. Vos droits (RGPD)", content: "Conformément au RGPD, vous disposez des droits suivants : droit d'accès à vos données, droit de rectification, droit à l'effacement (droit à l'oubli), droit à la portabilité, droit d'opposition au traitement. Pour exercer ces droits, contactez : ugo.azoulay@gmail.com. Vous pouvez également adresser une réclamation à la CNIL (www.cnil.fr)." },
  { title: "8. Partage des données", content: "Mobio ne vend jamais vos données personnelles à des tiers. Aucune donnée n'est transmise aux plateformes VTC/mobilité sans action explicite de votre part (clic de redirection)." },
  { title: "9. Cookies", content: "Mobio utilise uniquement des cookies techniques nécessaires au fonctionnement de l'application (session, préférences). Aucun cookie publicitaire ou de tracking tiers n'est utilisé." },
  { title: "Dernière mise à jour", content: "Juillet 2026" },
];

// ── Utilitaires ────────────────────────────────────────────────────────────
// Formate une durée en minutes vers "Xh Ymin" si >= 60min
function formatDuration(mins) {
  if (mins < 60) return mins + " min";
  var h = Math.floor(mins / 60);
  var m = mins % 60;
  return m === 0 ? h + "h" : h + "h" + (m < 10 ? "0" : "") + m;
}

function haversine(la1, ln1, la2, ln2) {
  var R = 6371;
  var dLat = (la2 - la1) * Math.PI / 180;
  var dLng = (ln2 - ln1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
        + Math.cos(la1 * Math.PI / 180) * Math.cos(la2 * Math.PI / 180)
        * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

// Distance précise en mètres (sans arrondi intermédiaire au 0,1km) — pour les distances courtes
// à pied vers une trottinette/vélo/station, où haversine() perdrait toute précision sous 100m.
function distMeters(la1, ln1, la2, ln2) {
  var R = 6371000;
  var dLat = (la2 - la1) * Math.PI / 180;
  var dLng = (ln2 - ln1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
        + Math.cos(la1 * Math.PI / 180) * Math.cos(la2 * Math.PI / 180)
        * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function calcVtcPrice(plId, km, mins) {
  var p = PLATFORMS[plId];
  return Math.round((p.base + km * p.pKm + mins * p.pMin) * 100) / 100;
}

function calcMopedPrice(mopedId, km, mins) {
  var m = MOPEDS[mopedId];
  return Math.round(m.pMin * mins * 100) / 100;
}

function calcScPrice(scId, mins) {
  var s = SCOOTERS[scId];
  return Math.round((s.unlock + mins * s.pMin) * 100) / 100;
}

// Génère un identifiant de session pour la Search Box API (regroupe suggest+retrieve pour la facturation)
function uuidv4() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0;
    var v = c === "x" ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// ── Suivi réel des trajets (stocké localement, pour calculer économies et CO2) ─
// Référence : une voiture thermique moyenne émet ~218g de CO2/km (Base Empreinte ADEME)
var CO2_PAR_KM_VOITURE = 218; // grammes
var TRIPS_STORAGE_KEY = "mobio_trips_v1";

function loadTrips() {
  try {
    var raw = localStorage.getItem(TRIPS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
}

function logTrip(trip) {
  try {
    var trips = loadTrips();
    trips.push(Object.assign({ date: Date.now() }, trip));
    localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
  } catch (e) {}
}

// Calcule les vraies stats à partir de l'historique réel des trajets réservés
function getTripStats() {
  var trips = loadTrips();
  var count = trips.length;
  var totalSaved = trips.reduce(function(sum, t) { return sum + (t.saved || 0); }, 0);
  var totalSpent = trips.reduce(function(sum, t) { return sum + (t.price || 0); }, 0);
  // Le CO2 évité ne s'applique qu'aux trajets en micro-mobilité/scooter (substituts réels à une voiture) — pas aux VTC, qui restent une voiture
  var totalCo2g = trips.reduce(function(sum, t) { return sum + (t.co2 || 0); }, 0);
  return { count: count, totalSaved: totalSaved, totalSpent: totalSpent, totalCo2Kg: totalCo2g / 1000 };
}

function filterPlaces(query) {
  if (!query || query.length < 1) return [];
  var q = query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return PLACES.filter(function(p) {
    return p.label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").indexOf(q) >= 0;
  }).slice(0, 6);
}

function getSurge() {
  var now = new Date();
  var h = now.getHours();
  var d = now.getDay();
  var morningRush  = d >= 1 && d <= 5 && h >= 7  && h < 10;
  var eveningRush  = d >= 1 && d <= 5 && h >= 17 && h < 20;
  var weekendNight = (d === 5 || d === 6) && (h >= 23 || h < 3);
  var evening      = h >= 20 && h < 23;

  var reasons = [];
  if (morningRush || eveningRush) reasons.push(t("surge_sub"));
  if (weekendNight) reasons.push("Forte demande nocturne");
  if (evening) reasons.push("Demande élevée");

  var hasSurge = morningRush || eveningRush || weekendNight || evening;

  var multipliers = {
    uber:   morningRush || eveningRush ? 1.8 : weekendNight ? 2.1 : evening ? 1.4 : 1.0,
    bolt:   morningRush || eveningRush ? 1.3 : weekendNight ? 1.5 : evening ? 1.2 : 1.0,
    heetch: morningRush || eveningRush ? 1.5 : weekendNight ? 1.7 : evening ? 1.3 : 1.0,
    marcel: 1.0,
  };

  return { hasSurge: hasSurge, reasons: reasons, multipliers: multipliers };
}

// ── Composants partagés ────────────────────────────────────────────────────
function Logo(props) {
  var sz = props.size || 38;
  return (
    <div style={{
      width: sz, height: sz, borderRadius: sz * 0.26,
      background: props.color, color: props.tc,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: sz * 0.28, fontWeight: 700, flexShrink: 0,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {props.short}
    </div>
  );
}

function Toggle(props) {
  return (
    <div
      onClick={props.toggle}
      style={{
        width: 36, height: 20, borderRadius: 10,
        background: props.on ? "#34d186" : "#ccc",
        position: "relative", cursor: "pointer",
        transition: "background .2s", flexShrink: 0,
      }}
    >
      <div style={{
        position: "absolute", top: 2,
        left: props.on ? 18 : 2,
        width: 16, height: 16, borderRadius: "50%",
        background: "#fff", transition: "left .2s",
      }} />
    </div>
  );
}

function BottomNav(props) {
  var T = props.T;
  var t = getT(props.lang);
  var tabs = [
    ["compare", "⊞", t("nav_compare")],
    ["map",     "◎", t("nav_map")],
    ["history", "↺", t("nav_history")],
    ["profile", "◉", t("nav_profile")],
  ];
  return (
    <div style={{
      display: "flex", borderTop: "1px solid " + T.nborder,
      background: T.nav, paddingBottom: 16, paddingTop: 10, flexShrink: 0,
    }}>
      {tabs.map(function(t) {
        var id = t[0], ic = t[1], lb = t[2];
        var active = props.tab === id;
        return (
          <button
            key={id}
            onClick={function() { props.setTab(id); }}
            style={{
              flex: 1, display: "flex", flexDirection: "column",
              alignItems: "center", gap: 3,
              border: "none", background: "none", cursor: "pointer",
              color: active ? T.text : T.muted,
            }}
          >
            <span style={{ fontSize: 20 }}>{ic}</span>
            <span style={{ fontSize: 9, fontFamily: "'DM Sans',sans-serif", fontWeight: active ? 700 : 400 }}>{lb}</span>
          </button>
        );
      })}
    </div>
  );
}

function AddrInput(props) {
  var T = props.T;
  // "Position non disponible…" est un label interne — on ne le montre pas dans le champ de saisie
  function cleanValue(v) { return (v && v.startsWith("Position non disponible")) ? "" : (v || ""); }
  var [query, setQuery] = useState(cleanValue(props.value));
  var [suggestions, setSuggestions] = useState([]);
  var [open, setOpen] = useState(false);
  var [loading, setLoading] = useState(false);
  var wrapRef   = useRef(null);
  var timerRef  = useRef(null);
  var sessionTokenRef = useRef(uuidv4());

  // Mettre à jour le champ quand la position GPS change automatiquement
  // (ex: géolocalisation initiale, déplacement détecté)
  useEffect(function() {
    if (!open) setQuery(cleanValue(props.value));
  }, [props.value]);

  useEffect(function() {
    function handleClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return function() { document.removeEventListener("mousedown", handleClick); };
  }, []);

  function searchMapbox(val) {
    if (!val || val.length < 2) { setSuggestions([]); return; }

    // Fallback local si pas de token
    if (!MAPBOX_TOKEN || MAPBOX_TOKEN === "COLLE_TON_TOKEN_ICI") {
      setSuggestions(filterPlaces(val));
      return;
    }

    clearTimeout(timerRef.current);
    setLoading(true);
    timerRef.current = setTimeout(function() {
      // Search Box API — gère à la fois les adresses ET les lieux/enseignes (IKEA, McDonald's...),
      // contrairement à l'ancienne Geocoding v5 qui n'a plus du tout de données POI.
      var proximityParam = (props.userLat != null && props.userLng != null)
        ? "&proximity=" + props.userLng + "," + props.userLat + "&origin=" + props.userLng + "," + props.userLat
        : "&proximity=ip";
      // Détecter si la requête est une catégorie POI pour forcer le filtre local
      var poiCategories = {
        "cinéma": "cinema", "cinema": "cinema",
        "restaurant": "restaurant", "restaurants": "restaurant",
        "pharmacie": "pharmacy", "pharmacies": "pharmacy",
        "supermarché": "supermarket", "supermarche": "supermarket",
        "hôpital": "hospital", "hopital": "hospital",
        "café": "cafe", "cafe": "cafe",
        "parc": "park", "parcs": "park",
      };
      var normalizedVal = val.toLowerCase().trim();
      var poiCategory = poiCategories[normalizedVal];
      var categoryParam = poiCategory ? "&poi_category=" + poiCategory + "&types=poi" : "";

      fetch(
        "https://api.mapbox.com/search/searchbox/v1/suggest?q=" +
        encodeURIComponent(val) +
        "&access_token=" + MAPBOX_TOKEN +
        "&session_token=" + sessionTokenRef.current +
        "&language=" + (localStorage.getItem("mobio_lang") || "fr") + "&limit=10&types=address,place,poi" + proximityParam + categoryParam
      )
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (!data.suggestions) { setSuggestions([]); setLoading(false); return; }
        var RENTAL_KEYWORDS = ["t2","t3","t4","t5","f2","f3","f4","f5","appartement","studio","location ","vente ","duplex","entire place","quiet","cosy","luxury","3bd","2bd","chambre","location saisonnière","apartment","airbnb","booking"];
        var results = data.suggestions.filter(function(s) {
          // Exclure les annonces immobilières et types non pertinents
          var name = (s.name || "").toLowerCase();
          var isRental = RENTAL_KEYWORDS.some(function(kw) {
            return kw.endsWith(" ") ? name.indexOf(kw) === 0 : name.indexOf(kw) >= 0;
          });
          if (isRental) return false;
          // Exclure les POI sans catégorie ni code postal — typiquement des annonces de location
          if (s.feature_type === "poi" && !(s.poi_category && s.poi_category.length) && !/\d/.test(s.place_formatted || "")) return false;
          return true;
        }).map(function(s) {
          var cat = s.poi_category && s.poi_category.length > 0 ? s.poi_category[0] : "";
          return {
            label: s.name + (s.place_formatted ? ", " + s.place_formatted : ""),
            category: cat,
            mapboxId: s.mapbox_id,
            context: s.place_formatted || "",
          };
        });
        // Trier côté client : les résultats proches (détectés via la ville GPS) en premier
        if (props.userLat != null && props.userLng != null) {
          var cityName = detectCityName(props.userLat, props.userLng);
          if (cityName) {
            results.sort(function(a, b) {
              var aLocal = a.context.toLowerCase().indexOf(cityName.toLowerCase()) >= 0 ? 0 : 1;
              var bLocal = b.context.toLowerCase().indexOf(cityName.toLowerCase()) >= 0 ? 0 : 1;
              return aLocal - bLocal;
            });
          }
        }
        setSuggestions(results);
        setLoading(false);
      })
      .catch(function() {
        setSuggestions(filterPlaces(val));
        setLoading(false);
      });
    }, 350);
  }

  function handleChange(e) {
    var val = e.target.value;
    setQuery(val);
    setOpen(true);
    searchMapbox(val);
  }

  function handleFocus() {
    setOpen(true);
    if (query.length >= 2) searchMapbox(query);
    else setSuggestions(filterPlaces(query));
  }

  function handleSelect(place) {
    setQuery(place.label);
    setOpen(false);
    setSuggestions([]);
    // Fermer le clavier
    if (document.activeElement) document.activeElement.blur();

    // Les suggestions de la Search Box API n'ont pas directement lat/lng —
    // il faut un appel /retrieve séparé pour récupérer les coordonnées exactes.
    if (place.mapboxId) {
      fetch(
        "https://api.mapbox.com/search/searchbox/v1/retrieve/" + place.mapboxId +
        "?access_token=" + MAPBOX_TOKEN + "&session_token=" + sessionTokenRef.current
      )
      .then(function(r) { return r.json(); })
      .then(function(data) {
        var f = data.features && data.features[0];
        if (!f) return;
        props.onSelect({ label: place.label, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] });
        sessionTokenRef.current = uuidv4(); // nouvelle session pour la prochaine recherche
      })
      .catch(function() {});
    } else {
      // Lieu du fallback local (déjà avec lat/lng directement)
      props.onSelect(place);
    }
  }

  function handleClear() {
    setQuery("");
    setSuggestions([]);
  }

  return (
    <div ref={wrapRef} style={{ position: "relative", flex: 1 }}>
      <div style={{
        background: T.input, borderRadius: 10, padding: "9px 12px",
        display: "flex", alignItems: "center", gap: 7,
        border: open ? "1.5px solid " + T.accent : "1.5px solid transparent",
      }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: props.dot, flexShrink: 0, display: "inline-block" }} />
        <input
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          placeholder={props.ph}
          style={{
            border: "none", background: "none", fontSize: 12,
            color: T.text, fontFamily: "'DM Sans',sans-serif",
            width: "100%", outline: "none",
          }}
        />
        {query.length > 0 && (
          <span
            onMouseDown={handleClear}
            style={{ fontSize: 14, color: T.muted, cursor: "pointer", flexShrink: 0 }}
          >×</span>
        )}
      </div>
      {open && loading && (
        <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 200, background: T.card, borderRadius: 12, border: "1px solid " + T.border, padding: "12px 14px", fontSize: 12, color: T.muted, fontFamily: "'DM Sans',sans-serif", textAlign: "center" }}>
          Recherche en cours…
        </div>
      )}
      {open && !loading && (!MAPBOX_TOKEN || MAPBOX_TOKEN === "COLLE_TON_TOKEN_ICI") && query.length >= 2 && (
        <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 200, background: "#fff3cd", borderRadius: 12, border: "1px solid #ffc107", padding: "10px 14px", fontSize: 11, color: "#854f0b", fontFamily: "'DM Sans',sans-serif" }}>
          ⚠️ Token Mapbox manquant — seuls quelques monuments parisiens sont proposés. Vérifie que <code>MAPBOX_TOKEN</code> est bien rempli en haut du fichier.
        </div>
      )}
      {open && !loading && suggestions.length === 0 && query.length >= 2 && MAPBOX_TOKEN && MAPBOX_TOKEN !== "COLLE_TON_TOKEN_ICI" && (
        <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 200, background: T.card, borderRadius: 12, border: "1px solid " + T.border, padding: "12px 14px", fontSize: 12, color: T.muted, fontFamily: "'DM Sans',sans-serif", textAlign: "center" }}>
          Aucun résultat pour "{query}"
        </div>
      )}
      {open && !loading && suggestions.length > 0 && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
          zIndex: 200, background: T.card, borderRadius: 12,
          boxShadow: "0 8px 24px rgba(0,0,0,.18)",
          border: "1px solid " + T.border, overflow: "hidden",
        }}>
          {suggestions.map(function(s, i) {
            return (
              <div
                key={i}
                onMouseDown={function() { handleSelect(s); }}
                style={{
                  padding: "10px 14px", fontSize: 12, color: T.text,
                  fontFamily: "'DM Sans',sans-serif", cursor: "pointer",
                  borderBottom: i < suggestions.length - 1 ? "1px solid " + T.bsub : "none",
                  display: "flex", alignItems: "center", gap: 8,
                }}
                onMouseEnter={function(e) { e.currentTarget.style.background = T.input; }}
                onMouseLeave={function(e) { e.currentTarget.style.background = T.card; }}
              >
                <span>📍</span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.label}{s.category ? " · " + s.category : ""}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Onboarding ─────────────────────────────────────────────────────────────
function Onboarding(props) {
  var [step, setStep] = useState(0);

  var steps = [
    { emoji: "🚗", title: "Tous tes transports,\nun seul endroit",   sub: "Uber, Bolt, Heetch, Lime, Tier…\nCompare tout en quelques secondes.", dark: true  },
    { emoji: "💰", title: "Le bon prix,\nau bon moment",              sub: "Certaines plateformes augmentent leurs prix aux heures de pointe. On te montre qui reste normal.", dark: false },
    { emoji: "⚡", title: "Prix dynamiques ?\nOn te prévient.",         sub: "Certaines plateformes augmentent leurs prix selon la demande. On t'indique qui reste au prix standard.", dark: false },
    { emoji: "📍", title: "Prêt à démarrer",                         sub: "Autorise la localisation pour voir les véhicules autour de toi.", dark: false },
  ];

  var s = steps[step];
  var isLast = step === steps.length - 1;
  var isDark = s.dark;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 500,
      background: isDark ? "#1a1a2e" : "#fff",
      display: "flex", flexDirection: "column",
      fontFamily: "'DM Sans', sans-serif",
      transition: "background .35s",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "36px 24px 0" }}>
      <img src={ENHAX_LOGO} alt="Enhax" style={{ height: 20, opacity: 0.45 }} />
        {!isLast && (
          <button
            onClick={props.onDone}
            style={{ background: "none", border: "none", fontSize: 13, color: isDark ? "rgba(255,255,255,.4)" : "#ccc", cursor: "pointer", fontWeight: 600 }}
          >Passer →</button>
        )}
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 32px", textAlign: "center" }}>
        <div style={{ width: 80, height: 80, borderRadius: 24, background: isDark ? "rgba(255,255,255,.08)" : "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, marginBottom: 16 }}>
          {s.emoji}
        </div>

        {step === 0 && (
          <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            {[["Ub", "#000"], ["Bt", "#34d186"], ["He", "#ff1c5b"], ["Lm", "#00c853"], ["Tr", "#1B5EF7"]].map(function(item) {
              return (
                <div key={item[0]} style={{ width: 34, height: 34, borderRadius: 9, background: item[1], color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700 }}>
                  {item[0]}
                </div>
              );
            })}
          </div>
        )}

        {step === 1 && (
          <div style={{ marginTop: 8, marginBottom: 0, width: "100%", maxWidth: 260 }}>
            {[["Bolt", "8,20 €", "#34d186", true], ["Heetch", "9,50 €", "#ff1c5b", false], ["Uber", "11,40 €", "#000", false]].map(function(item) {
              return (
                <div key={item[0]} style={{ display: "flex", alignItems: "center", gap: 8, background: "#f8f8f8", borderRadius: 10, padding: "6px 10px", marginBottom: 4, border: item[3] ? "1.5px solid #1a1a2e" : "1px solid #eee" }}>
                  <div style={{ width: 26, height: 26, borderRadius: 7, background: item[2], color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700 }}>{item[0].slice(0, 2)}</div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#1a1a2e", flex: 1 }}>{item[0]}</span>
                  {item[3] && <span style={{ fontSize: 9, fontWeight: 700, background: "#1a1a2e", color: "#fff", padding: "2px 6px", borderRadius: 4 }}>Meilleur prix</span>}
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{item[1]}</span>
                </div>
              );
            })}
          </div>
        )}

        {step === 2 && (
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            <div style={{ background: "#fff3cd", border: "1px solid #ffc107", borderRadius: 12, padding: "8px 14px", fontSize: 12, fontWeight: 700, color: "#854f0b" }}>Hausse +80%</div>
            <div style={{ background: "#e1f5ee", border: "1px solid #34d186", borderRadius: 12, padding: "8px 14px", fontSize: 12, fontWeight: 700, color: "#085041" }}>Prix standard</div>
          </div>
        )}

        <div style={{ fontSize: 22, fontWeight: 700, color: isDark ? "#fff" : "#1a1a2e", lineHeight: 1.25, marginBottom: 10, whiteSpace: "pre-line", letterSpacing: -0.5 }}>
          {s.title}
        </div>
        <div style={{ fontSize: 13, color: isDark ? "rgba(255,255,255,.55)" : "#888", lineHeight: 1.5, maxWidth: 280, whiteSpace: "pre-line" }}>
          {s.sub}
        </div>
      </div>

      <div style={{ padding: "0 24px 28px" }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 7, marginBottom: 24 }}>
          {steps.map(function(_, j) {
            return (
              <div
                key={j}
                onClick={function() { setStep(j); }}
                style={{
                  height: 6, width: j === step ? 22 : 6, borderRadius: 3,
                  background: j === step ? (isDark ? "#fff" : "#1a1a2e") : (isDark ? "rgba(255,255,255,.2)" : "#e0e0e0"),
                  transition: "all .3s", cursor: "pointer",
                }}
              />
            );
          })}
        </div>

        <button
          onClick={function() { isLast ? props.onDone() : setStep(function(x) { return x + 1; }); }}
          style={{
            width: "100%", padding: 16, borderRadius: 16, border: "none",
            background: isDark ? "#fff" : "#1a1a2e",
            color: isDark ? "#1a1a2e" : "#fff",
            fontSize: 15, fontWeight: 700, cursor: "pointer",
            fontFamily: "'DM Sans',sans-serif", marginBottom: 10,
          }}
        >
          {isLast ? "Autoriser la localisation" : "Continuer"}
        </button>

        {step > 0 && (
          <button
            onClick={function() { setStep(function(x) { return x - 1; }); }}
            style={{ width: "100%", padding: 10, borderRadius: 16, border: "none", background: "transparent", color: isDark ? "rgba(255,255,255,.35)" : "#ccc", fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", marginBottom: 6 }}
          >← Retour</button>
        )}

        {isLast && (
          <button
            onClick={props.onDone}
            style={{ width: "100%", padding: 10, borderRadius: 16, border: "none", background: "transparent", color: "#bbb", fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
          >Pas maintenant</button>
        )}
      </div>
    </div>
  );
}


function AuthGate(props) {
  var T = props.T;
  var supabase = props.supabase;
  var t = getT(props.lang);
  var [mode, setMode] = useState("choice"); // "choice" | "login" | "signup"
  var [email, setEmail] = useState("");
  var [password, setPassword] = useState("");
  var [confirmPassword, setConfirmPassword] = useState("");
  var [firstName, setFirstName] = useState("");
  var [city, setCity] = useState("");
  var [birthdate, setBirthdate] = useState("");
  var [loading, setLoading] = useState(false);
  var [error, setError] = useState(null);
  var [success, setSuccess] = useState(null);

  function handleGoogle() {
    supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
  }

  function handleSubmit() {
    setError(null);
    if (mode === "signup") {
      if (!firstName.trim()) { setError("Entre ton prénom"); return; }
      if (!city.trim()) { setError("Entre ta ville principale"); return; }
      if (!birthdate) { setError("Entre ta date de naissance"); return; }
      if (password !== confirmPassword) { setError("Les mots de passe ne correspondent pas"); return; }
    }
    setLoading(true);
    var fn = mode === "login"
      ? supabase.auth.signInWithPassword({ email: email, password: password })
      : supabase.auth.signUp({ email: email, password: password, options: { data: { first_name: firstName, city: city, birthdate: birthdate } } });
    fn.then(function(r) {
      setLoading(false);
      if (r.error) { setError(r.error.message); return; }
      if (mode === "signup") setSuccess(t("auth_confirm"));
    });
  }

  function handleForgotPassword() {
    if (!email) { setError("Entre ton email d'abord"); return; }
    setLoading(true);
    setError(null);
    supabase.auth.resetPasswordForEmail(email)
      .then(function(r) {
        setLoading(false);
        if (r.error) { setError(r.error.message); return; }
        setSuccess("Email de réinitialisation envoyé ! Vérifie ta boîte mail.");
      }).catch(function(e) {
        setLoading(false);
        setError(e.message || "Erreur inconnue");
      });
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "#1a1a2e", display: "flex", flexDirection: "column", fontFamily: "'DM Sans',sans-serif" }}>

      {/* Header */}
      <div style={{ padding: "60px 28px 0", textAlign: "center" }}>
        <div style={{ fontSize: 42, fontWeight: 900, color: "#fff", letterSpacing: -1, marginBottom: 6 }}>Mobio</div>
        <div style={{ fontSize: 14, color: "rgba(255,255,255,.5)", lineHeight: 1.5 }}>
          {mode === "choice" ? t("auth_subtitle") : mode === "login" ? t("auth_signin") : t("auth_signup")}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px" }}>

        {mode === "choice" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Features recap */}
            {[
              ["🗺️", t("auth_feat1")],
              ["💰", t("auth_feat2")],
              ["🏙️", t("auth_feat3")],
            ].map(function(f) {
              return (
                <div key={f[0]} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "rgba(255,255,255,.06)", borderRadius: 14 }}>
                  <span style={{ fontSize: 20 }}>{f[0]}</span>
                  <span style={{ fontSize: 13, color: "rgba(255,255,255,.8)", fontWeight: 500 }}>{f[1]}</span>
                </div>
              );
            })}

            <div style={{ height: 16 }} />

            <button onClick={function() { supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + window.location.pathname } }); }}
              style={{ width: "100%", padding: "15px 0", borderRadius: 14, border: "none", background: "#fff", color: "#1a1a2e", fontSize: 15, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
              <span style={{ fontSize: 18, fontWeight: 900 }}>G</span> {t("continue_google")}
            </button>

            <button onClick={function() { setMode("signup"); }}
              style={{ width: "100%", padding: "15px 0", borderRadius: 14, border: "none", background: "#0072b9", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
              {t("auth_signup")}
            </button>

            <button onClick={function() { setMode("login"); }}
              style={{ width: "100%", padding: "15px 0", borderRadius: 14, border: "1px solid rgba(255,255,255,.2)", background: "none", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
              {t("auth_signin")}
            </button>
          </div>
        )}

        {(mode === "login" || mode === "signup") && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {success ? (
              <div style={{ background: "rgba(52,209,134,.15)", border: "1px solid #34d186", borderRadius: 12, padding: "16px", textAlign: "center", color: "#34d186", fontSize: 14 }}>{success}</div>
            ) : (
              <>
                <input value={email} onChange={function(e) { setEmail(e.target.value); }} placeholder={t("auth_email")}
                  style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.15)", background: "rgba(255,255,255,.08)", color: "#fff", fontSize: 15, fontFamily: "'DM Sans',sans-serif", outline: "none" }} />
                <input value={password} onChange={function(e) { setPassword(e.target.value); }} placeholder={t("auth_password")} type="password"
                  style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.15)", background: "rgba(255,255,255,.08)", color: "#fff", fontSize: 15, fontFamily: "'DM Sans',sans-serif", outline: "none" }} />

                {mode === "signup" && (
                  <>
                    <input value={confirmPassword} onChange={function(e) { setConfirmPassword(e.target.value); }} placeholder={t("auth_confirm_pwd") || "Confirme ton mot de passe"} type="password"
                      style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.15)", background: "rgba(255,255,255,.08)", color: "#fff", fontSize: 15, fontFamily: "'DM Sans',sans-serif", outline: "none" }} />
                    <input value={firstName} onChange={function(e) { setFirstName(e.target.value); }} placeholder={t("auth_firstname") || "Prénom"}
                      style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.15)", background: "rgba(255,255,255,.08)", color: "#fff", fontSize: 15, fontFamily: "'DM Sans',sans-serif", outline: "none" }} />
                    <select value={city} onChange={function(e) { setCity(e.target.value); }}
                      style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.15)", background: "rgba(30,30,50,.95)", color: city ? "#fff" : "rgba(255,255,255,.4)", fontSize: 15, fontFamily: "'DM Sans',sans-serif", outline: "none" }}>
                      <option value="" disabled>{t("auth_city") || "Ta ville principale"}</option>
                      {["Paris","Lyon","Marseille","Bordeaux","Toulouse","Nice","Grenoble","Strasbourg","Nantes","Montpellier","Lille","Rennes","Nancy","Clermont-Ferrand","Autre"].map(function(c) {
                        return <option key={c} value={c}>{c}</option>;
                      })}
                    </select>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={{ fontSize: 11, color: "rgba(255,255,255,.4)", fontFamily: "'DM Sans',sans-serif", paddingLeft: 4 }}>{t("auth_birthdate") || "Date de naissance"}</label>
                      <input value={birthdate} onChange={function(e) { setBirthdate(e.target.value); }} type="date"
                        style={{ padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.15)", background: "rgba(255,255,255,.08)", color: "#fff", fontSize: 15, fontFamily: "'DM Sans',sans-serif", outline: "none" }} />
                    </div>
                  </>
                )}

                {error && <div style={{ color: "#ff6b6b", fontSize: 13, textAlign: "center" }}>{error}</div>}
                <button onClick={handleSubmit} disabled={loading}
                  style={{ padding: "15px 0", borderRadius: 14, border: "none", background: "#0072b9", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", opacity: loading ? 0.7 : 1 }}>
                  {loading ? "..." : mode === "login" ? t("auth_login_btn") : t("auth_signup_btn")}
                </button>

                {mode === "login" && (
                  <button onClick={handleForgotPassword}
                    style={{ background: "none", border: "none", color: "rgba(255,255,255,.5)", fontSize: 13, cursor: "pointer", textAlign: "center", marginTop: 4, textDecoration: "underline" }}>
                    Mot de passe oublié ?
                  </button>
                )}

              </>
            )}
            <button onClick={function() { setMode("choice"); setError(null); setSuccess(null); }}
              style={{ background: "none", border: "none", color: "rgba(255,255,255,.4)", fontSize: 13, cursor: "pointer", textAlign: "center", marginTop: 4 }}>
              ← Retour
            </button>
          </div>
        )}
      </div>

      <div style={{ padding: "0 28px 40px", textAlign: "center" }}>
        {/* Sélecteur de langue */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 12 }}>
          {[["fr","🇫🇷"],["en","🇬🇧"]].map(function(l) {
            var active = (props.lang || "fr") === l[0];
            return (
              <button key={l[0]} onClick={function() { props.setLang && props.setLang(l[0]); }}
                style={{ padding: "4px 12px", borderRadius: 20, border: "1px solid rgba(255,255,255,.2)",
                  background: active ? "rgba(255,255,255,.15)" : "none", color: active ? "#fff" : "rgba(255,255,255,.4)",
                  fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
                {l[1]}
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,.25)", lineHeight: 1.6 }}>
          {t("auth_legal")}
        </div>
      </div>
    </div>
  );
}

// ── Vélib' temps réel (OpenData Paris) ────────────────────────────────────
function useVelib(lat, lng) {
  var [stations, setStations] = useState([]);
  var [loading,  setLoading]  = useState(false);
  var [error,    setError]    = useState(null);

  useEffect(function() {
    if (!lat || !lng) { setStations([]); return; }
    setLoading(true);

    // API OpenData Paris - données temps réel Vélib'
    var url = "https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/velib-disponibilite-en-temps-reel/records" +
      "?limit=5" +
      "&where=distance(coordonnees_geo%2C%20geom%27POINT(" + lng + "%20" + lat + ")%27%2C%20800m)" +
      "&order_by=distance(coordonnees_geo%2C%20geom%27POINT(" + lng + "%20" + lat + ")%27)";
    fetch(url)
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (!data.results) { setLoading(false); return; }
        var formatted = data.results.map(function(s) {
          var coords = s.coordonnees_geo;
          var sLat = coords ? coords.lat : lat;
          var sLng = coords ? coords.lon : lng;
          var dist = distMeters(lat, lng, sLat, sLng);
          return {
            id:        s.stationcode,
            name:      s.name,
            dist:      dist,
            lat:       sLat,
            lng:       sLng,
            mechaDispo: s.numbikesavailable - (s.ebike || 0),
            elecDispo:  s.ebike || 0,
            totalDispo: s.numbikesavailable || 0,
            docks:      s.numdocksavailable || 0,
            isOpen:     s.is_installed === "OUI" && s.is_renting === "OUI",
          };
        }).filter(function(s) { return s.isOpen && s.totalDispo > 0; });
        setStations(formatted);
        setLoading(false);
      })
      .catch(function(e) {
        setError("Impossible de charger les données Vélib'");
        setLoading(false);
      });
  }, [lat, lng]);

  return { stations: stations, loading: loading, error: error };
}


// ── GBFS Micro-mobilité temps réel (Lime, Dott, Bird, Voi) ─────────────────
// Passe par le proxy Mobio (Vercel) pour contourner le blocage CORS.
// Politique "zéro simulation" : si aucune donnée réelle n'est trouvée, l'opérateur n'apparaît simplement pas.
var GBFS_PROXY = "https://mobio-proxy.vercel.app/api/gbfs?url=";

// Opérateurs avec un schéma d'URL prévisible par ville (vérifié via le catalogue officiel MobilityData systems.csv)
// Le champ "cities" limite les appels aux villes où l'opérateur est connu — évite des 404 inutiles
var GBFS_OPERATORS_TEMPLATED = [
  { id: "lime", urlTpl: "https://data.lime.bike/api/partners/v2/gbfs/{city}/gbfs.json",
    cities: ["paris","bordeaux","marseille","montpellier","toulouse","nantes","strasbourg","rennes","grenoble","nice","lille"] },
  { id: "dott", urlTpl: "https://gbfs.api.ridedott.com/public/v2/{city}/gbfs.json",
    cities: ["paris","lyon","bordeaux","marseille","nantes","strasbourg","rennes","grenoble","lille","montpellier"] },
  { id: "bird", urlTpl: "https://mds.bird.co/gbfs/v2/public/{city}/gbfs.json",
    cities: [] }, // Bird a quitté la France — URL 404 confirmée
];

// Voi utilise un identifiant unique par déploiement (pas de schéma par ville) — on doit le confirmer ville par ville
var GBFS_VOI_URLS = {
  marseille: "https://api.voiapp.io/gbfs/fr/6bb6b5dc-1cda-4da7-9216-d3023a0bc54a/v2/66/gbfs.json",
  grenoble:  "https://api.voiapp.io/gbfs/fr/6bb6b5dc-1cda-4da7-9216-d3023a0bc54a/v2/358/gbfs.json",
  nantes:    "https://api.voiapp.io/gbfs/fr/6bb6b5dc-1cda-4da7-9216-d3023a0bc54a/v2/421/gbfs.json",
};

// Dott utilise parfois des URLs spécifiques par ville (via portails métro locaux)
var GBFS_DOTT_OVERRIDE_URLS = {
  grenoble: "https://data.mobilites-m.fr/api/gbfs/dott_grenoble/gbfs",
};

// Pony aussi a une URL unique par ville — confirmé officiellement à Bordeaux (contrat métropole nov. 2025-2029)
var GBFS_PONY_URLS = {
  marseille:"https://proxy.transport.data.gouv.fr/resource/pony-marseille-gbfs/gbfs.json",
  bordeaux: "https://proxy.transport.data.gouv.fr/resource/pony-bordeaux-gbfs/gbfs.json",
  nice:     "https://proxy.transport.data.gouv.fr/resource/pony-nice-gbfs/gbfs.json",
  grenoble: "https://proxy.transport.data.gouv.fr/resource/grenoble-velos-a-assistance-electrique-en-libre-service/gbfs.json",
};

// Yego (scooters électriques) — URL officielle par ville, confirmée sur transport.data.gouv.fr
var GBFS_YEGO_URLS = {
  bordeaux: "https://services.rideyego.com/gbfs/2-2/bordeaux/fr/gbfs",
  toulouse: "https://services.rideyego.com/gbfs/2-2/toulouse/fr/gbfs",
  nice:     "https://services.rideyego.com/gbfs/2-2/nice/fr/gbfs",
};

// Récupère la correspondance vehicle_type_id → form_factor ("bicycle" ou "scooter")
// depuis vehicle_types.json — c'est le SEUL moyen fiable de savoir si un véhicule
// GBFS est un vélo ou une trottinette (le champ n'est jamais directement sur le véhicule).
function fetchVehicleTypes(vehicleTypesUrl) {
  if (!vehicleTypesUrl) return Promise.resolve({});
  return fetch(GBFS_PROXY + encodeURIComponent(vehicleTypesUrl))
    .then(function(r) { return r.json(); })
    .then(function(data) {
      var types = data && data.data && data.data.vehicle_types;
      if (!Array.isArray(types)) return {};
      var map = {};
      types.forEach(function(t) { map[t.vehicle_type_id] = t.form_factor; });
      return map;
    })
    .catch(function() { return {}; });
}

// Récupère les vélos/trottinettes depuis une URL GBFS, qu'elle soit un fichier
// "free_bike_status.json"/"vehicle_status.json" direct ou un fichier de découverte "gbfs.json".
// Chaque véhicule renvoyé porte un champ "formFactor" ("bicycle"/"scooter"/null si inconnu).
function fetchGbfsBikes(entryUrl) {
  return fetch(GBFS_PROXY + encodeURIComponent(entryUrl))
    .then(function(r) { return r.json(); })
    .then(function(data) {
      // Cas direct : on nous a donné le fichier des véhicules sans passer par la découverte —
      // on n'a alors aucun moyen de récupérer vehicle_types.json, donc pas de formFactor fiable.
      if (data && data.data) {
        if (Array.isArray(data.data.bikes)) return data.data.bikes.map(function(b) { return Object.assign({}, b, { formFactor: null }); });
        if (Array.isArray(data.data.vehicles)) return data.data.vehicles.map(function(b) { return Object.assign({}, b, { formFactor: null }); });
      }
      // Fichier de découverte gbfs.json — trouver les sous-flux véhicules ET types de véhicules.
      // GBFS v2 regroupe les flux par langue (data.en.feeds), GBFS v3 les met directement (data.feeds).
      var feeds = data && data.data && (data.data.feeds ? data.data : (data.data.en || data.data.fr || Object.values(data.data)[0]));
      var feedList = feeds ? feeds.feeds : null;
      if (!feedList) return [];
      var match = feedList.filter(function(f) { return f.name === "free_bike_status" || f.name === "vehicle_status"; })[0];
      if (!match) return [];
      var typesMatch = feedList.filter(function(f) { return f.name === "vehicle_types"; })[0];

      return Promise.all([
        fetch(GBFS_PROXY + encodeURIComponent(match.url)).then(function(r2) { return r2.json(); }),
        fetchVehicleTypes(typesMatch ? typesMatch.url : null),
      ]).then(function(results) {
        var data2 = results[0];
        var typeMap = results[1];
        var vehicles = (data2 && data2.data && (data2.data.bikes || data2.data.vehicles)) || [];
        return vehicles.map(function(b) {
          return Object.assign({}, b, { formFactor: typeMap[b.vehicle_type_id] || null });
        });
      });
    });
}

function useGBFS(lat, lng, radius) {
  radius = radius || 800;
  var [vehicles, setVehicles] = useState({});
  var [loading,  setLoading]  = useState(false);

  useEffect(function() {
    if (!lat || !lng) { setVehicles({}); return; }

    var cityId = detectCity(lat, lng);

    // Si ville non détectée (ex: USA, autre pays) — charger quand même Lime et Bird
    // qui opèrent internationalement avec le même pattern GBFS
    if (!cityId) {
      // Trouver le nom de ville approximatif via les coordonnées pour construire l'URL
      // On utilise un nom de ville générique basé sur les coordonnées
      setLoading(true);
      var intlSources = [
        { id: "lime", url: "https://data.lime.bike/api/partners/v2/gbfs/nearby?lat=" + lat + "&lon=" + lng + "&gbfs.json" },
      ];
      // Lime supporte aussi un endpoint "nearby" — on teste le pattern standard avec lat/lng
      // Pour Bird, on utilise le endpoint public
      var intlResults = {};
      var intlPending = 1;

      // Test Lime avec l'URL générique "nearby" si disponible
      var limeNearbyUrl = "https://data.lime.bike/api/partners/v2/gbfs/nearby/free_bike_status?latitude=" + lat + "&longitude=" + lng;
      fetch(GBFS_PROXY + encodeURIComponent("https://data.lime.bike/api/partners/v2/gbfs/nearby/gbfs.json?latitude=" + lat + "&longitude=" + lng))
        .then(function(r) { return r.json(); })
        .then(function(data) {
          return fetchGbfsBikes(data, lat, lng);
        })
        .then(function(bikes) {
          if (bikes && bikes.length > 0) intlResults["lime"] = bikes;
        })
        .catch(function() {})
        .finally(function() {
          setVehicles(intlResults);
          setLoading(false);
        });
      return;
    }

    setLoading(true);
    var sources = GBFS_OPERATORS_TEMPLATED
      .filter(function(op) { return !op.cities || op.cities.indexOf(cityId) >= 0; })
      .map(function(op) {
        // Utiliser l'URL spécifique si disponible (ex: Dott Grenoble via portail métro)
        if (op.id === "dott" && GBFS_DOTT_OVERRIDE_URLS[cityId]) {
          return { id: "dott", url: GBFS_DOTT_OVERRIDE_URLS[cityId] };
        }
        return { id: op.id, url: op.urlTpl.replace("{city}", cityId) };
      });
    if (GBFS_VOI_URLS[cityId]) sources.push({ id: "voi", url: GBFS_VOI_URLS[cityId] });
    if (GBFS_PONY_URLS[cityId]) sources.push({ id: "pony", url: GBFS_PONY_URLS[cityId] });
    if (GBFS_YEGO_URLS[cityId]) sources.push({ id: "yego_moped", url: GBFS_YEGO_URLS[cityId] });

    var results = {};
    var pending = sources.length;
    if (pending === 0) { setVehicles({}); setLoading(false); return; }

    function done() {
      pending--;
      if (pending <= 0) {
        setVehicles(results); setLoading(false);
      }
    }

    sources.forEach(function(src) {
      fetchGbfsBikes(src.url)
        .then(function(bikes) {
          // Exclure les véhicules déjà réservés ou hors service — pas vraiment "disponibles"
          var available = bikes.filter(function(b) { return !b.is_reserved && !b.is_disabled; });
          var nearby = available.filter(function(b) {
            if (!b.lat || !b.lon) return false;
            return distMeters(lat, lng, b.lat, b.lon) < radius;
          }).map(function(b) {
            var dist = distMeters(lat, lng, b.lat, b.lon);
            var isBike = b.formFactor === "bicycle" || b.formFactor === "cargo_bicycle";
            return { id: b.bike_id || b.vehicle_id, dist: dist, isBike: isBike, lat: b.lat, lng: b.lon, rentalUris: b.rental_uris || null,
              rangeKm: b.current_range_meters ? Math.round(b.current_range_meters / 100) / 10 : null };
          }).sort(function(a, b) { return a.dist - b.dist; });

          if (nearby.length > 0) results[src.id] = nearby;
        })
        .catch(function() { /* opérateur indisponible dans cette ville — pas de fallback simulé */ })
        .then(done);
    });
  }, [lat, lng, radius]);

  return { vehicles: vehicles, loading: loading };
}


// ── JCDecaux vélos en libre-service (toutes villes françaises) ─────────────
// Paris géré par Smovengo (Vélib') — pas JCDecaux
var JCDECAUX_CITIES = {
  toulouse:   { cityId: "toulouse", contract: "toulouse",   name: "Toulouse",   color: "#f0a500", service: "VeloToulouse", unlock: 0, pMin: 0.10, freeMins: 30 },
  amiens:     { cityId: "amiens", contract: "amiens", name: "Amiens", color: "#0072b9", service: "Vélam", unlock: 0, pMin: 0.10, freeMins: 30 },
  nancy:      { cityId: "nancy", contract: "nancy", name: "Nancy", color: "#e2001a", service: "VélOstan'lib", unlock: 0, pMin: 0.10, freeMins: 30 },
  creteil:    { contract: "creteil",    name: "Créteil",    color: "#0072b9" },
};

// Bordeaux : "Le Vélo par TBM" (ex-VCub) — le flux GBFS via Mecatran a des sous-flux
// station_information/station_status qui renvoient 401 (problème côté Bordeaux Métropole).
// On utilise directement leur portail OpenData officiel à la place (même techno Opendatasoft que Paris/Vélib').
var MECATRAN_CITIES = {
  bordeaux: { cityId: "bordeaux", name: "Bordeaux", color: "#6f3996", service: "Le Vélo par TBM", unlock: 1, pMin: 0.10, freeMins: 30 },
};

// Systèmes de vélos en station avec flux GBFS propre (pas JCDecaux classique, pas Fifteen, pas Mecatran)
var GBFS_STATION_CITIES = {
  lyon:       { cityId: "lyon", name: "Lyon",       color: "#e2001a", service: "Vélo'v",  pMin: 0.10, freeMins: 30,
    url: "https://download.data.grandlyon.com/files/rdata/jcd_jcdecaux.jcdvelov/gbfs.json" },
  strasbourg: { cityId: "strasbourg", name: "Strasbourg", color: "#e2001a", service: "Vélhop",  pMin: 0.10, freeMins: 30,
    url: "https://gbfs.nextbike.net/maps/gbfs/v2/nextbike_ae/gbfs.json" },
  lille:      { cityId: "lille", name: "Lille",      color: "#e2001a", service: "V'Lille", pMin: 0.10, freeMins: 30,
    url: "https://media.ilevia.fr/opendata/gbfs.json" },
  rennes:     { cityId: "rennes", name: "Rennes",     color: "#003189", service: "STAR",    pMin: 0.10, freeMins: 30,
    url: "https://eu.ftp.opendatasoft.com/star/gbfs/gbfs.json" },
  rouen:      { cityId: "rouen", name: "Rouen", color: "#c4147c", service: "Lovélo", pMin: 0.10, freeMins: 30, direct: true,
    url: "https://gbfs.urbansharing.com/lovelolibreservice.fr/gbfs.json" },
};

// Certains flux acceptent les appels directs depuis le navigateur (pas besoin du proxy)
function gbfsGet(city, url) {
  return fetch(city.direct ? url : GBFS_PROXY + encodeURIComponent(url));
}

// ── Tarification sans abonnement des vélos en station ──────────────────────
var STATION_PRICING = {
  paris: {
    mec:  { unlock: 3.00, freeMins: 45, pPer: 1.00, per: 30, plafond: 18 },
    elec: { unlock: 3.00, freeMins: 45, pPer: 2.00, per: 30, plafond: 38 }
  },
  lyon: {
    mec:  { unlock: 1.80, freeMins: 30, pPer: 0.10, per: 1, plafond: 50 },
    elec: { unlock: 2.80, freeMins: 30, pPer: 0.10, per: 1, plafond: 50 }
  },
  marseille: {
    mec:  { unlock: 1.00, freeMins: 30, pPer: 0.05, per: 1, plafond: null },
    elec: { unlock: 1.00, freeMins: 30, pPer: 0.05, per: 1, plafond: null }
  },
  toulouse: {
    mec:  { unlock: 1.00, freeMins: 30, pPer: 0.50, per: 30, plafond: null },
    elec: { unlock: 1.00, freeMins: 0,  pPer: 1.00, per: 30, plafond: null }
  },
  bordeaux: {
    mec:  { unlock: 1.00, freeMins: 30, pPer: 0.10, per: 1, plafond: null },
    elec: { unlock: 2.00, freeMins: 30, pPer: 0.10, per: 1, plafond: null }
  },
  strasbourg: {
    mec:  { unlock: 0, freeMins: 0, pPer: 1.20, per: 60, plafond: 7 },
    elec: { unlock: 0, freeMins: 0, pPer: 1.20, per: 60, plafond: 7 }
  },
  lille: {
    mec:  { unlock: 1.90, freeMins: 30, pPer: 1.20, per: 30, plafond: null },
    elec: { unlock: 1.90, freeMins: 30, pPer: 1.20, per: 30, plafond: null }
  },
  rennes: {
    mec:  { unlock: 1.00, freeMins: 9999, pPer: 0, per: 0, plafond: null },
    elec: { unlock: 1.00, freeMins: 9999, pPer: 0, per: 0, plafond: null }
  },
  montpellier: {
    mec:  { unlock: 0, freeMins: 0, pPer: 0.50, per: 60, plafond: null },
    elec: { unlock: 0, freeMins: 0, pPer: 0.50, per: 60, plafond: null }
  },
  nancy: {
    mec:  { unlock: 1.60, freeMins: 30, pPer: 1.00, per: 30, plafond: null },
    elec: { unlock: 1.60, freeMins: 30, pPer: 1.00, per: 30, plafond: null }
  },
  amiens: {
    mec:  { unlock: 1.00, freeMins: 30, pPer: 4.00, per: 30, blocks: [0.5, 1, 2], plafond: null },
    elec: { unlock: 2.00, freeMins: 30, pPer: 4.00, per: 30, blocks: [0.5, 1, 2], plafond: null }
  },
  rouen: {
    mec:  { unlock: 1.00, freeMins: 30, pPer: 1.00, per: 30, plafond: null },
    elec: { unlock: 1.00, freeMins: 30, pPer: 1.00, per: 30, plafond: null }
  }
};

// Calcule le prix d'un trajet à vélo en station selon la tarification locale (sans abonnement)
function calcStationPrice(cityId, type, mins) {
  var p = STATION_PRICING[cityId] ? STATION_PRICING[cityId][type] : null;
  if (!p) return null;
  var effective = Math.max(0, mins - (p.freeMins || 0));
  var periods = p.per ? Math.ceil(effective / p.per) : 0;
  var price = (p.unlock || 0) + periods * (p.pPer || 0);
  if (p.blocks) {
    price = p.unlock || 0;
    for (var i = 0; i < periods; i++) price += i < p.blocks.length ? p.blocks[i] : p.pPer;
  }
  if (p.plafond != null) price = Math.min(price, p.plafond);
  return Math.round(price * 100) / 100;
}

// Génère le libellé tarifaire affiché (tarif sans abonnement)
function stationPriceLabel(cityId, type) {
  var p = STATION_PRICING[cityId] ? STATION_PRICING[cityId][type] : null;
  if (!p) return null;
  if (p.freeMins >= 9999 && !p.pPer) {
    return (p.unlock || 0).toFixed(2).replace(".", ",") + "€ le trajet · " + t("no_sub_tariff");
  }
  var parts = [];
  var perLbl = p.per === 1 ? "min" : p.per === 60 ? "h" : p.per + "min";
  if (p.blocks) {
    var f = function(x) { return x.toFixed(2).replace(".", ",").replace(",00", ""); };
    return f(p.unlock) + "€ + " + f(p.blocks[0]) + "€ à " + f(p.pPer) + "€/" + perLbl + " après " + p.freeMins + "min · " + t("no_sub_tariff");
  }
  if (p.unlock > 0 && p.freeMins === 0 && p.pPer > 0) {
    parts.push(p.unlock.toFixed(2).replace(".", ",").replace(",00", "") + "€ + " + p.pPer.toFixed(2).replace(".", ",").replace(",00", "") + "€/" + perLbl);
  } else if (p.unlock > 0 && p.freeMins > 0 && p.pPer > 0) {
    parts.push(p.unlock.toFixed(2).replace(".", ",").replace(",00", "") + "€ + " + p.pPer.toFixed(2).replace(".", ",").replace(",00", "") + "€/" + perLbl + " après " + p.freeMins + "min");
  } else {
    if (p.unlock > 0) parts.push(p.unlock.toFixed(2).replace(".", ",") + "€");
    if (p.freeMins > 0) parts.push(p.freeMins + "min offertes");
    if (p.pPer > 0) parts.push(p.pPer.toFixed(2).replace(".", ",") + "€/" + perLbl);
  }
  parts.push(t("no_sub_tariff"));
  return parts.join(" · ");
}

function useMecatranStations(lat, lng) {
  var [stations, setStations] = useState([]);
  var [loading,  setLoading]  = useState(false);
  var [cityName, setCityName] = useState(null);

  useEffect(function() {
    if (!lat || !lng) { setStations([]); return; }
    var cityId = detectCity(lat, lng);
    var city = cityId ? MECATRAN_CITIES[cityId] : null;
    if (!city) { setStations([]); return; }
    setCityName(city.name);
    setLoading(true);

    var url = "https://opendata.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/ci_vcub_p/records" +
      "?limit=10" +
      "&where=distance(geo_point_2d%2C%20geom%27POINT(" + lng + "%20" + lat + ")%27%2C%201500m)" +
      "&order_by=distance(geo_point_2d%2C%20geom%27POINT(" + lng + "%20" + lat + ")%27)";

    fetch(url).then(function(r) { return r.json(); })
      .then(function(data) {
        if (!data.results) { setStations([]); setLoading(false); return; }
        var withDist = data.results.filter(function(s) { return s.etat === "CONNECTEE"; }).map(function(s) {
          var coords = s.geo_point_2d;
          var sLat = coords ? coords.lat : lat;
          var sLng = coords ? coords.lon : lng;
          var dist = distMeters(lat, lng, sLat, sLng);
          return {
            id: s.gid, name: s.nom, dist: dist, lat: sLat, lng: sLng,
            mechaDispo: s.nbclassiq || 0, elecDispo: s.nbelec || 0,
            totalDispo: s.nbvelos || 0, docks: s.nbplaces || 0,
            city: city,
          };
        }).slice(0, 3);
        setStations(withDist);
        setLoading(false);
      }).catch(function() { setLoading(false); });
  }, [lat, lng]);

  return { stations: stations, loading: loading, cityName: cityName };
}

// Vélos en station via portail GBFS propre (ex: Lyon Vélo'v via Grand Lyon)
// Le flux de découverte gbfs.json pointe vers station_information et station_status
function useGbfsStations(lat, lng) {
  var [stations, setStations] = useState([]);

  useEffect(function() {
    if (!lat || !lng) { setStations([]); return; }
    var cityId = detectCity(lat, lng);
    var city = cityId ? GBFS_STATION_CITIES[cityId] : null;
    if (!city) { setStations([]); return; }

    gbfsGet(city, city.url).then(function(r) { return r.json(); })
      .then(function(discovery) {
        var feeds = discovery.data && (discovery.data.feeds ? discovery.data : (discovery.data.fr || discovery.data.en || Object.values(discovery.data)[0]));
        var feedList = feeds ? feeds.feeds : null;
        if (!feedList) return;
        var infoFeed   = feedList.filter(function(f) { return f.name === "station_information"; })[0];
        var statusFeed = feedList.filter(function(f) { return f.name === "station_status"; })[0];
        if (!infoFeed || !statusFeed) return;
        return Promise.all([
          gbfsGet(city, infoFeed.url).then(function(r) { return r.json(); }),
          gbfsGet(city, statusFeed.url).then(function(r) { return r.json(); }),
        ]);
      }).then(function(results) {
        if (!results) return;
        var info = results[0].data.stations;
        var status = results[1].data.stations;
        var statusById = {};
        status.forEach(function(s) { statusById[s.station_id] = s; });
        var withDist = info.map(function(s) {
          var st = statusById[s.station_id] || {};
          var dist = distMeters(lat, lng, s.lat, s.lon);
          return { id: s.station_id, name: s.name, dist: dist, lat: s.lat, lng: s.lon,
            mechaDispo: st.num_bikes_available || 0, elecDispo: 0,
            totalDispo: st.num_bikes_available || 0, docks: st.num_docks_available || 0, city: city };
        }).filter(function(s) { return s.dist < 1500; })
          .sort(function(a, b) { return a.dist - b.dist; }).slice(0, 3);
        setStations(withDist);
      }).catch(function() {});
  }, [lat, lng]);

  return { stations: stations };
}

// Construit l'URL d'un fichier GBFS Fifteen, avec la clé d'auth seulement si elle existe
function fifteenUrl(city, filename) {
  return city.key ? (city.base + filename + "?&key=" + city.key) : (city.base + filename);
}

// Marseille : JCDecaux a perdu le contrat en 2023 — "Le vélo" est désormais opéré par Fifteen + Inurba
// Montpellier : "Vélomagg" est aussi sur Fifteen, mais sans clé requise (domaine différent)
var FIFTEEN_CITIES = {
  marseille:   { cityId: "marseille", name: "Marseille",   color: "#009fe3", service: "Le vélo",
    base: "https://api.omega.fifteen.eu/gbfs/2.2/marseille/en/",
    key: "MjE0ZDNmMGEtNGFkZS00M2FlLWFmMWItZGNhOTZhMWQyYzM2",
    unlock: 0, pMin: 0.05, freeMins: 30 },
  montpellier: { cityId: "montpellier", name: "Montpellier", color: "#ff6600", service: "Vélomagg",
    base: "https://gbfs.theta.fifteen.eu/gbfs/2.2/montpellier/en/",
    key: null,
    unlock: 0, pMin: 0.10, freeMins: 60 },
};

// Détecte la ville selon les coordonnées GPS
function detectCityName(lat, lng) {
  var cities = [
    { id: "paris",      name: "Paris",           lat: 48.8566, lng: 2.3522,  radius: 0.3 },
    { id: "marseille",  name: "Marseille",        lat: 43.2965, lng: 5.3698,  radius: 0.2 },
    { id: "lyon",       name: "Lyon",             lat: 45.7640, lng: 4.8357,  radius: 0.15 },
    { id: "bordeaux",   name: "Bordeaux",         lat: 44.8378, lng: -0.5792, radius: 0.15 },
    { id: "toulouse",   name: "Toulouse",         lat: 43.6047, lng: 1.4442,  radius: 0.15 },
    { id: "nantes",     name: "Nantes",           lat: 47.2184, lng: -1.5536, radius: 0.15 },
    { id: "nice",       name: "Nice",             lat: 43.7102, lng: 7.2620,  radius: 0.15 },
    { id: "grenoble",   name: "Grenoble",         lat: 45.1885, lng: 5.7245,  radius: 0.15 },
    { id: "strasbourg", name: "Strasbourg",       lat: 48.5734, lng: 7.7521,  radius: 0.15 },
    { id: "montpellier",name: "Montpellier",      lat: 43.6108, lng: 3.8767,  radius: 0.15 },
    { id: "lille",      name: "Lille",            lat: 50.6292, lng: 3.0573,  radius: 0.15 },
    { id: "rennes",     name: "Rennes",           lat: 48.1173, lng: -1.6778, radius: 0.15 },
    { id: "nancy",      name: "Nancy",            lat: 48.6921, lng: 6.1844,  radius: 0.15 },
    { id: "clermont",   name: "Clermont-Ferrand", lat: 45.7797, lng: 3.0863,  radius: 0.15 },
  ];
  for (var i = 0; i < cities.length; i++) {
    var c = cities[i];
    if (Math.abs(lat - c.lat) < c.radius && Math.abs(lng - c.lng) < c.radius) return c.name;
  }
  return null;
}

function detectCity(lat, lng) {
  var cities = [
    { id: "paris",           lat: 48.8566, lng: 2.3522,   radius: 0.3  },
    { id: "lyon",            lat: 45.7640, lng: 4.8357,   radius: 0.2  },
    { id: "bordeaux",        lat: 44.8378, lng: -0.5792,  radius: 0.15 },
    { id: "marseille",       lat: 43.2965, lng: 5.3698,   radius: 0.2  },
    { id: "toulouse",        lat: 43.6047, lng: 1.4442,   radius: 0.15 },
    { id: "nantes",          lat: 47.2184, lng: -1.5536,  radius: 0.15 },
    { id: "lille",           lat: 50.6292, lng: 3.0573,   radius: 0.15 },
    { id: "rennes",          lat: 48.1173, lng: -1.6778,  radius: 0.12 },
    { id: "strasbourg",      lat: 48.5734, lng: 7.7521,   radius: 0.12 },
    { id: "rouen",           lat: 49.4432, lng: 1.0993,   radius: 0.12 },
    { id: "amiens",          lat: 49.8942, lng: 2.2957,   radius: 0.10 },
    { id: "nancy",           lat: 48.6921, lng: 6.1844,   radius: 0.10 },
    { id: "creteil",         lat: 48.7904, lng: 2.4558,   radius: 0.10 },
    { id: "besancon",        lat: 47.2378, lng: 6.0241,   radius: 0.10 },
    { id: "mulhouse",        lat: 47.7508, lng: 7.3359,   radius: 0.10 },
    { id: "aix-en-provence", lat: 43.5297, lng: 5.4474,   radius: 0.10 },
    { id: "cergy-pontoise",  lat: 49.0369, lng: 2.0752,   radius: 0.12 },
    { id: "montbeliard",     lat: 47.5100, lng: 6.7983,   radius: 0.08 },
    { id: "brest",           lat: 48.3904, lng: -4.4861,  radius: 0.10 },
    { id: "caen",            lat: 49.1829, lng: -0.3707,  radius: 0.10 },
    { id: "montpellier",     lat: 43.6108, lng: 3.8767,   radius: 0.15 },
    { id: "grenoble",        lat: 45.1885, lng: 5.7245,   radius: 0.15 },
    // Villes confirmées avec Bird (catalogue officiel MobilityData) mais absentes des grandes métropoles
    { id: "ajaccio",         lat: 41.9192, lng: 8.7386,   radius: 0.08 },
    { id: "castres",         lat: 43.6047, lng: 2.2419,   radius: 0.06 },
    { id: "chalonsenchampagne", lat: 48.9572, lng: 4.3636, radius: 0.06 },
    { id: "dieppe",          lat: 49.9241, lng: 1.0791,   radius: 0.06 },
    { id: "draguignan",      lat: 43.5375, lng: 6.4631,   radius: 0.06 },
    { id: "epron",           lat: 49.2014, lng: -0.3597,  radius: 0.05 },
    { id: "laval",           lat: 48.0742, lng: -0.7700,  radius: 0.08 },
    { id: "millau",          lat: 44.0995, lng: 3.0782,   radius: 0.05 },
    { id: "montlucon",       lat: 46.3403, lng: 2.6044,   radius: 0.06 },
    { id: "ouistreham",      lat: 49.2814, lng: -0.2664,  radius: 0.05 },
    { id: "sarreguemines",   lat: 49.1103, lng: 7.0644,   radius: 0.05 },
    { id: "vichy",           lat: 46.1278, lng: 3.4264,   radius: 0.06 },
  ];
  for (var i = 0; i < cities.length; i++) {
    var c = cities[i];
    var dist = Math.sqrt(Math.pow(lat - c.lat, 2) + Math.pow(lng - c.lng, 2));
    if (dist < c.radius) return c.id;
  }
  return null;
}

function useJCDecaux(lat, lng) {
  var [stations, setStations] = useState([]);
  var [loading,  setLoading]  = useState(false);
  var [cityName, setCityName] = useState(null);

  useEffect(function() {
    if (!lat || !lng) return;
    if (!JCDECAUX_KEY || JCDECAUX_KEY === "COLLE_TA_CLE_JCDECAUX") return;

    var cityId = detectCity(lat, lng);
    if (!cityId) return; // Pas de vélos JCDecaux dans cette ville

    var city = JCDECAUX_CITIES[cityId];
    if (!city) return; // Ville non couverte par JCDecaux
    setCityName(city.name);
    setLoading(true);

    fetch(
      "https://api.jcdecaux.com/vls/v3/stations?contract=" + city.contract +
      "&apiKey=" + JCDECAUX_KEY
    )
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (!Array.isArray(data)) { setLoading(false); return; }

      // Trouver les 3 stations les plus proches
      var withDist = data
        .filter(function(s) { return s.status === "OPEN" && s.totalStands.availabilities.bikes > 0; })
        .map(function(s) {
          var sLat = s.position.latitude;
          var sLng = s.position.longitude;
          var dist = distMeters(lat, lng, sLat, sLng);
          return {
            id:          s.number,
            name:        s.name,
            dist:        dist,
            lat:         sLat,
            lng:         sLng,
            mechaDispo:  s.totalStands.availabilities.mechanicalBikes || 0,
            elecDispo:   s.totalStands.availabilities.electricalBikes || 0,
            totalDispo:  s.totalStands.availabilities.bikes || 0,
            docks:       s.totalStands.availabilities.stands || 0,
            city:        city,
          };
        })
        .sort(function(a, b) { return a.dist - b.dist; })
        .slice(0, 3);

      setStations(withDist);
      setLoading(false);
    })
    .catch(function() { setLoading(false); });
  }, [lat, lng]);

  return { stations: stations, loading: loading, cityName: cityName };
}

// Marseille — "Le vélo" via Fifteen (depuis 2023, remplace JCDecaux)
function useFifteenStations(lat, lng) {
  var [stations, setStations] = useState([]);
  var [loading,  setLoading]  = useState(false);
  var [cityName, setCityName] = useState(null);

  useEffect(function() {
    if (!lat || !lng) { setStations([]); return; }
    var cityId = detectCity(lat, lng);
    var city = cityId ? FIFTEEN_CITIES[cityId] : null;
    if (!city) { setStations([]); return; }
    setCityName(city.name);
    setLoading(true);

    Promise.all([
      fetch(GBFS_PROXY + encodeURIComponent(fifteenUrl(city, "station_information.json"))).then(function(r) { return r.json(); }),
      fetch(GBFS_PROXY + encodeURIComponent(fifteenUrl(city, "station_status.json"))).then(function(r) { return r.json(); }),
    ]).then(function(results) {
      var info = results[0].data.stations;
      var status = results[1].data.stations;
      var statusById = {};
      status.forEach(function(s) { statusById[s.station_id] = s; });

      var withDist = info.map(function(s) {
        var st = statusById[s.station_id] || {};
        var dist = distMeters(lat, lng, s.lat, s.lon);
        return {
          id: s.station_id, name: s.name, dist: dist, lat: s.lat, lng: s.lon,
          mechaDispo: st.num_bikes_available || 0, elecDispo: 0,
          totalDispo: st.num_bikes_available || 0, docks: st.num_docks_available || 0,
          city: city,
        };
      }).filter(function(s) { return s.dist < 1500 && s.totalDispo > 0; })
        .sort(function(a, b) { return a.dist - b.dist; })
        .slice(0, 3);

      setStations(withDist);
      setLoading(false);
    }).catch(function() { setLoading(false); });
  }, [lat, lng]);

  return { stations: stations, loading: loading, cityName: cityName };
}


// Vraie distance/durée routière + vrai niveau de trafic, via l'API Mapbox Directions
// mode: "driving" (VTC, scooters moteur) ou "cycling" (vélos, trottinettes)
// Pour driving: utilise driving-traffic (trafic réel) + driving (référence) → trafficRatio
// Pour cycling: un seul appel cycling, trafficRatio toujours 1
function useRealRoute(from, to, mode, fromReady) {
  var routeMode = mode || "driving";
  var [route, setRoute] = useState(null); // { km, mins, trafficRatio }

  useEffect(function() {
    var cancelled = false; // ignore les réponses d'une ancienne recherche
    if (!to || fromReady === false) { setRoute(null); return; }
    if (routeMode === "cycling") {
      fetch("https://api.mapbox.com/directions/v5/mapbox/cycling/" +
        from.lng + "," + from.lat + ";" + to.lng + "," + to.lat +
        "?overview=false&access_token=" + MAPBOX_TOKEN).then(function(r) { return r.json(); })
      .then(function(data) {
        if (cancelled) return;
        var r = data.routes && data.routes[0];
        if (!r) { setRoute(null); return; }
        setRoute({ km: r.distance / 1000, mins: Math.round(r.duration / 60), trafficRatio: 1 });
      }).catch(function() { if (!cancelled) setRoute(null); });
      return function() { cancelled = true; };
    }
    Promise.all([
      fetch("https://api.mapbox.com/directions/v5/mapbox/driving-traffic/" +
        from.lng + "," + from.lat + ";" + to.lng + "," + to.lat +
        "?overview=false&access_token=" + MAPBOX_TOKEN).then(function(r) { return r.json(); }),
      fetch("https://api.mapbox.com/directions/v5/mapbox/driving/" +
        from.lng + "," + from.lat + ";" + to.lng + "," + to.lat +
        "?overview=false&access_token=" + MAPBOX_TOKEN).then(function(r) { return r.json(); }),
    ]).then(function(results) {
      if (cancelled) return;
      var traffic = results[0].routes && results[0].routes[0];
      var normal  = results[1].routes && results[1].routes[0];
      if (!traffic) { setRoute(null); return; }
      setRoute({
        km: (normal ? normal.distance : traffic.distance) / 1000,
        mins: Math.round(traffic.duration / 60),
        // Ratio temps réel / temps sans trafic — c'est le vrai niveau de congestion, pas une estimation
        trafficRatio: normal ? traffic.duration / normal.duration : 1,
      });
    }).catch(function() { if (!cancelled) setRoute(null); });
    return function() { cancelled = true; };
  }, [from.lat, from.lng, to ? to.lat : null, to ? to.lng : null]);

  return route;
}

// ── Compare ────────────────────────────────────────────────────────────────
function Compare(props) {
  var T = props.T;
  var t = getT(props.lang || localStorage.getItem("mobio_lang") || "fr");
  // props.onBell, props.unreadCount passed from App
  var from    = props.fromAddr;
  var to      = props.toAddr || null;
  var setFrom = props.setFromAddr;
  var setTo   = props.setToAddr;
  var geoLoading = props.geoLoading;
  var [tab,   setTab]   = useState("vtc");
  var [microFilter, setMicroFilter] = useState("all");
  var [scSort, setScSort] = useState("dist"); // "dist" ou "bat"
  var [vtcSubFilter, setVtcSubFilter] = useState("vtc"); // "vtc" ou "moped"
  var [showPriceInfo, setShowPriceInfo] = useState(false);
  var [sort,  setSort]  = useState("price_asc");
  var [toutSort, setToutSort] = useState("price");
  var [flash, setFlash] = useState(false);
  var [passengers, setPassengers] = useState(1);
  // Vélib' uniquement à Paris (lat ~48.8, lng ~2.3)
  var isInParis = from.lat > 48.7 && from.lat < 49.0 && from.lng > 2.1 && from.lng < 2.6;
  var velib = useVelib(isInParis ? from.lat : null, isInParis ? from.lng : null);
  var gbfs  = useGBFS(from.lat, from.lng);
  var jcdecaux = useJCDecaux(from.lat, from.lng);
  var fifteen  = useFifteenStations(from.lat, from.lng);
  var mecatran = useMecatranStations(from.lat, from.lng);
  var gbfsStations = useGbfsStations(from.lat, from.lng);

  var realRoute    = useRealRoute(from, to, "driving",  !geoLoading);
  var cyclingRoute = useRealRoute(from, to, "cycling",  !geoLoading);

  // Tant que la vraie route n'est pas encore arrivée, on utilise une estimation à vol d'oiseau (provisoire)
  var km   = realRoute ? realRoute.km : (to ? Math.max(0.5, haversine(from.lat, from.lng, to.lat, to.lng) * 1.35) : 5.2);
  var mins = realRoute ? realRoute.mins : Math.round(km / 0.38);
  // Durée vélo/trottinette : Mapbox cycling si dispo, sinon estimation à 14km/h
  var scMins = cyclingRoute ? cyclingRoute.mins : Math.round(km * 60 / 14);

  var cityId = detectCity(from.lat, from.lng) || "";
  var mopedList = km > MAX_URBAN_KM ? [] : Object.keys(MOPEDS).filter(function(id) {
    return id !== "cityscoot" && MOPEDS[id].cities.indexOf(cityId) >= 0;
  }).map(function(id) {
    var m = MOPEDS[id];
    return { id: id, name: m.name, short: m.short, color: m.color, tc: m.tc,
      stars: m.stars, price: calcMopedPrice(id, km, mins), pMin: m.pMin, label: m.label, info: m.info };
  });

  // Vrai niveau de trafic : ratio durée-avec-trafic / durée-sans-trafic (Mapbox), pas une estimation par seuils arbitraires
  var trafficRatio = realRoute ? realRoute.trafficRatio : 1;
  var trafColor = trafficRatio > 1.4 ? "#c0392b" : trafficRatio > 1.15 ? "#ba7517" : "#0f6e56";
  var trafLabel = trafficRatio > 1.4 ? "Chargé" : trafficRatio > 1.15 ? "Moyen" : "Fluide";

  var surgeInfo = getSurge();

  var vtcList = km > MAX_URBAN_KM ? [] : Object.keys(PLATFORMS).filter(function(id) {
    var p = PLATFORMS[id];
    // Filtre par ville si la plateforme a une restriction géographique
    if (p.cities && p.cities.indexOf(cityId) < 0) return false;
    // On garde la compagnie si au moins une de ses catégories peut accueillir le nombre de passagers
    return p.categories.some(function(c) { return c.seats >= passengers; });
  }).map(function(id) {
    var p = PLATFORMS[id];
    var mult = surgeInfo.multipliers[id] || 1.0;
    var basePrice = calcVtcPrice(id, km, mins);
    return {
      id: id, plId: id,
      name: p.name, short: p.short, color: p.color, tc: p.tc,
      stars: p.stars,
      price: Math.round(basePrice * mult * 100) / 100,
      basePrice: basePrice, surge: mult,
    };
  }).sort(function(a, b) {
    if (sort === "price_asc")  return a.price  - b.price;
    if (sort === "price_desc") return b.price  - a.price;
    return 0;
  });

  // Scooters fictifs (Lime, Tier, Dott) + Vélib' temps réel
  // Politique "zéro simulation" : on ne construit que les entrées pour lesquelles
  // une vraie position a été trouvée via le proxy GBFS. Aucun fallback inventé.
  // Construit tous les véhicules disponibles (1 entrée par véhicule réel, pas juste le plus proche par opérateur)
  var allVehicles = [];
  if (km <= MAX_URBAN_KM) Object.keys(SCOOTERS).filter(function(id) { return id !== "velib"; }).forEach(function(id) {
    var s = SCOOTERS[id];
    var operatorKey = id.indexOf("lime") === 0 ? "lime" : id.indexOf("dott") === 0 ? "dott" : id.indexOf("bird") === 0 ? "bird" : id.indexOf("voi") === 0 ? "voi" : id.indexOf("pony") === 0 ? "pony" : null;
    var realData = operatorKey ? gbfs.vehicles[operatorKey] : null;
    if (!realData) return;
    realData.filter(function(v) { return s.type === "bike" ? v.isBike : !v.isBike; }).forEach(function(v) {
      allVehicles.push({ id: id + "_" + v.id, scId: id, name: s.name + " — " + s.label, short: s.short, color: s.color, tc: s.tc, type: s.type,
        unlock: s.unlock, pMin: s.pMin, price: calcScPrice(id, scMins), dist: v.dist, real: true,
        operatorKey: operatorKey, rentalUris: v.rentalUris, rangeKm: v.rangeKm });
    });
  });  // end if km <= MAX_URBAN_KM

  // Règle de sélection : max 2 véhicules par compagnie, 5 au total, triés par distance (les plus proches d'abord)
  allVehicles.sort(function(a, b) { return (a.dist || 0) - (b.dist || 0); });
  var countPerOperator = {};
  var scList = [];
  for (var vi = 0; vi < allVehicles.length && scList.length < 5; vi++) {
    var entry = allVehicles[vi];
    var op = entry.operatorKey || entry.scId;
    countPerOperator[op] = (countPerOperator[op] || 0) + 1;
    if (countPerOperator[op] <= 2) scList.push(entry);
  }
  scList = scList.concat(
    velib.stations.slice(0, 2).flatMap(function(st) {
      var walkMins = Math.round(st.dist / 80); // ~80m/min à pied
      var rideMins = scMins;
      var entries = [];
      if (st.mechaDispo > 0) {
        var mechaPrice = calcStationPrice("paris", "mec", rideMins);
        entries.push({
          id: "velib_mecha_" + st.id,
          name: "Vélib'", stationLabel: "Mécanique",
          short: "Vb", color: "#0072b9", tc: "#fff",
          type: "station", subtype: "Mécanique",
          bat: null, unlock: 0, pMin: null, freeMins: 0, priceLabel: stationPriceLabel("paris", "mec"),
          price: mechaPrice,
          dist: st.dist, real: true,
          mechaDispo: st.mechaDispo, elecDispo: 0,
          totalDispo: st.mechaDispo,
          stationName: st.name, walkMins: walkMins,
        });
      }
      if (st.elecDispo > 0) {
        var elecPrice = calcStationPrice("paris", "elec", rideMins);
        entries.push({
          id: "velib_elec_" + st.id,
          name: "Vélib'", stationLabel: t("hist_electric"),
          short: "Vb", color: "#0072b9", tc: "#fff",
          type: "station", subtype: t("hist_electric"),
          bat: null, unlock: 3, pMin: null, freeMins: 45, priceLabel: stationPriceLabel("paris", "elec"),
          price: elecPrice,
          dist: st.dist, real: true,
          mechaDispo: 0, elecDispo: st.elecDispo,
          totalDispo: st.elecDispo,
          stationName: st.name, walkMins: walkMins,
        });
      }
      return entries;
    })
  ).concat(
    jcdecaux.stations.concat(fifteen.stations).concat(mecatran.stations).concat(gbfsStations.stations).filter(function(st) { return st.totalDispo > 0; }).slice(0, 2).map(function(st) {
      var out = [];
      ["mec", "elec"].forEach(function(ty) {
        if ((ty === "mec" ? st.mechaDispo : st.elecDispo) <= 0) return;
      var walkMins = Math.round(st.dist / 80);
      var rideMins = scMins;
      var stCityId = st.city.cityId;
      var stCityPriced = stCityId ? calcStationPrice(stCityId, ty, rideMins) : null;
      var price = stCityPriced != null ? stCityPriced : (rideMins > st.city.freeMins ? Math.round((rideMins - st.city.freeMins) * st.city.pMin * 100) / 100 : 0);
      var stPriceLabel = stCityId ? stationPriceLabel(stCityId, ty) : null;
      out.push({
        id: "station_" + st.city.name + "_" + st.id + "_" + ty,
        name: st.city.service || st.city.name,
        stationLabel: "Vélo en station",
        short: "Vb", color: st.city.color, tc: "#fff",
        type: "station",
        subtype: ty === "mec" ? "Mécanique" : t("hist_electric"),
        bat: null, unlock: 0, pMin: st.city.pMin, priceLabel: stPriceLabel,
        price: price,
        dist: st.dist,
        real: true,
        mechaDispo: ty === "mec" ? st.mechaDispo : 0,
        elecDispo: ty === "elec" ? st.elecDispo : 0,
        totalDispo: ty === "mec" ? st.mechaDispo : st.elecDispo,
        stationName: st.name,
        walkMins: walkMins,
      });
      });
      return out;
    })
  ).reduce(function(a, b) { return a.concat(b); }, []);


  return (
    <div style={{ flex: 1, overflowY: "auto", background: T.bg }}>
      <div style={{ background: "#1a1a2e", padding: "18px 16px 14px", paddingTop: "calc(18px + env(safe-area-inset-top, 0px))", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 390, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'DM Sans',sans-serif", letterSpacing: -0.5, color: "#fff" }}>Mobio</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,.6)", marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{t("compare_sub")}</div>
          </div>
          <button
            onClick={props.onBell}
            style={{ position: "relative", background: T.input, border: "none", borderRadius: 12, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18 }}
          >
            🔔
            {props.unreadCount > 0 && (
              <div style={{ position: "absolute", top: 6, right: 6, width: 16, height: 16, borderRadius: "50%", background: "#c0392b", color: "#fff", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans',sans-serif" }}>
                {props.unreadCount}
              </div>
            )}
          </button>
        </div>
      </div>

      <div style={{ padding: "12px 16px 0", background: T.card }}>
        <div style={{ position: "relative", marginBottom: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <AddrInput value={from.label} dot="#34d186" ph={t("map_depart")}  onSelect={function(p) { setFrom(p); setFlash(true); setTimeout(function() { setFlash(false); }, 800); }} T={T} userLat={from ? from.lat : null} userLng={from ? from.lng : null} />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ flex: 1 }}>
              <AddrInput value={to ? to.label : ""} dot={T.accent} ph={t("map_where")} onSelect={function(p) { if (props.onUse && !props.onUse()) return; setTo(p); props.setToAddr && props.setToAddr(p); setFlash(true); setTimeout(function() { setFlash(false); }, 800); }} T={T} userLat={from ? from.lat : null} userLng={from ? from.lng : null} />
            </div>
            {to && (
              <button onClick={function() { setTo(null); props.setToAddr && props.setToAddr(null); }}
                style={{ background: "none", border: "none", fontSize: 18, color: T.muted, cursor: "pointer", padding: "0 4px", flexShrink: 0 }}>×</button>
            )}
          </div>
        </div>
        <button
          onClick={function() { var tmp = from; setFrom(to); setTo(tmp); setFlash(true); setTimeout(function() { setFlash(false); }, 800); }}
          style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: T.card, border: "1px solid " + T.border, borderRadius: "50%", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 14, boxShadow: "0 1px 4px rgba(0,0,0,.1)", zIndex: 10 }}
          title="Inverser départ et arrivée"
        >⇅</button>
        {geoLoading && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", background: T.input, borderRadius: 20, fontSize: 11, color: T.sub, fontFamily: "'DM Sans',sans-serif", marginTop: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: T.accent, animation: "pulse 1s infinite" }} />
            Détection de ta position...
          </div>
        )}
        </div>
        <div style={{ background: flash ? "#e1f5ee" : T.input, borderRadius: 10, padding: "8px 12px", marginBottom: 10, display: "flex", alignItems: "center", gap: 8, transition: "background .4s", border: flash ? "1px solid #34d186" : "1px solid transparent" }}>
          <span style={{ fontSize: 13 }}>📍</span>
          <span style={{ fontSize: 12, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>
            {from.label} → {to ? to.label : "..."}
          </span>
          {flash && <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 700, color: "#085041", fontFamily: "'DM Sans',sans-serif" }}>✓ Mis à jour</span>}
        </div>

        <div style={{ display: "flex", gap: 7, marginBottom: 10, flexWrap: "wrap" }}>
          {props.favs.map(function(fav) {
            return (
              <div
                key={fav.id}
                onClick={function() {
                  if (fav.addr) { setTo({ label: fav.addr, lat: fav.lat, lng: fav.lng }); }
                  else { props.onFav(fav, "edit"); }
                }}
                style={{
                  display: "flex", alignItems: "center", gap: 5,
                  background: fav.addr ? "#e8f0fe" : T.input,
                  border: fav.addr ? "1px solid #c5d9ff" : "1px dashed " + T.border,
                  borderRadius: 20, padding: "5px 11px", cursor: "pointer",
                  fontSize: 11, fontFamily: "'DM Sans',sans-serif",
                  color: fav.addr ? T.accent : T.muted, fontWeight: fav.addr ? 600 : 400,
                }}
              >
                <span>{fav.icon}</span><span>{fav.addr ? fav.label : "+ " + fav.label}</span>
              </div>
            );
          })}
          <div
            onClick={function() { props.onFav(null, "new"); }}
            style={{ display: "flex", alignItems: "center", gap: 4, background: T.input, border: "1px dashed " + T.border, borderRadius: 20, padding: "5px 11px", cursor: "pointer", fontSize: 11, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}
          >{t("fav_new")}</div>
        </div>

        {props.toAddr && <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          {[[(tab === "micro" && cyclingRoute ? cyclingRoute.km : km).toFixed(1) + " km", t("stat_distance")], [formatDuration(tab === "micro" ? scMins : mins), t("stat_duration")]].concat(km < MAX_URBAN_KM && tab !== "micro" ? [[trafLabel, t("stat_traffic")]] : []).map(function(item, i) {
            return (
              <div key={item[1]} style={{ flex: 1, background: T.input, borderRadius: 8, padding: "7px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: i === 2 ? trafColor : T.text, fontFamily: "'DM Sans',sans-serif" }}>{item[0]}</div>
                <div style={{ fontSize: 9, color: T.sub, marginTop: 1, fontFamily: "'DM Sans',sans-serif" }}>{item[1]}</div>
              </div>
            );
          })}
        </div>}

        {props.toAddr && km > MAX_URBAN_KM && (
          <div style={{ background: "#fff3cd", border: "1px solid #ffc107", borderRadius: 10, padding: "10px 14px", marginBottom: 12, fontSize: 13, color: "#856404", fontFamily: "'DM Sans',sans-serif" }}>
            {t("long_trip_warning").replace("{km}", km.toFixed(0)).replace("{max}", MAX_URBAN_KM)}
          </div>
        )}

        <div style={{ display: "flex", borderBottom: "1px solid " + T.border, marginLeft: -16, marginRight: -16, paddingLeft: 16 }}>
          {[["vtc", t("compare_vtc")], ["micro", t("compare_micro")], ["tout", t("filter_all")]].map(function(item) {
            return (
              <button
                key={item[0]}
                onClick={function() { setTab(item[0]); }}
                style={{ padding: "8px 14px", fontSize: 12, fontWeight: tab === item[0] ? 700 : 400, color: tab === item[0] ? T.text : T.sub, border: "none", background: "none", borderBottom: tab === item[0] ? "2px solid " + T.accent : "2px solid transparent", cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
              >{item[1]}</button>
            );
          })}
        </div>
      </div>

      <div style={{ padding: "10px 12px" }}>
        {tab === "vtc" ? (
          <div>
            {/* Sous-filtres VTC / Scooters */}
            <div style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "center" }}>
              {[["vtc",t("compare_vtc_label")],["moped",t("compare_moped_label")]].map(function(f) {
                var active = vtcSubFilter === f[0];
                return (
                  <button key={f[0]} onClick={function() { setVtcSubFilter(f[0]); }}
                    style={{ flex: 1, padding: "7px 0", borderRadius: 20, border: "none", fontWeight: 700, fontSize: 12,
                      fontFamily: "'DM Sans',sans-serif", cursor: "pointer",
                      background: active ? T.accent : T.input, color: active ? "#fff" : T.muted }}>
                    {f[1]}
                  </button>
                );
              })}
              <button onClick={function() { setShowPriceInfo(true); }}
                style={{ flexShrink: 0, width: 28, height: 28, borderRadius: 14, border: "1px solid #f0c040", background: "#fff3cd", color: "#854f0b", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
                ⓘ
              </button>
            </div>

            {/* Sélecteur passagers — uniquement pour les VTC */}
            {vtcSubFilter === "vtc" && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, background: T.input, borderRadius: 10, padding: "8px 12px" }}>
              <span style={{ fontSize: 16 }}>👥</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif", flex: 1 }}>
                {passengers === 1 ? t("compare_pax1") : passengers + " passagers"}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={function() { setPassengers(function(p) { return Math.max(1, p - 1); }); }} style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid " + T.border, background: T.card, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.text }}>−</button>
                <span style={{ fontSize: 15, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif", minWidth: 16, textAlign: "center" }}>{passengers}</span>
                <button onClick={function() { setPassengers(function(p) { return Math.min(7, p + 1); }); }} style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid " + T.border, background: T.card, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.text }}>+</button>
              </div>
            </div>
            )}

            {vtcSubFilter === "vtc" && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#fff3cd", color: "#854f0b", padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans',sans-serif", marginBottom: 10 }}>
                💡 {t("price_estimation")}
              </div>
            )}

            {showPriceInfo && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
                onClick={function() { setShowPriceInfo(false); }}>
                <div style={{ background: T.card, borderRadius: 18, padding: 20, maxWidth: 340, fontFamily: "'DM Sans',sans-serif" }}
                  onClick={function(e) { e.stopPropagation(); }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: T.text, marginBottom: 10 }}>💡 {t("price_info_title")}</div>
                  <div style={{ fontSize: 13, color: T.sub, lineHeight: 1.5, marginBottom: 10 }}>
                    {t("price_info_body1")}
                  </div>
                  <div style={{ fontSize: 13, color: T.sub, lineHeight: 1.5, marginBottom: 10 }}>
                    {t("price_info_body2")}
                  </div>
                  <div style={{ fontSize: 13, color: T.sub, lineHeight: 1.5, marginBottom: 14 }}>
                    {t("price_info_body3")}
                  </div>
                  <button onClick={function() { setShowPriceInfo(false); }}
                    style={{ width: "100%", background: T.accent, color: "#fff", border: "none", borderRadius: 10, padding: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
                    {t("price_info_ok")}
                  </button>
                </div>
              </div>
            )}
            {vtcSubFilter === "vtc" && <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {[["price_asc", t("compare_price_asc")], ["price_desc", t("compare_price_desc")]].map(function(item) {
                return (
                  <button
                    key={item[0]}
                    onClick={function() { setSort(item[0]); }}
                    style={{ padding: "5px 11px", borderRadius: 20, fontSize: 11, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", background: sort === item[0] ? T.accent : T.input, color: sort === item[0] ? "#fff" : T.sub }}
                  >{item[1]}</button>
                );
              })}
            </div>}

            {vtcSubFilter === "vtc" && surgeInfo.hasSurge && (
              <div style={{ background: "#fff3cd", border: "1px solid #ffc107", borderRadius: 12, padding: "10px 12px", marginBottom: 10, display: "flex", gap: 8 }}>
                <span style={{ fontSize: 16 }}>⚡</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#854f0b", fontFamily: "'DM Sans',sans-serif" }}>{t("surge_title")}</div>
                  <div style={{ fontSize: 11, color: "#996210", marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{surgeInfo.reasons.join(" · ")}</div>
                </div>
              </div>
            )}

            {vtcSubFilter === "moped" && (
              <div>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#fff3cd", color: "#854f0b", padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans',sans-serif", marginBottom: 10 }}>
                  💡 Prix en estimation
                </div>
                {mopedList.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "32px 20px", color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>
                    <div style={{ fontSize: 36, marginBottom: 12 }}>🛵</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 6 }}>{t("no_scooter_city")}</div>
                    <div style={{ fontSize: 12 }}>{t("yego_cities")}</div>
                  </div>
                ) : mopedList.map(function(m) {
                  return (
                    <div key={m.id} onClick={function() {
                      if (to) {
                        var maxMopedPrice = Math.max.apply(null, mopedList.map(function(x) { return x.price; }));
                        logTrip({ mode: "moped", operator: m.name, price: m.price, km: km, saved: Math.max(0, maxMopedPrice - m.price), co2: km * CO2_PAR_KM_VOITURE });
                      }
                      openMopedApp(m.id);
                    }}
                      style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, padding: "11px 13px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                      <Logo short={m.short} color={m.color} tc={m.tc} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{m.name}</div>
                        <div style={{ fontSize: 11, color: T.sub, marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{m.label}</div>
                        <div style={{ fontSize: 11, color: T.muted, marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{m.info}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        {to && m.price != null && <div style={{ fontSize: 15, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{m.price.toFixed(2)} €</div>}
                        <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{m.pMin != null ? m.pMin.toFixed(2).replace(".",",") : "—"}€/min</div>
                        <div style={{ fontSize: 9, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>sans abonnement</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {vtcSubFilter === "vtc" && !to && (
              <div style={{ textAlign: "center", padding: "32px 20px", color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>📍</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{t("compare_choose")}</div>
              </div>
            )}
            {vtcSubFilter === "vtc" && to && vtcList.length === 0 && (
              <div style={{ textAlign: "center", padding: "32px 20px", color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>😕</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 6 }}>
                  {km > MAX_URBAN_KM ? t("trip_too_long") : t("no_vtc_available")}
                </div>
                {km <= MAX_URBAN_KM && (
                  <div style={{ fontSize: 12 }}>{t("no_vtc_passengers").replace("{n}", passengers)}</div>
                )}
              </div>
            )}
            {vtcSubFilter === "vtc" && to && vtcList.map(function(v, i) {
              return (
                <div
                  key={v.id}
                  onClick={function() { props.onVehicle(v); }}
                  style={{ background: T.card, border: i === 0 ? "1.5px solid " + T.accent : "1px solid " + T.border, borderRadius: 14, padding: "11px 13px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10, cursor: "pointer", position: "relative", opacity: v.surge > 1.6 ? 0.85 : 1 }}
                >
                  {i === 0 && <div style={{ position: "absolute", top: -9, right: 12, background: T.accent, color: "#fff", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 5, fontFamily: "'DM Sans',sans-serif" }}>Meilleur prix</div>}
                  {v.surge > 1 && <div style={{ position: "absolute", top: -9, left: 12, background: v.surge >= 1.8 ? "#c0392b" : "#e67e22", color: "#fff", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 5, fontFamily: "'DM Sans',sans-serif" }}>x{v.surge.toFixed(1)}</div>}
                  <Logo short={v.short} color={v.color} tc={v.tc} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{v.name}</div>
                    {v.surge === 1 && <div style={{ marginTop: 3 }}><span style={{ background: "#e1f5ee", color: "#085041", padding: "2px 6px", borderRadius: 5, fontSize: 10, fontWeight: 700, fontFamily: "'DM Sans',sans-serif" }}>Prix standard</span></div>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {v.surge > 1 && <div style={{ fontSize: 10, color: T.muted, textDecoration: "line-through", fontFamily: "'DM Sans',sans-serif" }}>{v.basePrice.toFixed(2)} €</div>}
                    <div style={{ fontSize: 18, fontWeight: 700, color: v.surge >= 1.8 ? "#c0392b" : T.text, fontFamily: "'DM Sans',sans-serif" }}>{v.price.toFixed(2)} €</div>
                    <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>estimé</div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : tab === "micro" ? (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              {[["dist",t("compare_sort_dist")],["range",t("compare_sort_range")]].map(function(s) {
                var active = scSort === s[0];
                return (
                  <button key={s[0]} onClick={function() { setScSort(s[0]); }}
                    style={{ flex: 1, padding: "6px 0", borderRadius: 20, border: "none", fontWeight: 700, fontSize: 11,
                      fontFamily: "'DM Sans',sans-serif", cursor: "pointer",
                      background: active ? T.accent : T.input, color: active ? "#fff" : T.muted }}>
                    {s[1]}
                  </button>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {[["all",t("filter_all")],["scooter",t("filter_scooter_label")],["bike",t("filter_bike_label")],["station",t("filter_station_label")]].map(function(f) {
                return (
                  <button key={f[0]} onClick={function() { setMicroFilter(f[0]); }} style={{ padding: "5px 11px", borderRadius: 20, fontSize: 11, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", background: microFilter === f[0] ? T.accent : T.input, color: microFilter === f[0] ? "#fff" : T.sub }}>{f[1]}</button>
                );
              })}
            </div>
            {(velib.loading || gbfs.loading) && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: T.input, borderRadius: 12, marginBottom: 10, fontSize: 12, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0072b9", animation: "pulse 1s infinite" }} />
                {t("loading_realtime")}
              </div>
            )}
            {scList.slice().sort(function(a, b) {
                if (scSort === "range") {
                  // Trier par autonomie décroissante (le plus d'autonomie en premier)
                  // Les véhicules sans autonomie connue vont en dernier
                  var aRange = a.rangeKm || 0;
                  var bRange = b.rangeKm || 0;
                  if (aRange === bRange) return (a.dist || 0) - (b.dist || 0);
                  return bRange - aRange;
                }
                return (a.dist || 0) - (b.dist || 0);
              }).filter(function(s) {
              // Filtrer par catégorie
              if (microFilter !== "all") {
                var type = s.real ? s.type : (SCOOTERS[s.id] ? SCOOTERS[s.id].type : null);
                if (type !== microFilter) return false;
              }
              // Sans destination: seulement les stations réelles dans 1km
              if (!props.toAddr) {
                if (!s.real) return false;
                if (s.dist > 1000) return false;
              }
              return true;
            }).map(function(s) {
              return (
                <div key={s.id} onClick={function() {
                  if (s.operatorKey) {
                    if (to) logTrip({ mode: "micro", operator: s.name, price: null, km: km, saved: 0, co2: km * CO2_PAR_KM_VOITURE });
                    openScApp(s.operatorKey, s.rentalUris);
                  }
                }} style={{ background: T.card, border: s.real ? "1.5px solid #0072b9" : "1px solid " + T.border, borderRadius: 14, padding: "11px 13px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10, position: "relative", cursor: s.operatorKey ? "pointer" : "default" }}>
                  <Logo short={s.short} color={s.color} tc={s.tc} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: T.sub, marginTop: 3, display: "flex", alignItems: "center", gap: 6, fontFamily: "'DM Sans',sans-serif", flexWrap: "wrap" }}>
                      {s.real && <span>🚶 {s.dist != null ? (Number(s.dist) < 1000 ? Math.round(Number(s.dist)) + " m" : (Number(s.dist)/1000).toFixed(1) + " km") : "—"} {t("walk_suffix")}</span>}
                      {s.rangeKm && <span>🔋 {s.rangeKm} km</span>}
                      {s.real && s.type === "station" && s.elecDispo > 0 && <span style={{ color: "#34d186" }}>⚡ {s.elecDispo} {t("n_elec")}</span>}
                      {s.real && s.type === "station" && s.mechaDispo > 0 && <span>🚲 {s.mechaDispo} {t("n_mech")}</span>}
                      {s.real && s.stationName && <span style={{ color: T.muted, fontSize: 10 }}>{s.stationName.length > 22 ? s.stationName.slice(0,22)+"…" : s.stationName}</span>}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {props.toAddr ? (
                      <div style={{ fontSize: 15, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{s.price.toFixed(2)} €</div>
                    ) : null}
                    <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{s.real && s.type === "station" ? (s.priceLabel || (s.freeMins > 0 ? "Gratuit " + s.freeMins + "min · ~" + s.pMin + "€/min ensuite" : s.unlock > 0 ? s.unlock + "€ · " + s.pMin + "€/min" : "—")) : (s.unlock > 0 ? s.unlock + "€+" + s.pMin + "€/min" : s.pMin + "€/min")}</div>
                  </div>
                </div>
              );
            })}
            {microFilter !== "all" && !(velib.loading || gbfs.loading) && scList.filter(function(s) {
              var type = s.real ? s.type : (SCOOTERS[s.id] ? SCOOTERS[s.id].type : null);
              return type === microFilter;
            }).length === 0 && (
              <div style={{ padding: "18px 14px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{t("no_vehicle_type")}</div>
            )}
          </div>
        ) : (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              {[["price", t("tab_price")], ["time", t("tab_time")]].map(function(s) {
                var active = toutSort === s[0];
                return (
                  <button key={s[0]} onClick={function() { setToutSort(s[0]); }}
                    style={{ flex: 1, padding: "7px 0", borderRadius: 20, border: "none", fontWeight: 700, fontSize: 12,
                      fontFamily: "'DM Sans',sans-serif", cursor: "pointer",
                      background: active ? T.accent : T.input, color: active ? "#fff" : T.muted }}>
                    {s[1]}
                  </button>
                );
              })}
            </div>
            {!to ? (
              <div style={{ textAlign: "center", padding: "32px 20px", color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>📍</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{t("compare_choose")}</div>
              </div>
            ) : (function() {
              var combined = [];
              vtcList.forEach(function(v) {
                combined.push({ key: "vtc_"+v.id, catLabel: "VTC", name: v.name, short: v.short, color: v.color, tc: v.tc, price: v.price, mins: mins, onClick: function() { props.onVehicle(v); } });
              });
              scList.forEach(function(s) {
                combined.push({ key: "sc_"+s.id, catLabel: s.type === "station" ? "Vélo" : (s.type === "bike" ? "Vélo" : "Trottinette"), name: s.name, short: s.short, color: s.color, tc: s.tc, price: s.price, mins: scMins, dist: s.dist,
                  onClick: function() { if (s.operatorKey) { logTrip({ mode: "micro", operator: s.name, price: null, km: km, saved: 0, co2: km * CO2_PAR_KM_VOITURE }); openScApp(s.operatorKey, s.rentalUris); } } });
              });
              mopedList.forEach(function(m) {
                combined.push({ key: "moped_"+m.id, catLabel: "Scooter élec.", name: m.name, short: m.short, color: m.color, tc: m.tc, price: m.price, mins: mins,
                  onClick: function() { if (to) { logTrip({ mode: "moped", operator: m.name, price: m.price, km: km, saved: 0, co2: km * CO2_PAR_KM_VOITURE }); } openMopedApp(m.id); } });
              });
              combined.sort(function(a, b) { return toutSort === "time" ? a.mins - b.mins : a.price - b.price; });
              var seenKeys = {};
              combined = combined.filter(function(item) {
                var key = item.catLabel + "_" + (item.price != null ? item.price.toFixed(2) : "0");
                if (seenKeys[key]) return false;
                seenKeys[key] = true;
                return true;
              });
              if (combined.length === 0) {
                return (
                  <div style={{ textAlign: "center", padding: "32px 20px", color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>
                    <div style={{ fontSize: 36, marginBottom: 12 }}>😕</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 6 }}>Aucune option disponible</div>
                  </div>
                );
              }
              return combined.map(function(item, i) {
                return (
                  <div key={item.key} onClick={item.onClick}
                    style={{ background: T.card, border: i === 0 ? "1.5px solid " + T.accent : "1px solid " + T.border, borderRadius: 14, padding: "11px 13px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10, cursor: "pointer", position: "relative" }}>
                    {i === 0 && <div style={{ position: "absolute", top: -9, right: 12, background: T.accent, color: "#fff", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 5, fontFamily: "'DM Sans',sans-serif" }}>{toutSort === "time" ? "Le + rapide" : "Meilleur prix"}</div>}
                    <Logo short={item.short} color={item.color} tc={item.tc} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{item.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3, flexWrap: "wrap" }}>
                        <span style={{ background: T.input, color: T.sub, padding: "1px 6px", borderRadius: 4, fontSize: 10, fontWeight: 700, fontFamily: "'DM Sans',sans-serif" }}>{item.catLabel}</span>
                        {item.dist != null && <span style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>🚶 {item.dist < 1000 ? Math.round(item.dist)+"m" : (item.dist/1000).toFixed(1)+"km"}</span>}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{item.price.toFixed(2)} €</div>
                      <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{item.mins} min</div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Map Mapbox ─────────────────────────────────────────────────────────────

function OpFilterPanel(props) {
  var T = props.T;
  var hiddenOps = props.hiddenOps;
  // Opérateurs connus avec leurs couleurs
  var KNOWN_OPS = [
    { name: "Lime",    color: "#00c853" },
    { name: "Dott",    color: "#ff4a17" },
    { name: "Voi",     color: "#ff3366" },
    { name: "Bird",    color: "#111111" },
    { name: "Pony",    color: "#f5a623" },
    { name: "EcoVelo", color: "#2d9e47" },
  ];
  return (
    <div style={{ background: T.card, padding: "8px 12px", borderTop: "1px solid " + T.border, display: "flex", flexWrap: "wrap", gap: 8 }}>
      {KNOWN_OPS.map(function(op) {
        var hidden = hiddenOps[op.name];
        return (
          <button key={op.name} onClick={function() {
            var next = Object.assign({}, hiddenOps);
            if (next[op.name]) delete next[op.name]; else next[op.name] = true;
            props.setHiddenOps(next);
            props.setRedrawTick(function(t) { return t + 1; });
          }}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 20,
              border: "2px solid " + op.color,
              background: hidden ? "transparent" : op.color,
              color: hidden ? op.color : "#fff",
              fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
            {hidden ? "○" : "✓"} {op.name}
          </button>
        );
      })}
    </div>
  );
}

function MapView(props) {
  var T = props.T;
  var mapRef     = useRef(null);
  var mapboxRef  = useRef(null);
  var markersRef = useRef([]);
  var stationMarkersRef = useRef([]);
  var [ready,    setReady]    = useState(false);
  var [noToken,  setNoToken]  = useState(false);
  var [filter,    setFilter]    = useState("rien");
  var [subFilter, setSubFilter] = useState(null);
  var [showOpFilter, setShowOpFilter] = useState(false); // panneau filtre opérateurs
  var [hiddenOps, setHiddenOps] = useState({}); // {lime: true} = caché
  var [selected, setSelected] = useState(null);
  var [selectedVehicle, setSelectedVehicle] = useState(null);
  var [selectedStation, setSelectedStation] = useState(null);
  var [redrawTick, setRedrawTick] = useState(0);
  var [mapStations, setMapStations] = useState([]);
  var posRef = useRef(props.fromAddr || { lat: 48.8566, lng: 2.3522 });
  var filterRef         = useRef("rien"); // doit correspondre à useState("rien")
  var subFilterRef      = useRef(null);
  var selectedRef       = useRef(null);
  var selectedVehicleIdRef    = useRef(null);
  var toAddrRef   = useRef(props.toAddr);   // toujours à jour même dans les closures async
  var fromAddrRef = useRef(props.fromAddr); // idem

  // Sync refs avec les props
  useEffect(function() { toAddrRef.current = props.toAddr; }, [props.toAddr]);
  useEffect(function() { fromAddrRef.current = props.fromAddr; }, [props.fromAddr]);
  var selectedStationMarkerRef = useRef(null); // élément DOM du dernier marqueur station cliqué
  // Lancement : tout le monde voit les données sans destination obligatoire
  var canSeeData = true;
  var radius = props.searchRadius || 800;
  var gbfs = useGBFS(canSeeData && props.fromAddr ? props.fromAddr.lat : null, canSeeData && props.fromAddr ? props.fromAddr.lng : null, radius);

  var km = 5.2;

  function addMarkers(map, currentFilter, currentSubFilter) {
    var mapboxgl = window.mapboxgl;
    markersRef.current.forEach(function(m) { m.remove(); });
    markersRef.current = [];
    var currentHiddenOps = hiddenOps;

    // Détermine si un type de véhicule doit s'afficher selon le filtre actif
    function isVisible(type) {
      if (currentFilter === "rien") return false; // rien = pas de marqueurs
      if (currentFilter === "tous") return true;
      if (currentFilter === "vehicules") {
        if (!currentSubFilter) return type === "moped";
        if (currentSubFilter === "vtc") return type === "vtc";
        if (currentSubFilter === "moped") return type === "moped";
      }
      if (currentFilter === "micro") {
        if (!currentSubFilter) return type === "scooter" || type === "bike" || type === "station";
        return type === currentSubFilter;
      }
      return false;
    }

    // Centre = adresse de départ
    var baseLat = props.fromAddr ? props.fromAddr.lat : 48.8809;
    var baseLng = props.fromAddr ? props.fromAddr.lng : 2.3553;

    // Vraies trottinettes/vélos (Lime, Dott, Bird, Voi) — positions GPS réelles via le proxy GBFS
    // Regroupées en clusters si elles sont visuellement proches à l'écran (recalculé au zoom)
    var scPoints = [];
    Object.keys(gbfs.vehicles).forEach(function(operatorKey) {
      gbfs.vehicles[operatorKey].forEach(function(veh) {
        var scId = operatorKey === "lime" ? (veh.isBike ? "lime_bk" : "lime_sc") : operatorKey === "pony" ? (veh.isBike ? "pony_bk" : "pony_sc") : operatorKey === "dott" ? (veh.isBike ? "dott_bk" : "dott_sc") : operatorKey === "ecovelo" ? (veh.isBike ? "ecovelo_bk" : "ecovelo_sc") : operatorKey;
        var s = SCOOTERS[scId];
        if (!s) return;
        if (!isVisible(s.type)) return;
        // Filtrer selon les opérateurs masqués
        if (currentHiddenOps[s.name]) return;
        scPoints.push({ scId: scId, s: s, veh: veh });
      });
    });

    // Regroupe les points à moins de 40px les uns des autres, mais UNIQUEMENT au sein d'une même marque
    // (deux opérateurs différents proches restent toujours deux vignettes distinctes)
    var CLUSTER_RADIUS_PX = 40;
    var clusters = [];
    var byOperator = {};
    scPoints.forEach(function(p) {
      if (!byOperator[p.scId]) byOperator[p.scId] = [];
      byOperator[p.scId].push(p);
    });

    Object.keys(byOperator).forEach(function(scId) {
      var points = byOperator[scId];
      var used = new Array(points.length).fill(false);
      points.forEach(function(p, i) {
        if (used[i]) return;
        var pxA = map.project([p.veh.lng, p.veh.lat]);
        var group = [p];
        used[i] = true;
        points.forEach(function(q, j) {
          if (used[j] || j === i) return;
          var pxB = map.project([q.veh.lng, q.veh.lat]);
          var dx = pxA.x - pxB.x, dy = pxA.y - pxB.y;
          if (Math.sqrt(dx * dx + dy * dy) < CLUSTER_RADIUS_PX) {
            group.push(q);
            used[j] = true;
          }
        });
        clusters.push(group);
      });
    });

    clusters.forEach(function(group) {
      var avgLng = group.reduce(function(sum, p) { return sum + p.veh.lng; }, 0) / group.length;
      var avgLat = group.reduce(function(sum, p) { return sum + p.veh.lat; }, 0) / group.length;

      var el = document.createElement("div");
      el.style.cssText = "display:inline-block;";
      var inner = document.createElement("div");

      if (group.length === 1) {
        var p = group[0];
        var isSelected = selectedVehicleIdRef.current !== null && selectedVehicleIdRef.current === p.veh.id;
        var bg = isSelected ? "#aaa" : p.s.color;
        var tc = isSelected ? "#fff" : p.s.tc;
        inner.style.cssText = "background:" + bg + ";color:" + tc + ";padding:3px 8px;border-radius:12px;font-size:11px;font-weight:700;font-family:'DM Sans',sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.15);";
        inner.textContent = (p.s.type === "bike" ? "🚲 " : "🛴 ") + p.s.name;
        inner.onclick = function(e) {
          e.stopPropagation();
          var wasSameVehicle = selectedVehicleIdRef.current === p.veh.id;
          setSelected(wasSameVehicle ? null : p.scId);
          setSelectedVehicle(wasSameVehicle ? null : p.veh);
          selectedVehicleIdRef.current = wasSameVehicle ? null : p.veh.id;
          setRedrawTick(function(t) { return t + 1; });
        };
      } else {
        // Cluster — vérifier si le véhicule sélectionné est dans ce groupe
        var containsSelected = selectedVehicleIdRef.current !== null &&
          group.some(function(p) { return p.veh.id === selectedVehicleIdRef.current; });

        // Regrouper par opérateur pour montrer une couleur par opérateur
        var opsSeen = {};
        group.forEach(function(p) { if (!opsSeen[p.scId]) opsSeen[p.scId] = p.s; });
        var uniqueOps = Object.values(opsSeen);

        if (uniqueOps.length > 1) {
          // Multi-opérateurs : afficher un petit badge par couleur
          inner.style.cssText = "display:flex;gap:3px;align-items:center;cursor:pointer;";
          uniqueOps.slice(0, 4).forEach(function(s) {
            var dot = document.createElement("div");
            var bg = containsSelected ? "#aaa" : s.color;
            dot.style.cssText = "width:10px;height:10px;border-radius:50%;background:" + bg + ";border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.2);flex-shrink:0;";
            inner.appendChild(dot);
          });
          if (group.length > 1) {
            var cnt = document.createElement("span");
            cnt.style.cssText = "font-size:10px;font-weight:800;color:#1a1a2e;font-family:'DM Sans',sans-serif;margin-left:2px;";
            cnt.textContent = "×" + group.length;
            inner.appendChild(cnt);
          }
        } else {
          var topS = group[0].s;
          var clusterBg = containsSelected ? "#aaa" : topS.color;
          var clusterTc = containsSelected ? "#fff" : topS.tc;
          inner.style.cssText = "background:" + clusterBg + ";color:" + clusterTc + ";padding:4px 10px;border-radius:14px;font-size:12px;font-weight:800;font-family:'DM Sans',sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25);border:2px solid #fff;";
          inner.textContent = (topS.type === "bike" ? "🚲 " : "🛴 ") + topS.name + " ×" + group.length;
        }
        inner.onclick = function(e) {
          e.stopPropagation();
          map.easeTo({ center: [avgLng, avgLat], zoom: map.getZoom() + 2, duration: 400 });
        };
      }

      el.appendChild(inner);
      var marker = new mapboxgl.Marker({ element: el, anchor: "center" })
        .setLngLat([avgLng, avgLat])
        .addTo(map);
      marker.getElement().style.zIndex = "1";
      markersRef.current.push(marker);
    });
  }

  // 1. Load Mapbox GL JS
  useEffect(function() {
    if (MAPBOX_TOKEN === "COLLE_TON_TOKEN_ICI") { setNoToken(true); return; }
    if (window.mapboxgl) { setReady(true); return; }

    var css = document.createElement("link");
    css.rel  = "stylesheet";
    css.href = "https://cdn.jsdelivr.net/npm/mapbox-gl@2.15.0/dist/mapbox-gl.css";
    document.head.appendChild(css);

    var script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mapbox-gl@2.15.0/dist/mapbox-gl.js";
    script.onload = function() { setReady(true); };
    document.head.appendChild(script);
  }, []);

  // Charge les marqueurs de stations selon la position
  function loadStationMarkers(map, pos, mapboxgl) {
    // Ne charger les stations que si destination tapée OU Premium
    if (!canSeeData) {
      stationMarkersRef.current.forEach(function(m) { m.remove(); });
      stationMarkersRef.current = [];
      return;
    }
    if (!map || !pos) return;

    // Retirer les anciens marqueurs de stations avant d'en recréer (sinon ils s'accumulent pour toujours)
    stationMarkersRef.current.forEach(function(m) { m.remove(); });
    stationMarkersRef.current = [];

    // Respecter le filtre : stations visibles uniquement dans Micromobilité (sans sous-filtre ou avec sous-filtre "station")
    var f = filterRef.current, sf = subFilterRef.current;
    if (f === "rien" || (f !== "tous" && f !== "micro")) return;
    if (f === "micro" && sf && sf !== "station") return;

    var lat = pos.lat, lng = pos.lng;
    var isInParis = lat > 48.7 && lat < 49.0 && lng > 2.1 && lng < 2.6;

    // Vélib' Paris
    if (isInParis) {
      fetch(
        "https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/velib-disponibilite-en-temps-reel/records" +
        "?limit=8&where=distance(coordonnees_geo%2C%20geom%27POINT(" + lng + "%20" + lat + ")%27%2C%201000m)" +
        "&order_by=distance(coordonnees_geo%2C%20geom%27POINT(" + lng + "%20" + lat + ")%27)"
      )
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (!data.results || !map) return;
        var newStations = data.results.filter(function(s) {
          return s.coordonnees_geo && s.is_installed === "OUI" && s.is_renting === "OUI" && s.numbikesavailable > 0;
        }).map(function(s) {
          return { id: s.stationcode, name: s.name, total: s.numbikesavailable, elec: s.ebike || 0, lat: s.coordonnees_geo.lat, lng: s.coordonnees_geo.lon, dist: distMeters(lat, lng, s.coordonnees_geo.lat, s.coordonnees_geo.lon) };
        });
        setMapStations(newStations);
        data.results.forEach(function(s) {
          if (!s.coordonnees_geo) return;
          if (s.is_installed !== "OUI" || s.is_renting !== "OUI") return;
          if (!s.numbikesavailable || s.numbikesavailable === 0) return;
          var el = document.createElement("div");
          el.style.cssText = "display:inline-block;";
          var inner = document.createElement("div");
          inner.style.cssText = "background:#0072b9;color:white;padding:3px 7px;border-radius:10px;font-size:10px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.2);white-space:nowrap;";
          inner.textContent = "🚲 " + s.numbikesavailable;
          (function(station) {
            var stDist = distMeters(lat, lng, station.coordonnees_geo.lat, station.coordonnees_geo.lon);
            inner.onclick = function(e) { e.stopPropagation(); if (selectedStationMarkerRef.current) { selectedStationMarkerRef.current.style.opacity = '1'; selectedStationMarkerRef.current.style.filter = ''; } selectedStationMarkerRef.current = inner; inner.style.opacity = '0.5'; inner.style.filter = 'grayscale(80%)'; setSelectedStation({ name: station.name, dist: stDist, avail: station.numbikesavailable, elec: station.ebike || 0, city: { service: "Vélib'", color: "#0072b9", pMin: 0.17, freeMins: 45, cityId: "paris" } }); };
          })(s);
          el.appendChild(inner);
          var velibMarker = new mapboxgl.Marker({ element: el, anchor: "center" })
            .setLngLat([s.coordonnees_geo.lon, s.coordonnees_geo.lat])
            .addTo(map);
          stationMarkersRef.current.push(velibMarker);
        });
      })
      .catch(function(e) {
 });
    }

    // JCDecaux autres villes
    if (JCDECAUX_KEY && JCDECAUX_KEY !== "COLLE_TA_CLE_JCDECAUX") {
      var cityId2 = detectCity(lat, lng);
      var city2 = cityId2 ? JCDECAUX_CITIES[cityId2] : null;
      if (city2) {
        fetch(
          "https://api.jcdecaux.com/vls/v1/stations?contract=" + city2.contract +
          "&apiKey=" + JCDECAUX_KEY
        )
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (!Array.isArray(data) || !map) return;
          data.filter(function(s) {
            return s.status === "OPEN" && s.available_bikes > 0 &&
              distMeters(lat, lng, s.position.lat, s.position.lng) < 5000
          }).sort(function(a, b) { return distMeters(lat, lng, a.position.lat, a.position.lng) - distMeters(lat, lng, b.position.lat, b.position.lng); })
          .forEach(function(s) {
            var dM = distMeters(lat, lng, s.position.lat, s.position.lng);
            var el = document.createElement("div");
            el.style.cssText = "display:inline-block;";
            var inner = document.createElement("div");
            inner.style.cssText = "background:" + city2.color + ";color:white;padding:3px 7px;border-radius:10px;font-size:10px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.2);white-space:nowrap;";
            inner.textContent = "🚲 " + s.available_bikes;
            (function(station, dist) {
              inner.onclick = function(e) { e.stopPropagation(); if (selectedStationMarkerRef.current) { selectedStationMarkerRef.current.style.opacity = '1'; selectedStationMarkerRef.current.style.filter = ''; } selectedStationMarkerRef.current = inner; inner.style.opacity = '0.5'; inner.style.filter = 'grayscale(80%)'; setSelectedStation({ name: station.name, dist: dist, avail: station.available_bikes, city: city2, lat: station.position.lat, lon: station.position.lng }); };
            })(s, dM);
            el.appendChild(inner);
            var jcdMarker = new mapboxgl.Marker({ element: el, anchor: "center" })
              .setLngLat([s.position.lng, s.position.lat])
              .addTo(map);
            stationMarkersRef.current.push(jcdMarker);
          });
        })
        .catch(function() {});
      }
    }

    // Marseille — "Le vélo" via Fifteen (JCDecaux a perdu le contrat en 2023)
    var cityIdF = detectCity(lat, lng);
    var cityF = cityIdF ? FIFTEEN_CITIES[cityIdF] : null;
    if (cityF) {
      Promise.all([
        fetch(GBFS_PROXY + encodeURIComponent(fifteenUrl(cityF, "station_information.json"))).then(function(r) { return r.json(); }),
        fetch(GBFS_PROXY + encodeURIComponent(fifteenUrl(cityF, "station_status.json"))).then(function(r) { return r.json(); }),
      ]).then(function(results) {
        if (!map) return;
        var info = results[0].data.stations;
        var status = results[1].data.stations;
        var statusById = {};
        status.forEach(function(s) { statusById[s.station_id] = s; });

        info.filter(function(s) {
          return distMeters(lat, lng, s.lat, s.lon) < 5000
        }).sort(function(a, b) { return distMeters(lat, lng, a.lat, a.lon) - distMeters(lat, lng, b.lat, b.lon); })
        .forEach(function(s) {
          var st = statusById[s.station_id] || {};
          var avail = st.num_bikes_available || 0;
          if (avail === 0) return;
          var dM = distMeters(lat, lng, s.lat, s.lon);
          var el = document.createElement("div");
          el.style.cssText = "display:inline-block;";
          var inner = document.createElement("div");
          inner.style.cssText = "background:" + cityF.color + ";color:white;padding:3px 7px;border-radius:10px;font-size:10px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.2);white-space:nowrap;";
          inner.textContent = "🚲 " + avail;
          (function(station, dist, avail, city) {
            inner.onclick = function(e) { e.stopPropagation(); if (selectedStationMarkerRef.current) { selectedStationMarkerRef.current.style.opacity = '1'; selectedStationMarkerRef.current.style.filter = ''; } selectedStationMarkerRef.current = inner; inner.style.opacity = '0.5'; inner.style.filter = 'grayscale(80%)'; setSelectedStation({ name: station.name, dist: dist, avail: avail, city: city, lat: station.lat, lon: station.lon }); };
          })(s, dM, avail, cityF);
          el.appendChild(inner);
          var fifteenMarker = new mapboxgl.Marker({ element: el, anchor: "center" })
            .setLngLat([s.lon, s.lat])
            .addTo(map);
          stationMarkersRef.current.push(fifteenMarker);
        });
      }).catch(function() {});
    }

    // Bordeaux — "Le Vélo par TBM" via le portail OpenData de Bordeaux Métropole
    var cityIdM = detectCity(lat, lng);
    var cityM = cityIdM ? MECATRAN_CITIES[cityIdM] : null;
    if (cityM) {
      var urlM = "https://opendata.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/ci_vcub_p/records" +
        "?limit=10" +
        "&where=distance(geo_point_2d%2C%20geom%27POINT(" + lng + "%20" + lat + ")%27%2C%201000m)" +
        "&order_by=distance(geo_point_2d%2C%20geom%27POINT(" + lng + "%20" + lat + ")%27)";

      fetch(urlM).then(function(r) { return r.json(); })
        .then(function(data) {
          if (!data.results || !map) return;
          data.results.filter(function(s) {
            return s.etat === "CONNECTEE" && (s.nbvelos || 0) > 0 && s.geo_point_2d;
          }).slice(0, 8).forEach(function(s) {
            var coords = s.geo_point_2d;
            var el = document.createElement("div");
            el.style.cssText = "display:inline-block;";
            var inner = document.createElement("div");
            inner.style.cssText = "background:" + cityM.color + ";color:white;padding:3px 7px;border-radius:10px;font-size:10px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.2);white-space:nowrap;";
            inner.textContent = "🚲 " + s.nbvelos;
            el.appendChild(inner);

            (function(station, c) {
              var distM = distMeters(lat, lng, c.lat, c.lon);
              inner.onclick = function(e) { e.stopPropagation(); if (selectedStationMarkerRef.current) { selectedStationMarkerRef.current.style.opacity = '1'; selectedStationMarkerRef.current.style.filter = ''; } selectedStationMarkerRef.current = inner; inner.style.opacity = '0.5'; inner.style.filter = 'grayscale(80%)'; setSelectedStation({ name: station.nom, dist: distM, avail: station.nbvelos, elec: station.nbelec || 0, city: cityM }); };
            })(s, coords);

            var mecatranMarker = new mapboxgl.Marker({ element: el, anchor: "center" })
              .setLngLat([coords.lon, coords.lat])
              .addTo(map);
            stationMarkersRef.current.push(mecatranMarker);
          });
        }).catch(function() {});
    }

    // Systèmes de vélos en station GBFS génériques (Lyon Vélo'v etc.)
    var cityIdG = detectCity(lat, lng);
    var cityG = cityIdG ? GBFS_STATION_CITIES[cityIdG] : null;
    if (cityG) {
      gbfsGet(cityG, cityG.url).then(function(r) { return r.json(); })
        .then(function(discovery) {
          var feeds = discovery.data && (discovery.data.feeds ? discovery.data : (discovery.data.fr || discovery.data.en || Object.values(discovery.data)[0]));
          var feedList = feeds ? feeds.feeds : null;
          if (!feedList) return;
          var infoFeed   = feedList.filter(function(f) { return f.name === "station_information"; })[0];
          var statusFeed = feedList.filter(function(f) { return f.name === "station_status"; })[0];
          if (!infoFeed || !statusFeed) return;
          return Promise.all([
            gbfsGet(cityG, infoFeed.url).then(function(r) { return r.json(); }),
            gbfsGet(cityG, statusFeed.url).then(function(r) { return r.json(); }),
          ]);
        }).then(function(results) {
          if (!results || !map) return;
          var info = results[0].data.stations;
          var status = results[1].data.stations;
          var statusById = {};
          status.forEach(function(s) { statusById[s.station_id] = s; });
          var nearbyGbfsSt = [];
          info.filter(function(s) { return distMeters(lat, lng, s.lat, s.lon) < 5000 })
            .sort(function(a, b) { return distMeters(lat, lng, a.lat, a.lon) - distMeters(lat, lng, b.lat, b.lon); })
            .forEach(function(s) {
              var st = statusById[s.station_id] || {};
              var avail = st.num_bikes_available || 0;
              if (avail === 0) return;
              var dM = distMeters(lat, lng, s.lat, s.lon);
              // Alimenter le panneau "Véhicules proches" avec les stations de la ville
              nearbyGbfsSt.push({ id: s.station_id, name: s.name, total: avail, elec: 0, lat: s.lat, lng: s.lon, dist: dM, city: cityG });
              var el = document.createElement("div");
              el.style.cssText = "display:inline-block;";
              var inner = document.createElement("div");
              inner.style.cssText = "background:" + cityG.color + ";color:white;padding:3px 7px;border-radius:10px;font-size:10px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.2);white-space:nowrap;";
              inner.textContent = "🚲 " + avail;
              (function(station, dist) {
                inner.onclick = function(e) { e.stopPropagation(); if (selectedStationMarkerRef.current) { selectedStationMarkerRef.current.style.opacity = '1'; selectedStationMarkerRef.current.style.filter = ''; } selectedStationMarkerRef.current = inner; inner.style.opacity = '0.5'; inner.style.filter = 'grayscale(80%)'; setSelectedStation({ name: station.name, dist: dist, avail: avail, city: cityG }); };
              })(s, dM);
              el.appendChild(inner);
              var gbfsStMarker = new mapboxgl.Marker({ element: el, anchor: "center" })
                .setLngLat([s.lon, s.lat]).addTo(map);
              stationMarkersRef.current.push(gbfsStMarker);
            });
          if (nearbyGbfsSt.length > 0) setMapStations(nearbyGbfsSt);
        }).catch(function() {});
    }
  }

  // drawRoute — met à jour l'itinéraire sur la carte
  // Retire le tracé piéton de la carte — sinon il reste affiché indéfiniment vers
  // le dernier véhicule cliqué, même après fermeture du panneau ou re-clustering.
  function clearWalkingRoute() {
    var map = mapboxRef.current;
    if (!map) return;
    try { if (map.getLayer("walking-route")) map.removeLayer("walking-route"); } catch(e) {}
    try { if (map.getSource("walking-route")) map.removeSource("walking-route"); } catch(e) {}
    // Ne pas effacer walking-route-rien si le filtre est "rien" — il doit persister
    if (filterRef.current !== "rien") {
      try { if (map.getLayer("walking-route-rien")) map.removeLayer("walking-route-rien"); } catch(e) {}
      try { if (map.getSource("walking-route-rien")) map.removeSource("walking-route-rien"); } catch(e) {}
    }
  }

  function drawRoute(map, fromLng, fromLat, toLng, toLat, onDrawn) {
    var mapboxgl = window.mapboxgl;
    fetch(
      "https://api.mapbox.com/directions/v5/mapbox/driving-traffic/" +
      fromLng + "," + fromLat + ";" + toLng + "," + toLat +
      "?geometries=geojson&overview=full&access_token=" + MAPBOX_TOKEN
    )
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (!data.routes || !data.routes[0]) return;
      var geom = data.routes[0].geometry;
      if (map.getSource("route")) {
        map.getSource("route").setData({ type: "Feature", geometry: geom });
      } else {
        map.addSource("route", { type: "geojson", data: { type: "Feature", geometry: geom } });
        map.addLayer({ id: "route-bg",   type: "line", source: "route", paint: { "line-color": "#fff",    "line-width": 8,  "line-opacity": .9 } });
        map.addLayer({ id: "route-line", type: "line", source: "route", paint: { "line-color": "#1a1a2e", "line-width": 3.5,"line-opacity": .75 } });
      }
      // Callback immédiatement après que les layers sont ajoutés
      if (onDrawn) onDrawn();
      try {
        var bounds = new mapboxgl.LngLatBounds();
        geom.coordinates.forEach(function(c) { bounds.extend(c); });
        map.fitBounds(bounds, { padding: 60 });
      } catch(e) {}
    })
    .catch(function() {});
  }

  // 2. Init map
  useEffect(function() {
    if (!ready || !mapRef.current || mapboxRef.current) return;
    var mapboxgl = window.mapboxgl;
    mapboxgl.accessToken = MAPBOX_TOKEN;

    var fa0 = props.fromAddr || { lat: 43.2965, lng: 5.3698 };
    var map = new mapboxgl.Map({
      container:   mapRef.current,
      style:       "mapbox://styles/mapbox/light-v11",
      center:      [fa0.lng, fa0.lat],
      zoom:        14,
      interactive: true,
      attributionControl: false,
    });

    map.on("load", function() {
      // Marqueur utilisateur — toujours au-dessus des véhicules (z-index élevé)
      var userEl = document.createElement("div");
      userEl.style.cssText = "width:14px;height:14px;border-radius:50%;background:#34d186;border:3px solid white;box-shadow:0 0 0 8px rgba(52,209,134,.15)";
      var userMarker = new mapboxgl.Marker({ element: userEl }).setLngLat([props.fromAddr ? props.fromAddr.lng : 2.3553, props.fromAddr ? props.fromAddr.lat : 48.8809]).addTo(map);
      userMarker.getElement().style.zIndex = "999";
      mapboxRef.userMarker = userMarker;

      // Marqueur destination
      mapboxRef.current = map;

      // Marqueur destination + itinéraire si destination déjà définie au montage
      // Utilise les refs pour éviter les closures stales (props figés au moment de map.on("load"))
      var toAddrNow   = toAddrRef.current;
      var fromAddrNow = fromAddrRef.current;
      if (toAddrNow && fromAddrNow) {
        var destEl = document.createElement("div");
        destEl.style.cssText = "width:14px;height:14px;border-radius:50%;background:#1a1a2e;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.3)";
        var destMarker = new mapboxgl.Marker({ element: destEl }).setLngLat([toAddrNow.lng, toAddrNow.lat]).addTo(map);
        destMarker.getElement().style.zIndex = "999";
        mapboxRef.destMarker = destMarker;
        var initFilter = filterRef.current;
        if (initFilter === "rien") {
          drawRoute(map, fromAddrNow.lng, fromAddrNow.lat, toAddrNow.lng, toAddrNow.lat, function() {
            fetch("https://api.mapbox.com/directions/v5/mapbox/walking/" +
              fromAddrNow.lng + "," + fromAddrNow.lat + ";" + toAddrNow.lng + "," + toAddrNow.lat +
              "?geometries=geojson&access_token=" + MAPBOX_TOKEN)
            .then(function(r) { return r.json(); })
            .then(function(d) {
              if (!d.routes || !d.routes[0]) return;
              try {
                map.addSource("walking-route-rien", { type: "geojson", data: d.routes[0].geometry });
                map.addLayer({ id: "walking-route-rien", type: "line", source: "walking-route-rien",
                  paint: { "line-color": "#00b341", "line-width": 4, "line-dasharray": [1, 1.5], "line-opacity": 0.95 }
                });
              } catch(e) {}
            }).catch(function() {});
          });
        } else if (initFilter === "vehicules") {
          drawRoute(map, fromAddrNow.lng, fromAddrNow.lat, toAddrNow.lng, toAddrNow.lat);
        }
      }

      addMarkers(map, "tous");

      // Charger les stations au chargement initial
      // Utiliser posRef pour avoir la position la plus récente
      setTimeout(function() { loadStationMarkers(map, posRef.current, window.mapboxgl); }, 1000);
    });

    return function() {
      if (mapboxRef.current) { mapboxRef.current.remove(); mapboxRef.current = null; }
    };
  }, [ready]);


  // Toujours garder posRef à jour
  useEffect(function() {
    if (props.fromAddr) posRef.current = props.fromAddr;
  }, [props.fromAddr]);

  // Recharger les stations quand la position change
  useEffect(function() {
    if (!props.fromAddr) return;
    // Attendre que la carte soit prête
    var attempts = 0;
    var interval = setInterval(function() {
      attempts++;
      if (mapboxRef.current && window.mapboxgl) {
        loadStationMarkers(mapboxRef.current, props.fromAddr, window.mapboxgl);
        clearInterval(interval);
      }
      if (attempts > 20) clearInterval(interval); // timeout après 10s
    }, 500);
    return function() { clearInterval(interval); };
  }, [props.fromAddr]);

  // Mettre à jour l'itinéraire + marqueurs quand les adresses changent
  useEffect(function() {
    var fa = props.fromAddr || { lat: 48.8809, lng: 2.3553 };
    if (!mapboxRef.current) return;
    if (mapboxRef.userMarker) mapboxRef.userMarker.setLngLat([fa.lng, fa.lat]);
    // Recentrer la carte sur la nouvelle position si pas de destination
    if (!props.toAddr) { mapboxRef.current.flyTo({ center: [fa.lng, fa.lat], zoom: 14, duration: 1000 }); }
    if (props.toAddr) {
      if (mapboxRef.destMarker) {
        mapboxRef.destMarker.setLngLat([props.toAddr.lng, props.toAddr.lat]);
      } else {
        var mapboxgl = window.mapboxgl;
        var dEl = document.createElement("div");
        dEl.style.cssText = "width:14px;height:14px;border-radius:50%;background:#1a1a2e;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.3)";
        var destMarkerNew = new mapboxgl.Marker({ element: dEl }).setLngLat([props.toAddr.lng, props.toAddr.lat]).addTo(mapboxRef.current);
        destMarkerNew.getElement().style.zIndex = "999";
        destMarkerNew.getElement().parentElement && (destMarkerNew.getElement().parentElement.style.zIndex = "999");
        mapboxRef.destMarker = destMarkerNew;
      }
      // Tracer les itinéraires selon le filtre actuel (filterRef pour éviter closure stale)
      var currentFilter = filterRef.current;
      if (currentFilter === "vehicules") {
        drawRoute(mapboxRef.current, fa.lng, fa.lat, props.toAddr.lng, props.toAddr.lat);
      } else if (currentFilter === "rien") {
        var walkFrom = fa, walkTo = props.toAddr;
        drawRoute(mapboxRef.current, fa.lng, fa.lat, props.toAddr.lng, props.toAddr.lat, function() {
          fetch("https://api.mapbox.com/directions/v5/mapbox/walking/" +
            walkFrom.lng + "," + walkFrom.lat + ";" + walkTo.lng + "," + walkTo.lat +
            "?geometries=geojson&access_token=" + MAPBOX_TOKEN)
          .then(function(r) { return r.json(); })
          .then(function(d) {
            if (!d.routes || !d.routes[0]) return;
            var map = mapboxRef.current;
            if (!map) return;
            var geom = d.routes[0].geometry;
            try {
              if (map.getSource("walking-route-rien")) {
                  map.getSource("walking-route-rien").setData(geom);
              } else {
                  map.addSource("walking-route-rien", { type: "geojson", data: geom });
                map.addLayer({ id: "walking-route-rien", type: "line", source: "walking-route-rien",
                  paint: { "line-color": "#00b341", "line-width": 4, "line-dasharray": [1, 1.5], "line-opacity": 0.95 }
                });
              }
            } catch(e) {}
          }).catch(function() {});
        });
      } else {
        // Micro-mobilité ou autre : pas de tracé voiture, effacer si existant
        clearWalkingRoute();
        try { if (mapboxRef.current.getLayer("route-bg"))   mapboxRef.current.removeLayer("route-bg");   } catch(e) {}
        try { if (mapboxRef.current.getLayer("route-line")) mapboxRef.current.removeLayer("route-line"); } catch(e) {}
        try { if (mapboxRef.current.getSource("route"))     mapboxRef.current.removeSource("route");     } catch(e) {}
      }
    }
    // Repositionner les véhicules autour du nouveau départ
    addMarkers(mapboxRef.current, filter);
  }, [props.fromAddr, props.toAddr]);

  // Update markers when filter or subFilter changes
  useEffect(function() {
    filterRef.current = filter;
    subFilterRef.current = subFilter;
    if (!mapboxRef.current) return;
    // Ne pas effacer les tracés si on reste sur "rien"
    if (filter !== "rien") clearWalkingRoute();
    // Effacer le tracé voiture si on passe en micro-mobilité
    if (filter === "micro") {
      try { if (mapboxRef.current.getLayer("route-bg"))   mapboxRef.current.removeLayer("route-bg");   } catch(e) {}
      try { if (mapboxRef.current.getLayer("route-line")) mapboxRef.current.removeLayer("route-line"); } catch(e) {}
      try { if (mapboxRef.current.getSource("route"))     mapboxRef.current.removeSource("route");     } catch(e) {}
    }
    // Redessiner le tracé piéton si on revient sur "rien" avec une destination
    if (filter === "rien" && toAddrRef.current && fromAddrRef.current) {
      var fa = fromAddrRef.current;
      var ta = toAddrRef.current;
      // Vérifier si le tracé piéton existe déjà
      var map = mapboxRef.current;
      if (!map.getSource("walking-route-rien")) {
        fetch("https://api.mapbox.com/directions/v5/mapbox/walking/" +
          fa.lng + "," + fa.lat + ";" + ta.lng + "," + ta.lat +
          "?geometries=geojson&access_token=" + MAPBOX_TOKEN)
        .then(function(r) { return r.json(); })
        .then(function(d) {
          if (!d.routes || !d.routes[0]) return;
          try {
            map.addSource("walking-route-rien", { type: "geojson", data: d.routes[0].geometry });
            map.addLayer({ id: "walking-route-rien", type: "line", source: "walking-route-rien",
              paint: { "line-color": "#00b341", "line-width": 4, "line-dasharray": [1, 1.5], "line-opacity": 0.95 }
            });
          } catch(e) {}
        }).catch(function() {});
      }
    }
    addMarkers(mapboxRef.current, filter, subFilter);
  }, [filter, subFilter]);

  // Redessiner les marqueurs quand la sélection change pour mettre à jour l'effet visuel
  useEffect(function() {
    selectedRef.current = selected;
    if (!mapboxRef.current) return;
    addMarkers(mapboxRef.current, filterRef.current, subFilterRef.current);
  }, [selected, redrawTick]);

  // Rafraîchir les marqueurs quand les vraies données GBFS arrivent ou quand le rayon change
  useEffect(function() {
    if (!mapboxRef.current) return;
    var map = mapboxRef.current;
    addMarkers(map, filterRef.current, subFilterRef.current);

    function onZoom() { addMarkers(map, filterRef.current, subFilterRef.current); }
    map.on("zoomend", onZoom);
    return function() { map.off("zoomend", onZoom); };
  }, [gbfs.vehicles, filter, props.searchRadius, hiddenOps, redrawTick]);

  // Recharger les stations quand le filtre change
  useEffect(function() {
    if (!mapboxRef.current) return;
    loadStationMarkers(mapboxRef.current, posRef.current, window.mapboxgl);
  }, [filter, subFilter]);



  var selVtc = selected && PLATFORMS[selected] ? { id: selected, ...PLATFORMS[selected], price: calcVtcPrice(selected, km, 14) } : null;
  var selSc  = selected && SCOOTERS[selected]  ? { id: selected, ...SCOOTERS[selected] } : null;

  var tMap = getT(localStorage.getItem("mobio_lang") || "fr");
  var t = tMap; // alias pour les messages d'erreur
  var filters = [["rien",tMap("filter_none")],["vehicules",tMap("filter_veh")],["micro",tMap("filter_micro")]];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

      {/* Barre de recherche */}
      <div style={{ background: "#1a1a2e", padding: "10px 0", paddingTop: "calc(10px + env(safe-area-inset-top, 0px))" }}><div style={{ maxWidth: 390, margin: "0 auto", padding: "0 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#fff", fontFamily: "'DM Sans',sans-serif", letterSpacing: -0.5, marginBottom: 4 }}>{tMap("map_title")}</div>
        <AddrInput value={props.fromAddr ? props.fromAddr.label : ""} dot="#34d186" ph={t("map_depart")} onSelect={function(p) { props.setFromAddr && props.setFromAddr(p); }} T={T} userLat={props.fromAddr ? props.fromAddr.lat : null} userLng={props.fromAddr ? props.fromAddr.lng : null} />
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ flex: 1 }}>
            <AddrInput value={props.toAddr ? props.toAddr.label : ""} dot={T.accent} ph={t("map_where")} onSelect={function(p) { if (props.onUse && !props.onUse()) return; props.setToAddr && props.setToAddr(p); }} T={T} userLat={props.fromAddr ? props.fromAddr.lat : null} userLng={props.fromAddr ? props.fromAddr.lng : null} />
          </div>
          {props.toAddr && (
            <button onClick={function() { props.setToAddr && props.setToAddr(null); }}
              style={{ background: "none", border: "none", fontSize: 18, color: T.muted, cursor: "pointer", padding: "0 4px", flexShrink: 0 }}>×</button>
          )}
        </div>
      </div></div>

      {/* Carte */}
      <div style={{ position: "relative", flex: "0 0 310px" }}>

        {/* Pas de token */}
        {noToken && (
          <div style={{ position: "absolute", inset: 0, background: T.input, zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, gap: 12, textAlign: "center" }}>
            <div style={{ fontSize: 32 }}>🗝️</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>Token Mapbox manquant</div>
            <div style={{ fontSize: 12, color: T.sub, fontFamily: "'DM Sans',sans-serif", lineHeight: 1.6, maxWidth: 240 }}>
              1. Crée un compte gratuit sur <strong>mapbox.com</strong><br/>
              2. Copie ton token (commence par <strong>pk.</strong>)<br/>
              3. Remplace <strong>COLLE_TON_TOKEN_ICI</strong> dans le code
            </div>
            <a href="https://mapbox.com" target="_blank" style={{ background: T.accent, color: "#fff", padding: "9px 18px", borderRadius: 10, fontSize: 12, fontWeight: 700, textDecoration: "none", fontFamily: "'DM Sans',sans-serif" }}>
              Créer un compte Mapbox →
            </a>
          </div>
        )}

        {!ready && !noToken && (
          <div style={{ position: "absolute", inset: 0, background: T.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: T.muted, fontFamily: "'DM Sans',sans-serif", zIndex: 5 }}>
            Chargement de la carte…
          </div>
        )}

        <div ref={mapRef} style={{ width: "100%", height: "310px" }} onClick={function() { setSelected(null); setSelectedVehicle(null); selectedVehicleIdRef.current = null; setSelectedStation(null); if (selectedStationMarkerRef.current) { selectedStationMarkerRef.current.style.opacity = "1"; selectedStationMarkerRef.current.style.filter = ""; selectedStationMarkerRef.current = null; } clearWalkingRoute(); }} />

        {/* Message carte vide si pas de destination et pas Premium */}
        {!canSeeData && (
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", background: "rgba(255,255,255,0.92)", borderRadius: 16, padding: "14px 20px", textAlign: "center", maxWidth: 260, boxShadow: "0 4px 20px rgba(0,0,0,.12)", zIndex: 10 }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>📍</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", fontFamily: "'DM Sans',sans-serif", marginBottom: 4 }}>Entrez une destination</div>
            <div style={{ fontSize: 11, color: "#888", fontFamily: "'DM Sans',sans-serif" }}>pour accéder aux trottinettes, vélos et VTC disponibles</div>
          </div>
        )}

        {/* Bandeau station vélo sélectionnée */}
        {selectedStation && (
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: T.card, borderTop: "1px solid " + T.border, padding: "10px 14px", zIndex: 20, display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: (selectedStation.city && selectedStation.city.color) || "#0072b9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0, position: "relative" }}>
              🚲
              <div style={{ position: "absolute", bottom: 4, left: 3, right: 3, height: 2, background: "rgba(255,255,255,0.7)", borderRadius: 1 }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{selectedStation.name}</div>
              <div style={{ fontSize: 11, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>
                🚶 {selectedStation.dist} m · 🚲 {selectedStation.avail} vélos{selectedStation.elec > 0 ? " (⚡ " + selectedStation.elec + ")" : ""}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              {selectedStation.city && selectedStation.city.cityId && STATION_PRICING[selectedStation.city.cityId]
                ? <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>
                    {stationPriceLabel(selectedStation.city.cityId, "mec")}
                    {STATION_PRICING[selectedStation.city.cityId].elec ? " · élec: " + stationPriceLabel(selectedStation.city.cityId, "elec") : ""}
                  </div>
                : <div style={{ fontSize: 11, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>Gratuit {(selectedStation.city && selectedStation.city.freeMins) || 45}min · {(selectedStation.city && selectedStation.city.pMin) || 0.17}€/min ensuite</div>
              }
            </div>
            <button onClick={function() { setSelectedStation(null); }}
              style={{ background: "none", border: "none", fontSize: 18, color: T.muted, cursor: "pointer", padding: "0 4px", lineHeight: 1 }}>×</button>
          </div>
        )}

        {/* Bandeau compact en bas de la carte — ne cache pas le véhicule sélectionné */}
        {selected && (selVtc || selSc) && (
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: T.card, borderTop: "1px solid " + T.border, padding: "10px 14px", zIndex: 20, display: "flex", alignItems: "center", gap: 10 }}>
            {selSc && (function() {
              var operatorKey = selected.indexOf("lime") === 0 ? "lime" : selected.indexOf("pony") === 0 ? "pony" : selected.indexOf("dott") === 0 ? "dott" : selected.indexOf("yego") === 0 ? "yego_moped" : selected;
              var realMatch = selectedVehicle || (gbfs.vehicles[operatorKey] ? gbfs.vehicles[operatorKey].filter(function(v) { return selSc.type === "bike" ? v.isBike : !v.isBike; })[0] : null);
              return (
                <>
                  <Logo short={selSc.short} color={selSc.color} tc={selSc.tc} size={30} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{selSc.name}</div>
                    <div style={{ fontSize: 11, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>
                      {realMatch && (realMatch.dist + " m" + (realMatch.rangeKm ? " · 🔋 " + realMatch.rangeKm + " km" : ""))}
                    </div>
                  </div>
                  <button onClick={function() { openScApp(operatorKey, realMatch ? realMatch.rentalUris : null); }}
                    style={{ background: selSc.color, color: "#fff", border: "none", borderRadius: 10, padding: "8px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap" }}>
                    Ouvrir →
                  </button>
                  <button onClick={function() { setSelected(null); setSelectedVehicle(null); selectedVehicleIdRef.current = null; }}
                    style={{ background: "none", border: "none", fontSize: 18, color: T.muted, cursor: "pointer", padding: "0 4px", lineHeight: 1 }}>×</button>
                </>
              );
            })()}
            {selVtc && (
              <>
                <Logo short={selVtc.short} color={selVtc.color} tc={selVtc.tc} size={30} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{selVtc.name}</div>
                  <div style={{ fontSize: 11, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>Estimation</div>
                </div>
                <button onClick={function() { props.onVehicle(selVtc); setSelected(null); }}
                  style={{ background: T.accent, color: "#fff", border: "none", borderRadius: 10, padding: "8px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap" }}>
                  Voir →
                </button>
                <button onClick={function() { setSelected(null); setSelectedVehicle(null); selectedVehicleIdRef.current = null; }}
                  style={{ background: "none", border: "none", fontSize: 18, color: T.muted, cursor: "pointer", padding: "0 4px", lineHeight: 1 }}>×</button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Filtres — niveau 1 */}
      <div style={{ padding: "8px 10px 0", display: "flex", gap: 6, background: T.card, borderTop: "1px solid " + T.border, alignItems: "center" }}>
        {filters.map(function(f) {
          return (
            <button key={f[0]}
              onClick={function() {
                if (filter === f[0] && f[0] !== "tous") { setFilter("tous"); setSubFilter(null); }
                else { setFilter(f[0]); setSubFilter(null); }
              }}
              style={{ background: filter === f[0] ? "#1a1a2e" : T.input, color: filter === f[0] ? "#fff" : T.sub, border: "none", borderRadius: 20, padding: "5px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
            >{f[1]}</button>
          );
        })}
        {filter === "micro" && (
          <button onClick={function() { setShowOpFilter(!showOpFilter); }}
            style={{ marginLeft: "auto", background: showOpFilter ? "#1a1a2e" : T.input, color: showOpFilter ? "#fff" : T.sub, border: "none", borderRadius: 20, padding: "5px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", gap: 4 }}>
            ⚙️ {Object.keys(hiddenOps).length > 0 ? t("hidden_ops").replace("{n}", Object.keys(hiddenOps).length) : t("filter_label")}
          </button>
        )}
      </div>

      {/* Panneau filtre opérateurs */}
      {filter === "micro" && showOpFilter && <OpFilterPanel T={T} hiddenOps={hiddenOps} setHiddenOps={setHiddenOps} setRedrawTick={setRedrawTick} />}

      {/* Sous-filtres — niveau 2 */}
      {(filter === "vehicules" || filter === "micro") && (
        <div style={{ padding: "6px 10px 8px", display: "flex", gap: 6, background: T.card, flexWrap: "wrap" }}>
          {filter === "vehicules" && [["vtc",t("compare_vtc_label")],["moped",t("compare_moped_label")]].map(function(f) {
            return (
              <button key={f[0]} onClick={function() { setSubFilter(subFilter === f[0] ? null : f[0]); }}
                style={{ background: subFilter === f[0] ? "#FF6B00" : T.input, color: subFilter === f[0] ? "#fff" : T.sub, border: "none", borderRadius: 20, padding: "4px 11px", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
              >{f[1]}</button>
            );
          })}
          {filter === "micro" && [["scooter",tMap("filter_scooter")],["bike",tMap("filter_bike")],["station",tMap("filter_station")]].map(function(f) {
            return (
              <button key={f[0]} onClick={function() { setSubFilter(subFilter === f[0] ? null : f[0]); }}
                style={{ background: subFilter === f[0] ? "#0072b9" : T.input, color: subFilter === f[0] ? "#fff" : T.sub, border: "none", borderRadius: 20, padding: "4px 11px", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
              >{f[1]}</button>
            );
          })}
        </div>
      )}

      {/* Liste véhicules en bas — visible seulement pour le filtre Véhicules */}
      {(filter === "vehicules" || filter === "micro" || filter === "rien") && (
      <div style={{ background: T.card, borderTop: "1px solid " + T.border, flex: 1, overflowY: "auto" }}>
        {filter === "rien" ? (
          props.toAddr ? (
            <div style={{ padding: "14px 16px" }}>
              <div style={{ fontSize: 10, color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, fontFamily: "'DM Sans',sans-serif", marginBottom: 12 }}>Légende</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 36, height: 3, background: "#1a1a2e", borderRadius: 2, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>Trajet véhicule</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <svg width="36" height="6" style={{ flexShrink: 0 }}><line x1="0" y1="3" x2="36" y2="3" stroke="#00b341" strokeWidth="3" strokeDasharray="4,3" /></svg>
                  <span style={{ fontSize: 13, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>Trajet piéton</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ padding: "18px 16px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{t("map_enter_dest_rien")}</div>
          )
        ) : (filter === "vehicules" && (!subFilter || subFilter === "vtc")) ? (
          <div style={{ textAlign: "center", padding: "28px 20px", color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>🚗</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 6 }}>{t("coming_soon")}</div>
            <div style={{ fontSize: 12 }}>{t("vtc_map_msg")}</div>
          </div>
        ) : (
        <>
        <div style={{ padding: "10px 14px 6px", fontSize: 10, color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: .8, fontFamily: "'DM Sans',sans-serif" }}>
          {filter === "rien" && props.toAddr ? "Légende" : t("vehicles_nearby")}
        </div>
        {filter === "rien" && props.toAddr && (
          <div style={{ padding: "8px 14px 14px", display: "flex", gap: 20, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 32, height: 3, background: "#1a1a2e", borderRadius: 2 }} />
              <span style={{ fontSize: 12, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>Trajet véhicule</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <svg width="32" height="6" style={{ flexShrink: 0 }}><line x1="0" y1="3" x2="32" y2="3" stroke="#00b341" strokeWidth="3" strokeDasharray="4,3" /></svg>
              <span style={{ fontSize: 12, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>Trajet piéton</span>
            </div>
          </div>
        )}
        <div style={{ display: "flex", gap: 8, padding: "0 12px 14px", overflowX: "auto", WebkitOverflowScrolling: "touch", scrollSnapType: "x proximity" }}>
          {(filter === "tous" || (filter === "micro" && (!subFilter || subFilter === "station"))) && mapStations.slice(0, 3).map(function(st) {
            var cityInfo = st.city || { service: "Vélib'", color: "#0072b9", short: "Vb", freeMins: 45, cityId: "paris" };
            var shortLabel = cityInfo.short || (cityInfo.service ? cityInfo.service.slice(0, 2) : "Vb");
            return (
              <div key={"vb_" + st.id} style={{ flexShrink: 0, width: 110, background: T.input, border: "1px solid " + T.border, borderRadius: 14, padding: "10px 11px" }}>
                <Logo short={shortLabel} color={cityInfo.color || "#0072b9"} tc="#fff" size={28} />
                <div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginTop: 6, fontFamily: "'DM Sans',sans-serif" }}>{cityInfo.service || "Vélib'"}</div>
                <div style={{ fontSize: 9, color: T.muted, fontFamily: "'DM Sans',sans-serif", marginBottom: 2 }}>{st.name.length > 18 ? st.name.slice(0,18)+"…" : st.name}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: cityInfo.color || "#0072b9", fontFamily: "'DM Sans',sans-serif" }}>🚲 {st.total} vélos</div>
                <div style={{ fontSize: 9, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>🚶 {st.dist} m</div>
                <div style={{ fontSize: 9, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{cityInfo.cityId && stationPriceLabel(cityInfo.cityId, "mec") ? stationPriceLabel(cityInfo.cityId, "mec") : ("Gratuit " + cityInfo.freeMins + "min")}</div>
              </div>
            );
          })}
          {(function() {
            // Un seul véhicule par opérateur+type (le plus proche) — évite les doublons Voi/Pony/Lime
            var seenOperators = {};
            var realScooters = [];
            Object.keys(gbfs.vehicles).forEach(function(operatorKey) {
              var byType = { scooter: null, bike: null };
              gbfs.vehicles[operatorKey].forEach(function(veh) {
                var t = veh.isBike ? "bike" : "scooter";
                if (!byType[t]) byType[t] = veh;
              });
              ["scooter", "bike"].forEach(function(t) {
                var veh = byType[t];
                if (!veh) return;
                var scId = operatorKey === "lime" ? (t === "bike" ? "lime_bk" : "lime_sc") : operatorKey === "pony" ? (t === "bike" ? "pony_bk" : "pony_sc") : operatorKey === "dott" ? (t === "bike" ? "dott_bk" : "dott_sc") : operatorKey;
                if (seenOperators[scId]) return; // déjà un véhicule pour cet opérateur+type
                seenOperators[scId] = true;
                var s = SCOOTERS[scId];
                if (!s) return;
                if (filter === "vehicules" && s.type !== "moped") return;
                if (filter === "micro" && s.type === "moped") return;
                // Filtrer par sous-filtre actif
                if (subFilter === "scooter" && s.type !== "scooter") return;
                if (subFilter === "bike" && s.type !== "bike") return;
                if (subFilter === "station") return; // stations gérées séparément
                realScooters.push({ scId: scId, s: s, veh: veh });
              });
            });

            // Stations vélos — une par nom de service (TBM, JCDecaux, Vélib'...)
            var stationItems = [];
            if (filter === "tous" || filter === "micro") {
              mapStations.forEach(function(st) {
                var cityObj = st.city || { service: "Vélib'", color: "#0072b9", pMin: 0.17, freeMins: 45, cityId: "paris" };
                var key = cityObj.service || cityObj.name || "station";
                if (seenOperators["station_" + key]) return;
                seenOperators["station_" + key] = true;
                stationItems.push({ st: st, city: cityObj });
              });
            }

            // Liste statique des villes sans certains types (vérifiée manuellement)
            var NO_SCOOTERS   = ["toulouse", "montpellier", "nantes", "rennes", "reims", "nancy", "clermont"];
            var NO_FREE_BIKES = ["rennes", "reims", "nancy", "clermont", "lyon"];
            var NO_STATIONS   = ["reims"]; // toutes les grandes villes ont des vélos en station — à compléter au cas par cas
            var HAS_MOPEDS    = ["bordeaux", "toulouse", "nice"];
            var detectedCity = detectCity(props.fromAddr ? props.fromAddr.lat : 0, props.fromAddr ? props.fromAddr.lng : 0) || "";

            if (subFilter === "moped" && HAS_MOPEDS.indexOf(detectedCity) < 0) {
              return [<div key="empty-mp" style={{ padding: "18px 14px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{t("no_moped")}</div>];
            }
            if (subFilter === "scooter" && NO_SCOOTERS.indexOf(detectedCity) >= 0) {
              return [<div key="empty-sc" style={{ padding: "18px 14px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{t("no_scooter")}</div>];
            }
            // Bug #2 : Ne pas faire d'early return pour bike+NO_FREE_BIKES — on affiche le message inline avec les stations
            if (subFilter === "station" && NO_STATIONS.indexOf(detectedCity) >= 0) {
              return [<div key="empty-st" style={{ padding: "18px 14px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{t("no_station")}</div>];
            }
            // Sans sous-filtre : message général si aucun véhicule disponible dans la ville
            if (!subFilter && filter === "micro" && realScooters.length === 0 && stationItems.length === 0 &&
                NO_SCOOTERS.indexOf(detectedCity) >= 0 && NO_FREE_BIKES.indexOf(detectedCity) >= 0) {
              return [<div key="empty-all" style={{ padding: "18px 14px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{t("no_operator_city")}</div>];
            }
            // Avec sous-filtre : si liste vide, indiquer le chargement ou l'absence de résultat dans le périmètre
            if (subFilter && realScooters.length === 0 && stationItems.length === 0) {
              if (gbfs.loading) {
                return [<div key="loading-sf" style={{ padding: "18px 14px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{t("loading_vehicles")}</div>];
              }
              return [<div key="empty-sf" style={{ padding: "18px 14px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{t("no_vehicle_type")}</div>];
            }

            var noFreeBikeMsg = (subFilter === "bike" && NO_FREE_BIKES.indexOf(detectedCity) >= 0)
              ? [<div key="no-free-bike" style={{ flexShrink: 0, width: 150, background: T.input, border: "1px solid " + T.border, borderRadius: 14, padding: "12px 11px", display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ fontSize: 20 }}>🚲</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{t("no_bike")}</div>
                  <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{t("no_free_bike_city").replace("{city}", detectedCity.charAt(0).toUpperCase() + detectedCity.slice(1)).replace("{service}", detectedCity === "lyon" ? "Vélo'v" : detectedCity === "paris" ? "Vélib'" : "stations")}</div>
                </div>]
              : [];

            return noFreeBikeMsg.concat(realScooters.map(function(item) {
              var s = item.s, veh = item.veh;
              return (
                <div key={item.scId + "_" + item.veh.id} style={{ flexShrink: 0, width: 120, background: T.input, border: "1px solid " + T.border, borderRadius: 14, padding: "10px 11px", cursor: "pointer" }}
                  onClick={function() { setSelected(item.scId); setSelectedVehicle(item.veh); selectedVehicleIdRef.current = item.veh.id; setRedrawTick(function(t) { return t + 1; }); }}>
                  <Logo short={s.short} color={s.color} tc={s.tc} size={28} />
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginTop: 6, fontFamily: "'DM Sans',sans-serif" }}>{s.name}</div>
                  <div style={{ fontSize: 9, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{s.label}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: T.text, marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{s.unlock > 0 ? s.unlock + "€+" + s.pMin + "€/min" : s.pMin + "€/min"}</div>
                  <div style={{ fontSize: 10, color: T.muted, marginTop: 3, fontFamily: "'DM Sans',sans-serif" }}>🚶 {veh.dist} m</div>
                  {veh.rangeKm && <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>🔋 {veh.rangeKm} km</div>}
                </div>
              );
            }).concat(stationItems.map(function(item) {
              var st = item.st, city = item.city;
              return (
                <div key={"station_" + (city.service || city.name)} style={{ flexShrink: 0, width: 120, background: T.input, border: "1px solid " + T.border, borderRadius: 14, padding: "10px 11px" }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: city.color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, position: "relative", flexDirection: "column" }}>
                    <span style={{ lineHeight: 1 }}>🚲</span>
                    <div style={{ position: "absolute", bottom: 4, left: 4, right: 4, height: 2, background: "rgba(255,255,255,0.7)", borderRadius: 1 }} />
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginTop: 6, fontFamily: "'DM Sans',sans-serif" }}>{city.service || city.name}</div>
                  <div style={{ fontSize: 9, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>Vélo en station</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: T.text, marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{(city.cityId && stationPriceLabel(city.cityId, "mec")) || ("Gratuit " + city.freeMins + "min · " + city.pMin + "€/min")}</div>
                  <div style={{ fontSize: 10, color: T.muted, marginTop: 3, fontFamily: "'DM Sans',sans-serif" }}>🚶 {st.dist} m</div>
                </div>
              );
            })));
          })()}
        </div>
        </>
        )}
      </div>
      )}
    </div>
  );
}

// ── Detail modal ───────────────────────────────────────────────────────────
// ── Deep links micro-mobilité (Lime, Dott, Bird, Voi) ───────────────────────
// Liens de secours vers le site web si l'app n'est pas installée ou si le véhicule n'a pas de rental_uris
// ── Deep links Scooters partagés (Yego) ─────────────────────────────────────
function openMopedApp(mopedId) {
  var links = {
    yego:      { ios: "yego://",       web: "https://www.yego.co/" },
    cityscoot: { ios: "cityscoot://",  web: "https://www.cityscoot.eu/" },
  };
  var l = links[mopedId];
  if (!l) return;
  window.location.href = l.ios;
  setTimeout(function() { window.open(l.web, "_blank"); }, 1500);
}

var SC_WEB_FALLBACK = {
  lime: "https://www.li.me/",
  dott: "https://ridedott.com/",
  bird: "https://www.bird.co/fr/",
  voi:  "https://www.voiscooters.com/",
};

function openScApp(operatorKey, rentalUris) {
  var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  var deepLink = rentalUris ? (isIOS ? rentalUris.ios : rentalUris.android) : null;
  var webFallback = SC_WEB_FALLBACK[operatorKey] || "https://www.google.com/search?q=" + operatorKey;

  if (deepLink) {
    window.location.href = deepLink;
    setTimeout(function() { window.open(webFallback, "_blank"); }, 1500);
  } else {
    window.open(webFallback, "_blank");
  }
}

// ── Deep links VTC ───────────────────────────────────────────────────────
function openVtcApp(platformId, fromAddr, toAddr) {
  if (!fromAddr || !toAddr) return;
  var pLat = fromAddr.lat, pLng = fromAddr.lng;
  var dLat = toAddr.lat,   dLng = toAddr.lng;
  var pName = encodeURIComponent(fromAddr.label || fromAddr.name || "Ma position");
  var dName = encodeURIComponent(toAddr.label || toAddr.name || "Destination");

  var deepLinks = {
    uber: {
      app: "uber://?action=setPickup" +
           "&pickup[latitude]=" + pLat + "&pickup[longitude]=" + pLng +
           "&pickup[nickname]=" + pName +
           "&dropoff[latitude]=" + dLat + "&dropoff[longitude]=" + dLng +
           "&dropoff[nickname]=" + dName,
      web: "https://m.uber.com/ul/?action=setPickup" +
           "&pickup[latitude]=" + pLat + "&pickup[longitude]=" + pLng +
           "&dropoff[latitude]=" + dLat + "&dropoff[longitude]=" + dLng,
    },
    bolt: {
      app: "bolt://ride?pickup_latitude=" + pLat + "&pickup_longitude=" + pLng +
           "&destination_latitude=" + dLat + "&destination_longitude=" + dLng,
      web: "https://bolt.eu/en/cities/",
    },
    heetch: {
      app: "heetch://request?pickup_lat=" + pLat + "&pickup_lng=" + pLng +
           "&dropoff_lat=" + dLat + "&dropoff_lng=" + dLng,
      web: "https://www.heetch.com/",
    },
    marcel: {
      app: null, // pas de deep link public documenté
      web: "https://www.marcel.cab/",
    },
  };

  var links = deepLinks[platformId];
  if (!links) return;

  if (links.app) {
    // Tente d'ouvrir l'app native
    window.location.href = links.app;
    // Fallback vers le web après un court délai si l'app n'est pas installée
    setTimeout(function() {
      window.open(links.web, "_blank");
    }, 1500);
  } else {
    window.open(links.web, "_blank");
  }
}

function Detail(props) {
  var v = props.v;
  var T = props.T;
  var hasRoute = !!(props.fromAddr && props.toAddr);
  var realRoute = useRealRoute(props.fromAddr || { lat: 0, lng: 0 }, props.toAddr);
  var km   = realRoute ? realRoute.km   : (hasRoute ? Math.max(0.5, haversine(props.fromAddr.lat, props.fromAddr.lng, props.toAddr.lat, props.toAddr.lng) * 1.35) : 0);
  var mins = realRoute ? realRoute.mins : (hasRoute ? Math.round(km / 0.38) : 0);
  var allPrices = Object.keys(PLATFORMS).map(function(id) {
    return { id: id, name: PLATFORMS[id].name, price: calcVtcPrice(id, km, mins) };
  }).sort(function(a, b) { return a.price - b.price; });
  var maxP = Math.max.apply(null, allPrices.map(function(p) { return p.price; }));

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 200, display: "flex", alignItems: "flex-end" }} onClick={props.onClose}>
      <div style={{ background: T.card, borderRadius: "20px 20px 0 0", width: "100%", maxHeight: "88vh", overflowY: "auto", paddingBottom: 24 }} onClick={function(e) { e.stopPropagation(); }}>
        <div style={{ width: 36, height: 3, background: T.border, borderRadius: 2, margin: "12px auto 0" }} />
        <div style={{ padding: "14px 16px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <Logo short={v.short} color={v.color} tc={v.tc} size={46} />
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{v.name} — Standard</div>
              <div style={{ fontSize: 12, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>4 passagers · Berline</div>
            </div>
            {hasRoute && (
              <div style={{ marginLeft: "auto", textAlign: "right" }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{calcVtcPrice(v.id, km, mins).toFixed(2)} €</div>
                <div style={{ fontSize: 11, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>prix estimé</div>
              </div>
            )}
          </div>

          {hasRoute && <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8, marginBottom: 14 }}>
            {[["🗺", formatDuration(mins), "Trajet"], ["📍", km.toFixed(1) + " km", "Distance"]].map(function(item) {
              return (
                <div key={item[2]} style={{ background: T.input, borderRadius: 10, padding: "9px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{item[0]} {item[1]}</div>
                  <div style={{ fontSize: 10, color: T.sub, marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{item[2]}</div>
                </div>
              );
            })}
          </div>}

          {hasRoute && <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>Comparaison des prix</div>
            <div style={{ background: T.input, borderRadius: 12, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 7 }}>
              {allPrices.map(function(p) {
                return (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 52, fontSize: 11, fontWeight: p.id === v.id ? 700 : 400, color: p.id === v.id ? T.text : T.sub, fontFamily: "'DM Sans',sans-serif" }}>{p.name}</div>
                    <div style={{ flex: 1, height: 7, background: T.border, borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ width: (p.price / maxP * 100) + "%", height: "100%", background: p.id === v.id ? v.color : T.muted, borderRadius: 4 }} />
                    </div>
                    <div style={{ width: 42, textAlign: "right", fontSize: 11, fontWeight: p.id === v.id ? 700 : 400, color: p.id === v.id ? T.text : T.sub, fontFamily: "'DM Sans',sans-serif" }}>{p.price.toFixed(2)} €</div>
                  </div>
                );
              })}
            </div>
          </div>}

          <button
            onClick={function() {
              if (props.toAddr) {
                logTrip({ mode: "vtc", operator: v.name, price: v.price, km: km, saved: Math.max(0, maxP - v.price), co2: 0 });
              }
              openVtcApp(v.id, props.fromAddr, props.toAddr);
            }}
            disabled={!props.toAddr}
            style={{ width: "100%", background: props.toAddr ? T.accent : T.border, color: "#fff", border: "none", borderRadius: 14, padding: 15, fontSize: 15, fontWeight: 700, cursor: props.toAddr ? "pointer" : "not-allowed", fontFamily: "'DM Sans',sans-serif", marginBottom: 10, opacity: props.toAddr ? 1 : 0.5 }}
          >
            {props.toAddr ? "Réserver sur " + v.name + " ↗" : "Saisis une destination pour réserver"}
          </button>
          <button onClick={props.onClose} style={{ width: "100%", background: "transparent", color: T.sub, border: "1px solid " + T.border, borderRadius: 14, padding: 12, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
            ← Retour
          </button>
        </div>
      </div>
    </div>
  );
}

// ── History ────────────────────────────────────────────────────────────────
function History(props) {
  var T = props.T;
  var t = getT(props.lang || localStorage.getItem("mobio_lang") || "fr");
  var _today0 = new Date(); _today0.setHours(0,0,0,0);
  var _yest0  = new Date(_today0); _yest0.setDate(_today0.getDate() - 1);
  var TRIPS_TRANSLATED = loadTrips().map(function(tr) {
    var dateLabel;
    if (tr.date === "__today__") dateLabel = t("hist_today");
    else if (tr.date === "__yesterday__") dateLabel = t("hist_yesterday");
    else if (typeof tr.date === "number") {
      var _d = new Date(tr.date);
      if (_d >= _today0) dateLabel = t("hist_today");
      else if (_d >= _yest0) dateLabel = t("hist_yesterday");
      else dateLabel = _d.getDate() + " " + ["jan","fév","mar","avr","mai","juin","juil","aoû","sep","oct","nov","déc"][_d.getMonth()];
    } else { dateLabel = tr.date; }
    return Object.assign({}, tr, { dateLabel: dateLabel });
  });
  var tripStats = getTripStats();
  var maxVal = Math.max.apply(null, MONTHLY.map(function(m) { return m.val; }));
  return (
    <div style={{ flex: 1, background: T.bg, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ background: "#1a1a2e", padding: "18px 16px 14px", paddingTop: "calc(18px + env(safe-area-inset-top, 0px))", position: "sticky", top: 0, zIndex: 10, flexShrink: 0 }}>
        <div style={{ maxWidth: 390, margin: "0 auto" }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#fff", fontFamily: "'DM Sans',sans-serif", letterSpacing: -0.5 }}>{t("history_title")}</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,.6)", marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{t("history_sub")}</div>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8, padding: "12px 12px 0" }}>
        {[[String(tripStats.count), t("history_trips"), t("history_via")], [tripStats.totalSpent.toFixed(2).replace(".",",") + " €", t("history_spent"), t("history_via")], [tripStats.totalSaved.toFixed(2).replace(".",",") + " €", t("history_saved"), t("history_thanks")], [tripStats.totalCo2Kg.toFixed(1).replace(".",",") + " kg", t("history_co2"), t("history_vs")]].map(function(item) {
          return (
            <div key={item[1]} style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 12, padding: "11px 12px" }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{item[0]}</div>
              <div style={{ fontSize: 11, color: T.sub, marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{item[1]}</div>
              <div style={{ fontSize: 10, color: T.muted, marginTop: 3, fontFamily: "'DM Sans',sans-serif" }}>{item[2]}</div>
            </div>
          );
        })}
      </div>
      <div style={{ padding: "12px 12px 4px" }}>
        <div style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 12, padding: "12px 12px 16px", display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
          {MONTHLY.map(function(m) {
            return (
              <div key={m.mo} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%" }}>
                <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
                  <div style={{ width: "100%", height: (m.val / maxVal * 100) + "%", background: m.mo === "Mai" ? T.accent : T.border, borderRadius: "4px 4px 0 0", minHeight: 4 }} />
                </div>
                <div style={{ fontSize: 9, color: m.mo === "Mai" ? T.text : T.muted, fontWeight: m.mo === "Mai" ? 700 : 400, fontFamily: "'DM Sans',sans-serif" }}>{m.mo}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ padding: "8px 12px" }}>
        {TRIPS_TRANSLATED.length === 0
          ? <div style={{ padding: "24px 12px", textAlign: "center", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>
              {props.lang === "en" ? "No trips recorded yet." : "Aucun trajet enregistré pour l'instant."}
            </div>
          : TRIPS_TRANSLATED.map(function(h, idx) {
              var modeIcon = h.mode === "vtc" ? "🚗" : h.mode === "moped" ? "🛵" : "🛴";
              return (
                <div key={idx} style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, padding: "11px 13px", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: T.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{modeIcon}</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{h.operator}</div>
                      <div style={{ fontSize: 10, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>{h.dateLabel}</div>
                    </div>
                    <div style={{ marginLeft: "auto", fontSize: 15, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif", flexShrink: 0 }}>{h.price != null ? h.price.toFixed(2) + " €" : "—"}</div>
                  </div>
                  <div style={{ marginTop: 5, display: "flex", gap: 5 }}>
                    {h.saved > 0 && <span style={{ fontSize: 9, fontWeight: 700, background: "#e1f5ee", color: "#085041", padding: "2px 7px", borderRadius: 4, fontFamily: "'DM Sans',sans-serif" }}>{h.saved.toFixed(2)} € {t("hist_saved_badge")}</span>}
                  </div>
                </div>
              );
            })
        }
      </div>
      </div>
    </div>
  );
}

// ── Profile ────────────────────────────────────────────────────────────────
// ── Authentification (Supabase) ─────────────────────────────────────────────
function AuthScreen(props) {
  var T = props.T;
  var t = getT(localStorage.getItem("mobio_lang") || "fr");
  var [mode, setMode] = useState("signin"); // "signin" ou "signup"
  var [email, setEmail] = useState("");
  var [password, setPassword] = useState("");
  var [firstName, setFirstName] = useState("");
  var [lastName, setLastName] = useState("");
  var [birthdate, setBirthdate] = useState("");
  var [error, setError] = useState(null);
  var [loading, setLoading] = useState(false);

  function handleSubmit() {
    if (!email || !password) { setError("Remplis l'email et le mot de passe."); return; }

    if (mode === "signup") {
      if (!firstName || !lastName) { setError("Remplis ton prénom et ton nom."); return; }
      if (!birthdate) { setError("Indique ta date de naissance."); return; }
      var age = (Date.now() - new Date(birthdate).getTime()) / (365.25 * 24 * 3600 * 1000);
      if (age < 16) { setError("Il faut avoir au moins 16 ans pour utiliser Mobio."); return; }
      if (age > 120) { setError("Vérifie la date de naissance saisie."); return; }
    }

    setError(null);
    setLoading(true);
    var action = mode === "signin"
      ? supabase.auth.signInWithPassword({ email: email, password: password })
      : supabase.auth.signUp({ email: email, password: password, options: { emailRedirectTo: window.location.origin, data: { first_name: firstName, last_name: lastName, birthdate: birthdate } } });

    action.then(function(result) {
      setLoading(false);
      if (result.error) { setError(result.error.message); return; }
      if (mode === "signup" && !result.data.session) {
        setError("Compte créé ! Vérifie tes emails pour confirmer ton adresse.");
      }
      // onAuthStateChange dans App() gère la suite automatiquement
    });
  }

  function handleGoogle() {
    setError(null);
    supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
  }

  return (
    <div style={{ flex: 1, overflowY: "auto", background: T.bg, padding: "40px 20px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif", letterSpacing: -0.5 }}>Mobio</div>
        <div style={{ fontSize: 13, color: T.sub, marginTop: 4, fontFamily: "'DM Sans',sans-serif" }}>{mode === "signin" ? "Connecte-toi à ton compte" : "Crée ton compte"}</div>
      </div>

      <button onClick={handleGoogle}
        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", background: T.card, border: "1px solid " + T.border, borderRadius: 12, padding: 13, fontSize: 14, fontWeight: 700, color: T.text, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", marginBottom: 16 }}>
        <span style={{ fontSize: 18 }}>🔑</span> {t("continue_google")}
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div style={{ flex: 1, height: 1, background: T.border }} />
        <span style={{ fontSize: 11, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>ou</span>
        <div style={{ flex: 1, height: 1, background: T.border }} />
      </div>

      {mode === "signup" && (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <input type="text" placeholder="Prénom" value={firstName} onChange={function(e) { setFirstName(e.target.value); }}
              style={{ flex: 1, background: T.input, border: "1px solid " + T.border, borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box" }} />
            <input type="text" placeholder="Nom" value={lastName} onChange={function(e) { setLastName(e.target.value); }}
              style={{ flex: 1, background: T.input, border: "1px solid " + T.border, borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box" }} />
          </div>
          <div style={{ marginBottom: 10 }}>
            <label style={{ fontSize: 11, color: T.muted, fontFamily: "'DM Sans',sans-serif", display: "block", marginBottom: 4 }}>Date de naissance</label>
            <input type="date" value={birthdate} onChange={function(e) { setBirthdate(e.target.value); }}
              style={{ width: "100%", background: T.input, border: "1px solid " + T.border, borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box" }} />
          </div>
        </>
      )}

      <input type="email" placeholder={t("auth_email")} value={email} onChange={function(e) { setEmail(e.target.value); }}
        style={{ width: "100%", background: T.input, border: "1px solid " + T.border, borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, fontFamily: "'DM Sans',sans-serif", marginBottom: 10, outline: "none", boxSizing: "border-box" }} />
      <input type="password" placeholder={t("auth_password")} value={password} onChange={function(e) { setPassword(e.target.value); }}
        style={{ width: "100%", background: T.input, border: "1px solid " + T.border, borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, fontFamily: "'DM Sans',sans-serif", marginBottom: 14, outline: "none", boxSizing: "border-box" }} />

      {error && <div style={{ fontSize: 12, color: "#c0392b", marginBottom: 12, fontFamily: "'DM Sans',sans-serif" }}>{error}</div>}

      <button onClick={handleSubmit} disabled={loading}
        style={{ width: "100%", background: T.accent, color: "#fff", border: "none", borderRadius: 12, padding: 14, fontSize: 14, fontWeight: 700, cursor: loading ? "default" : "pointer", fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.6 : 1, marginBottom: 14 }}>
        {loading ? "Patiente…" : mode === "signin" ? "Se connecter" : "Créer mon compte"}
      </button>

      <div style={{ textAlign: "center", fontSize: 13, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>
        {mode === "signin" ? "Pas encore de compte ? " : "Déjà un compte ? "}
        <span onClick={function() { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }}
          style={{ color: T.accent, fontWeight: 700, cursor: "pointer" }}>
          {mode === "signin" ? t("auth_signup") : "Se connecter"}
        </span>
      </div>
    </div>
  );
}

function Profile(props) {
  var T = props.T;
  var t = getT(props.lang || localStorage.getItem("mobio_lang") || "fr");
  var tripStats = getTripStats();
  var [eco,        setEco]        = useState(true);
  var radius = parseInt(localStorage.getItem("mobio_radius") || "800");
  var [searchRadius, setSearchRadius] = useState(radius);

  function updateRadius(val) {
    setSearchRadius(val);
    localStorage.setItem("mobio_radius", String(val));
    // Propager au niveau App pour que MapView soit mis à jour
    if (props.setSearchRadius) props.setSearchRadius(val);
  }
  var [showAbout,  setShowAbout]  = useState(false);
  var [legalModal, setLegalModal] = useState(null);
  var [avatarUrl,  setAvatarUrl]  = useState(null);
  var [avatarLoading, setAvatarLoading] = useState(false);
  var connected = ["uber", "bolt", "lime"];
  var avatarInputRef = useRef(null);

  // Charger la photo de profil depuis Supabase Storage au démarrage
  useEffect(function() {
    if (!props.session) return;
    var userId = props.session.user.id;
    // Chemin fixe sans extension — fonctionne sur tous les appareils
    var path = userId + "/avatar";
    var url = supabase.storage.from("Avatar").getPublicUrl(path).data.publicUrl;
    // Vérifier que le fichier existe vraiment avant d'afficher
    fetch(url + "?t=1", { method: "HEAD" }).then(function(r) {
      if (r.ok) setAvatarUrl(url + "?t=" + Date.now());
    }).catch(function() {});
  }, [props.session]);

  function handleAvatarChange(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert("Photo trop lourde (max 2 Mo)"); return; }
    // Afficher immédiatement l'image localement (avant même l'upload)
    var localUrl = URL.createObjectURL(file);
    setAvatarUrl(localUrl);
    setAvatarLoading(true);
    var userId = props.session.user.id;
    // Chemin fixe sans extension — le Content-Type est stocké côté serveur
    var path = userId + "/avatar";
    supabase.storage.from("Avatar").upload(path, file, { upsert: true, contentType: file.type })
      .then(function(result) {
        setAvatarLoading(false);
        if (result.error) { alert("Erreur upload : " + result.error.message); return; }
        // Remplacer l'URL locale par l'URL Supabase permanente
        var url = supabase.storage.from("Avatar").getPublicUrl(path).data.publicUrl;
        setAvatarUrl(url + "?t=" + Date.now());
      }).catch(function(err) {
        setAvatarLoading(false);
        alert("Erreur : " + err.message);
      });
  }

  return (
    <div style={{ flex: 1, background: T.bg, display: "flex", flexDirection: "column", overflow: "hidden" }}>

      {/* Header sombre */}
      <div style={{ background: "#1a1a2e", padding: "18px 16px 16px", paddingTop: "calc(18px + env(safe-area-inset-top, 0px))", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* Avatar cliquable */}
          <div onClick={function() { avatarInputRef.current && avatarInputRef.current.click(); }}
            style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(255,255,255,.15)", border: "2px solid rgba(255,255,255,.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: "#fff", cursor: "pointer", overflow: "hidden", flexShrink: 0, position: "relative" }}>
            {avatarLoading ? (
              <div style={{ fontSize: 12, color: "rgba(255,255,255,.7)" }}>...</div>
            ) : avatarUrl ? (
              <img src={avatarUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span>👤</span>
            )}
            <div style={{ position: "absolute", bottom: 0, right: 0, background: "rgba(0,0,0,.5)", borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9 }}>✏️</div>
          </div>
          <input ref={avatarInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarChange} />
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#fff", fontFamily: "'DM Sans',sans-serif" }}>{(function() {
              var meta = props.session.user.user_metadata || {};
              if (meta.first_name) return meta.first_name + " " + (meta.last_name || "");
              if (meta.full_name) return meta.full_name; // connexion Google
              return t("profile_title");
            })()}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "'DM Sans',sans-serif" }}>{props.session.user.email}</div>
          </div>
          <button onClick={function() { supabase.auth.signOut(); }}
            style={{ marginLeft: "auto", background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.2)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "6px 12px", borderRadius: 20, fontFamily: "'DM Sans',sans-serif", cursor: "pointer" }}>
            {t("profile_logout_btn")}
          </button>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          {[[String(tripStats.count),t("profile_trips")],[tripStats.totalSaved.toFixed(2).replace(".",",") + " €",t("profile_saved")],[tripStats.totalCo2Kg.toFixed(1).replace(".",",") + " kg","CO2"]].map(function(item) {
            return (
              <div key={item[1]} style={{ flex: 1, background: "rgba(255,255,255,.08)", borderRadius: 10, padding: 8, textAlign: "center" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", fontFamily: "'DM Sans',sans-serif" }}>{item[0]}</div>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,.45)", marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>{item[1]}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 20 }}>
      <div style={{ padding: "12px 12px 0" }}>

        {/* Adresses favorites */}
        <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: .8, fontWeight: 700, marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>Adresses favorites</div>
        <div style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, overflow: "hidden", marginBottom: 14 }}>
          {props.favs.map(function(f) {
            return (
              <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 13px", borderBottom: "1px solid " + T.bsub }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: T.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{f.icon}</div>
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{f.label}</div>
                  <div style={{ fontSize: 11, color: T.muted, fontFamily: "'DM Sans',sans-serif", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.addr || t("fav_undefined")}</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={function() { props.onFav(f, "edit"); }} style={{ background: T.input, border: "none", borderRadius: 8, padding: "5px 10px", fontSize: 11, cursor: "pointer" }}>✏️</button>
                  {f.id !== "home" && f.id !== "work" && (
                    <button onClick={function() { props.onRemoveFav(f.id); }} style={{ background: "#fff0f0", border: "none", borderRadius: 8, padding: "5px 10px", fontSize: 11, cursor: "pointer", color: "#c0392b" }}>🗑</button>
                  )}
                </div>
              </div>
            );
          })}
          <div onClick={function() { props.onFav(null, "new"); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 13px", cursor: "pointer" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: T.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>+</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>{t("fav_add")}</div>
          </div>
        </div>

        {/* Plateformes */}
        <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: .8, fontWeight: 700, marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>Plateformes</div>
        {[
          { label: t("compare_vtc_label"), ids: Object.keys(PLATFORMS) },
          { label: t("compare_moped_label"), ids: Object.keys(MOPEDS) },
          { label: "🛴 Micro-mobilité", ids: Object.keys(SCOOTERS).filter(function(id) { return id !== "velib"; }) },
        ].map(function(group) {
          // Dédupliquer par nom
          var seen = {};
          var uniqueIds = group.ids.filter(function(id) {
            var p = PLATFORMS[id] || MOPEDS[id] || SCOOTERS[id];
            if (!p || seen[p.name]) return false;
            seen[p.name] = true;
            return true;
          });
          return (
            <div key={group.label} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10, color: T.sub, fontWeight: 700, marginBottom: 6, fontFamily: "'DM Sans',sans-serif" }}>{group.label}</div>
              <div style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, overflow: "hidden" }}>
                {uniqueIds.map(function(id, i, arr) {
                  var p = PLATFORMS[id] || MOPEDS[id] || SCOOTERS[id];
                  return (
                    <div key={id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 13px", borderBottom: i < arr.length - 1 ? "1px solid " + T.bsub : "none" }}>
                      <Logo short={p.short} color={p.color} tc={p.tc} size={30} />
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{p.name}</div>
                        <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{p.label || t("profile_mobile_app")}</div>
                      </div>
                      <button onClick={function() { if (p.appUrl) window.open(p.appUrl, "_blank"); }}
                        style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 6, fontFamily: "'DM Sans',sans-serif", background: T.input, color: T.accent, border: "1px solid " + T.accent, cursor: "pointer" }}>
                        Disponible ↗
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Notifications */}
        {/* Préférences */}
        <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: .8, fontWeight: 700, marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>{t("profile_prefs")}</div>
        <div style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, overflow: "hidden", marginBottom: 14 }}>
          {[
            ["🌙", t("profile_dark"),  "Thème nuit",                          props.dark, function() { props.setDark(!props.dark); }],
            ["🌿", t("profile_eco"),     t("profile_eco_desc"),   eco,        function() { setEco(!eco); }],
          ].map(function(item, i, arr) {
            return (
              <div key={item[1]} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 13px", borderBottom: i < arr.length - 1 ? "1px solid " + T.bsub : "none" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: T.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{item[0]}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{item[1]}</div>
                  <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{item[2]}</div>
                </div>
                <div style={{ marginLeft: "auto" }}><Toggle on={item[3]} toggle={item[4]} /></div>
              </div>
            );
          })}
        </div>

        {/* Langue */}
        <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: .8, fontWeight: 700, marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>Langue / Language</div>
        <div style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, padding: "10px 14px", marginBottom: 14, display: "flex", gap: 10 }}>
          {[["fr","🇫🇷 Français"],["en","🇬🇧 English"]].map(function(l) {
            var active = (props.lang || "fr") === l[0];
            return (
              <button key={l[0]} onClick={function() { props.setLang && props.setLang(l[0]); }}
                style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: "1px solid " + T.border,
                  background: active ? T.accent : T.input, color: active ? "#fff" : T.sub,
                  fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
                {l[1]}
              </button>
            );
          })}
        </div>

        {/* Rayon de recherche */}
        <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: .8, fontWeight: 700, marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>{t("profile_radius_title")}</div>
        <div style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, padding: "12px 14px", marginBottom: 14 }}>
          <div style={{ fontSize: 13, color: T.text, fontFamily: "'DM Sans',sans-serif", marginBottom: 4 }}>
            📍 {t("map_search_radius")} <strong>{searchRadius >= 1000 ? (searchRadius/1000).toFixed(1) + " km" : searchRadius + " m"}</strong>
          </div>
          <div style={{ fontSize: 11, color: T.muted, fontFamily: "'DM Sans',sans-serif", marginBottom: 10 }}>S'applique à la carte et au comparateur</div>
          <div style={{ display: "flex", gap: 8 }}>
            {[300, 500, 800, 1500, 2000].map(function(r) {
              return (
                <button key={r} onClick={function() { updateRadius(r); }}
                  style={{ flex: 1, padding: "6px 0", borderRadius: 10, border: "1px solid " + T.border,
                    background: searchRadius === r ? T.accent : T.input,
                    color: searchRadius === r ? "#fff" : T.sub,
                    fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
                  {r >= 1000 ? (r/1000).toFixed(1) + "km" : r + "m"}
                </button>
              );
            })}
          </div>
        </div>

        {/* À propos */}
        <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: .8, fontWeight: 700, marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>{t("profile_about_title")}</div>
        <div style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, overflow: "hidden", marginBottom: 14 }}>
          {[
            ["ℹ️", t("profile_about_app"), "Version 1.0.0 (beta)", function() { setShowAbout(true); }],
            ["📧", t("profile_contact"),    "ugo.azoulay@gmail.com",    function() { window.location.href = "mailto:ugo.azoulay@gmail.com"; }],
            ["⭐", t("profile_rate"),       t("profile_rate_sub"),      null],
            ["🔗", t("profile_share"),    t("profile_share_sub"),     function() { if(navigator.share){ navigator.share({title:"Mobio",text:"Compare tous les VTC en un clin d'œil",url:window.location.href}); } }],
          ].map(function(item, i, arr) {
            return (
              <div key={item[1]} onClick={item[3] || undefined} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 13px", borderBottom: i < arr.length - 1 ? "1px solid " + T.bsub : "none", cursor: "pointer" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: T.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{item[0]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{item[1]}</div>
                  <div style={{ fontSize: 10, color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>{item[2]}</div>
                </div>
                <div style={{ color: T.muted, fontSize: 16 }}>{"›"}</div>
              </div>
            );
          })}
        </div>

        {/* Légal */}
        <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: .8, fontWeight: 700, marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>Légal</div>
        <div style={{ background: T.card, border: "1px solid " + T.border, borderRadius: 14, overflow: "hidden", marginBottom: 28 }}>
          {[["📋",t("profile_cgu_full"),"cgu"],["🔒",t("profile_privacy_full"),"privacy"],["🍪",t("profile_cookies"),"cookies"]].map(function(item, i, arr) {
            return (
              <div key={item[1]} onClick={function() { setLegalModal(item[2]); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 13px", borderBottom: i < arr.length - 1 ? "1px solid " + T.bsub : "none", cursor: "pointer" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: T.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{item[0]}</div>
                <div style={{ flex: 1, fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{item[1]}</div>
                <div style={{ color: T.muted, fontSize: 16 }}>{"›"}</div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Modal Légal */}
      {legalModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 400, display: "flex", alignItems: "flex-end" }} onClick={function() { setLegalModal(null); }}>
          <div style={{ background: T.card, borderRadius: "20px 20px 0 0", width: "100%", maxHeight: "85vh", display: "flex", flexDirection: "column" }} onClick={function(e) { e.stopPropagation(); }}>
            <div style={{ padding: "16px 20px 0", flexShrink: 0 }}>
              <div style={{ width: 36, height: 3, background: T.border, borderRadius: 2, margin: "0 auto 16px" }} />
              <div style={{ fontSize: 16, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif", marginBottom: 8 }}>
                {legalModal === "cgu" ? t("profile_cgu_full") : legalModal === "privacy" ? t("profile_privacy_full") : t("profile_cookies")}
              </div>
              {(legalModal === "cgu" || legalModal === "privacy") && (
                <div style={{ background: "#fff3cd", border: "1px solid #ffc107", borderRadius: 10, padding: "8px 12px", marginBottom: 12, fontSize: 11, color: "#854f0b", fontFamily: "'DM Sans',sans-serif", lineHeight: 1.5 }}>
                  
                </div>
              )}
            </div>
            <div style={{ overflowY: "auto", padding: "0 20px 20px", flex: 1 }}>
              {(legalModal === "cgu" ? CGU_TEXT : legalModal === "privacy" ? PRIVACY_TEXT : [{title:"Cookies techniques",content:"Ces cookies sont indispensables au fonctionnement de l'application. Ils ne peuvent pas être désactivés."},{title:"Cookies analytiques",content:"Ces cookies nous permettent de mesurer l'audience de l'application de façon anonyme. Vous pouvez les désactiver ci-dessous."},{title:"Vos choix",content:"Vous pouvez modifier vos préférences à tout moment depuis cette page. Le refus des cookies analytiques n'affecte pas votre utilisation de Mobio."}]).map(function(section, i) {
                return (
                  <div key={i} style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif", marginBottom: 6 }}>{section.title}</div>
                    <div style={{ fontSize: 12, color: T.sub, fontFamily: "'DM Sans',sans-serif", lineHeight: 1.6 }}>{section.content}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ padding: "12px 20px 32px", flexShrink: 0 }}>
              <button onClick={function() { setLegalModal(null); }} style={{ width: "100%", background: T.accent, color: "#fff", border: "none", borderRadius: 14, padding: 13, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal À propos */}
      {showAbout && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 400, display: "flex", alignItems: "flex-end" }} onClick={function() { setShowAbout(false); }}>
          <div style={{ background: T.card, borderRadius: "20px 20px 0 0", width: "100%", padding: "16px 20px 40px" }} onClick={function(e) { e.stopPropagation(); }}>
            <div style={{ width: 36, height: 3, background: T.border, borderRadius: 2, margin: "0 auto 20px" }} />
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <img src={ENHAX_LOGO} alt="Enhax" style={{ height: 36, marginBottom: 10, opacity: 0.85 }} />
              <div style={{ fontSize: 48, marginBottom: 10 }}>{"🚗"}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif", letterSpacing: -0.5 }}>Mobio</div>
              <div style={{ fontSize: 12, color: T.muted, marginTop: 4, fontFamily: "'DM Sans',sans-serif" }}>Version 1.0.0 (beta)</div>
            </div>
            <div style={{ background: T.input, borderRadius: 12, padding: "14px 16px", marginBottom: 14, fontSize: 13, color: T.sub, fontFamily: "'DM Sans',sans-serif", lineHeight: 1.6 }}>
              {"Mobio compare en temps réel tous les VTC et services de micro-mobilité — Uber, Bolt, Heetch, Lime, Tier et plus. Trouvez le meilleur prix en un coup d'œil, sans jongler entre plusieurs applications."}
            </div>
            <div style={{ background: T.input, borderRadius: 12, overflow: "hidden", marginBottom: 14 }}>
              {[["🚀","Fondé en","2025"],["📧","Contact","ugo.azoulay@gmail.com"],["🌍","Site web","mobio.app"]].map(function(item, i, arr) {
                return (
                  <div key={item[1]} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderBottom: i < arr.length - 1 ? "1px solid " + T.bsub : "none" }}>
                    <span style={{ fontSize: 16 }}>{item[0]}</span>
                    <span style={{ fontSize: 12, color: T.sub, fontFamily: "'DM Sans',sans-serif" }}>{item[1]}</span>
                    <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{item[2]}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 11, color: T.muted, textAlign: "center", fontFamily: "'DM Sans',sans-serif", lineHeight: 1.5, marginBottom: 14 }}>
              {"© 2025 Mobio. Tous droits réservés. Non affilié à Uber, Bolt, Heetch, Lime ou Tier."}
            </div>
            <button onClick={function() { setShowAbout(false); }} style={{ width: "100%", background: T.accent, color: "#fff", border: "none", borderRadius: 14, padding: 13, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>Fermer</button>
          </div>
        </div>
      )}

      </div>
    </div>
  );
}

// ── Favori modal ───────────────────────────────────────────────────────────
function FavModal(props) {
  var T = props.T;
  var fav = props.fav;
  var isDef = fav && (fav.id === "home" || fav.id === "work");
  var [lbl, setLbl] = useState(!isDef && fav ? fav.label : "");
  var [ico, setIco] = useState(!isDef && fav ? fav.icon : "📍");
  var [sel, setSel] = useState(fav && fav.addr ? { label: fav.addr, lat: fav.lat, lng: fav.lng } : null);
  var ICONS = ["📍", "⭐", "🏋️", "🛒", "👨‍👩‍👧", "🏥", "🎓", "❤️", "🍽️", "🎭", "🏖️", "🏢", "🎵", "🐶", "🏪", "✈️"];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 300, display: "flex", alignItems: "flex-end" }} onClick={props.onClose}>
      <div style={{ background: T.card, borderRadius: "20px 20px 0 0", width: "100%", padding: "16px 16px 36px", maxHeight: "85vh", overflowY: "auto" }} onClick={function(e) { e.stopPropagation(); }}>
        <div style={{ width: 36, height: 3, background: T.border, borderRadius: 2, margin: "0 auto 16px" }} />
        <div style={{ fontSize: 16, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif", marginBottom: 16 }}>
          {isDef ? fav.icon + " " + fav.label : "Nouveau favori"}
        </div>
        {!isDef && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: .6, fontFamily: "'DM Sans',sans-serif", marginBottom: 6 }}>Nom</div>
            <input
              value={lbl}
              onChange={function(e) { setLbl(e.target.value); }}
              placeholder="ex: Salle de sport, Parents…"
              style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid " + T.border, background: T.input, color: T.text, fontSize: 13, fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box", marginBottom: 10 }}
            />
            <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: .6, fontFamily: "'DM Sans',sans-serif", marginBottom: 8 }}>Icône</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(8,1fr)", gap: 6 }}>
              {ICONS.map(function(e) {
                return (
                  <div key={e} onClick={function() { setIco(e); }} style={{ fontSize: 22, textAlign: "center", padding: "7px 4px", borderRadius: 10, cursor: "pointer", background: ico === e ? T.accent : T.input, border: ico === e ? "2px solid " + T.accent : "2px solid transparent" }}>
                    {e}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: .6, fontFamily: "'DM Sans',sans-serif", marginBottom: 6 }}>Adresse</div>
        <AddrInput value={sel ? sel.label : ""} dot={fav && fav.id === "home" ? "#34d186" : fav && fav.id === "work" ? "#1B5EF7" : "#888"} ph={t("fav_search") || "Recherche une adresse…"} onSelect={function(s) { setSel(s); }} T={T} />
        <button
          onClick={function() {
            if (sel) {
              props.onSave(sel, isDef ? null : { label: lbl || "Favori", icon: ico });
              props.onClose();
            }
          }}
          disabled={!sel}
          style={{ width: "100%", marginTop: 16, background: sel ? T.accent : "#ccc", color: "#fff", border: "none", borderRadius: 14, padding: 14, fontSize: 14, fontWeight: 700, cursor: sel ? "pointer" : "default", fontFamily: "'DM Sans',sans-serif" }}
        >
          Sauvegarder
        </button>
      </div>
    </div>
  );
}


// ── Toast notification ─────────────────────────────────────────────────────
function Toast(props) {
  var T = props.T;
  useEffect(function() {
    var timer = setTimeout(function() { props.onClose(); }, 4000);
    return function() { clearTimeout(timer); };
  }, []);
  return (
    <div style={{
      position: "fixed", top: 60, left: "50%", transform: "translateX(-50%)",
      zIndex: 999, width: "calc(100% - 32px)", maxWidth: 358,
      background: T.card, borderRadius: 16,
      boxShadow: "0 8px 32px rgba(0,0,0,.18)",
      border: "1px solid " + T.border,
      padding: "12px 14px",
      display: "flex", alignItems: "flex-start", gap: 10,
      animation: "slideDown .3s ease",
    }}>
      <style>{"@keyframes slideDown{from{opacity:0;transform:translateX(-50%) translateY(-12px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}"}</style>
      <div style={{ fontSize: 22, flexShrink: 0 }}>{props.notif.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{props.notif.title}</div>
        <div style={{ fontSize: 12, color: T.sub, marginTop: 2, fontFamily: "'DM Sans',sans-serif", lineHeight: 1.4 }}>{props.notif.body}</div>
      </div>
      <button onClick={props.onClose} style={{ background: "none", border: "none", color: T.muted, fontSize: 18, cursor: "pointer", flexShrink: 0, lineHeight: 1 }}>×</button>
    </div>
  );
}

// ── Notification center panel ──────────────────────────────────────────────
function NotifPanel(props) {
  var T = props.T;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 400, display: "flex", flexDirection: "column" }} onClick={props.onClose}>
      <div style={{ flex: 1, background: "rgba(0,0,0,.4)" }} />
      <div
        style={{ background: T.card, borderRadius: "20px 20px 0 0", maxHeight: "75vh", overflowY: "auto", paddingBottom: 32 }}
        onClick={function(e) { e.stopPropagation(); }}
      >
        <div style={{ width: 36, height: 3, background: T.border, borderRadius: 2, margin: "12px auto 0" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px 10px" }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>Notifications</div>
          <button
            onClick={props.onMarkAll}
            style={{ background: "none", border: "none", fontSize: 12, color: T.accent, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 600 }}
          >Tout marquer lu</button>
        </div>
        {props.notifs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 20px", color: T.muted, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🔕</div>
            Aucune notification
          </div>
        ) : (
          props.notifs.map(function(n, i) {
            return (
              <div
                key={n.id}
                onClick={function() { props.onRead(n.id); }}
                style={{
                  display: "flex", alignItems: "flex-start", gap: 12,
                  padding: "12px 16px",
                  borderBottom: i < props.notifs.length - 1 ? "1px solid " + T.bsub : "none",
                  background: n.read ? "transparent" : (props.dark ? "rgba(99,102,241,.08)" : "rgba(26,26,46,.03)"),
                  cursor: "pointer",
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 12, background: T.input, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{n.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ fontSize: 13, fontWeight: n.read ? 400 : 700, color: T.text, fontFamily: "'DM Sans',sans-serif" }}>{n.title}</div>
                    {!n.read && <div style={{ width: 7, height: 7, borderRadius: "50%", background: T.accent, flexShrink: 0 }} />}
                  </div>
                  <div style={{ fontSize: 12, color: T.sub, marginTop: 2, fontFamily: "'DM Sans',sans-serif", lineHeight: 1.4 }}>{n.body}</div>
                  <div style={{ fontSize: 10, color: T.muted, marginTop: 4, fontFamily: "'DM Sans',sans-serif" }}>{n.time}</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ── App ────────────────────────────────────────────────────────────────────
function App() {
  var [tab, setTab]           = useState("compare");

  var [session, setSession]   = useState(undefined);
  var [fromAddr, setFromAddr] = useState({ label: "Recherche de ta position…", lat: 48.8566, lng: 2.3522 });
  var [geoLoading, setGeoLoading] = useState(false);

  // Fond bleu permanent sur body pour la barre de statut iPhone
  useEffect(function() {
    document.body.style.background = "#1a1a2e";
    document.documentElement.style.background = "#1a1a2e";
  });  // Pas de dépendances = s'exécute à chaque render

  // Bloquer le scroll + fond bleu plein écran
  useEffect(function() {
    var noScroll = tab === "map" || tab === "compare";
    document.body.style.overflow = noScroll ? "hidden" : "";
    document.documentElement.style.overflow = noScroll ? "hidden" : "";
    return function() {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [tab]);
  useEffect(function() {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";
    document.body.style.maxWidth = "100vw";
    document.body.style.touchAction = "pan-y";
    // Bloquer le pinch-to-zoom sauf sur la carte Mapbox
    function preventZoom(e) {
      if (e.touches && e.touches.length > 1) {
        var target = e.target;
        // Autoriser le zoom uniquement sur la carte Mapbox
        while (target) {
          if (target.classList && (target.classList.contains("mapboxgl-map") || target.classList.contains("mapboxgl-canvas"))) return;
          target = target.parentElement;
        }
        e.preventDefault();
      }
    }
    document.addEventListener("touchstart", preventZoom, { passive: false });
    return function() {
      document.removeEventListener("touchstart", preventZoom);
      document.body.style.overflowX = "";
      document.documentElement.style.overflowX = "";
    };
  }, []);

  // Suivi de la session Supabase (connexion/déconnexion en temps réel)
  useEffect(function() {
    // Supabase gère automatiquement le callback OAuth via detectSessionInUrl
    supabase.auth.getSession().then(function(result) {
      setSession(result.data.session);
    });
    var sub = supabase.auth.onAuthStateChange(function(event, newSession) {
      setSession(newSession);
      // Nettoyer l'URL après connexion OAuth
      if (event === "SIGNED_IN" && window.location.search.includes("code=")) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    });
    return function() { sub.data.subscription.unsubscribe(); };
  }, []);

  // Géolocalisation automatique au lancement
  useEffect(function() {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        var lat = pos.coords.latitude;
        var lng = pos.coords.longitude;
        // Reverse geocoding via Mapbox
        if (MAPBOX_TOKEN && MAPBOX_TOKEN !== "COLLE_TON_TOKEN_ICI") {
          fetch("https://api.mapbox.com/geocoding/v5/mapbox.places/" + lng + "," + lat + ".json?access_token=" + MAPBOX_TOKEN + "&language=fr&limit=1")
            .then(function(r) { return r.json(); })
            .then(function(data) {
              var label = data.features && data.features[0] ? data.features[0].place_name.split(",").slice(0,2).join(",") : "Ma position";
              setFromAddr({ label: label, lat: lat, lng: lng });
              setGeoLoading(false);
            })
            .catch(function() {
              setFromAddr({ label: "Ma position", lat: lat, lng: lng });
              setGeoLoading(false);
            });
        } else {
          setFromAddr({ label: "Ma position", lat: lat, lng: lng });
          setGeoLoading(false);
        }
      },
      function() {
        setGeoLoading(false);
        setFromAddr({ label: "Position non disponible — touche pour la définir", lat: 48.8566, lng: 2.3522 });
      }, // Refus ou erreur
      { timeout: 8000, maximumAge: 60000 }
    );

    // Suivi de position en continu — mise à jour uniquement si on a bougé de plus de 50m
    // pour éviter de recalculer inutilement et préserver la batterie
    var lastLat = null, lastLng = null;
    var watchId = navigator.geolocation.watchPosition(
      function(pos) {
        var lat = pos.coords.latitude;
        var lng = pos.coords.longitude;
        // Ignorer les positions avec précision trop faible (IP-based = Paris sur CodeSandbox)
        if (pos.coords.accuracy > 5000) return;
        if (lastLat !== null && distMeters(lastLat, lastLng, lat, lng) < 50) return;
        lastLat = lat; lastLng = lng;
        setFromAddr(function(prev) { return { label: prev ? prev.label : "Ma position", lat: lat, lng: lng }; });
      },
      function() {},
      { enableHighAccuracy: false, maximumAge: 15000, timeout: 10000 }
    );
    return function() { navigator.geolocation.clearWatch(watchId); };
  }, []);
  var [toAddr,   setToAddr]   = useState(null);
  var [vehicle, setVehicle]   = useState(null);
  var [favModal, setFavModal] = useState(null);
  var [onboarded, setOnboarded] = useState(!!localStorage.getItem("mobio_onboarded"));
  var showAuth = !session; // toujours montrer AuthGate si pas connecté
  var showOnboarding = !onboarded && !session; // onboarding avant AuthGate
  var [dark, setDark]         = useState(false);
  var [lang, setLang]         = useState(localStorage.getItem("mobio_lang") || "fr"); // FR par défaut
  // lang synced via localStorage
  var [searchRadius, setSearchRadius] = useState(parseInt(localStorage.getItem("mobio_radius") || "800"));

  // Gestion des utilisations hebdomadaires
  function getUsageData() {
    try {
      var data = JSON.parse(localStorage.getItem("mobio_usage") || "{}");
      var now = new Date();
      var weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)); // Lundi
      weekStart.setHours(0, 0, 0, 0);
      if (!data.weekStart || new Date(data.weekStart) < weekStart) {
        data = { weekStart: weekStart.toISOString(), count: 0 };
        localStorage.setItem("mobio_usage", JSON.stringify(data));
      }
      return data;
    } catch(e) { return { count: 0 }; }
  }

  function checkAndIncrementUsage() {
    // Connecté (même compte gratuit) → illimité pendant le 1er mois
    if (isPremium || session) return true;
    // Non connecté → limite de 2/semaine
    try {
      var data = getUsageData();
      if ((data.count || 0) >= USAGE_LIMIT) {
        setShowPaywall(true);
        return false;
      }
      data.count = (data.count || 0) + 1;
      localStorage.setItem("mobio_usage", JSON.stringify(data));
      return true;
    } catch(e) { return true; }
  }

  var USAGE_LIMIT = 2; // TEST — remettre à 10 au lancement
  var isPremium = session && session.user && session.user.user_metadata && session.user.user_metadata.premium === true;
  var [showPaywall, setShowPaywall] = useState(false);
  var [notifs, setNotifs]     = useState(NOTIF_TEMPLATES);
  var [showNotifs, setShowNotifs] = useState(false);
  var [toast, setToast]       = useState(null);

  var unreadCount = notifs.filter(function(n) { return !n.read; }).length;

  function triggerToast() {
    var unread = notifs.filter(function(n) { return !n.read; });
    if (unread.length > 0) { setToast(unread[0]); }
    else {
      var demo = { id: 99, icon: "⚡", title: "Test — Prix dynamiques détectés", body: "Des plateformes ont augmenté leurs prix. Comparez avant de partir.", time: "À l'instant", read: false };
      setToast(demo);
    }
  }

  function markAllRead() {
    setNotifs(function(prev) { return prev.map(function(n) { return Object.assign({}, n, { read: true }); }); });
  }

  function markRead(id) {
    setNotifs(function(prev) { return prev.map(function(n) { return n.id === id ? Object.assign({}, n, { read: true }) : n; }); });
  }
  var DEFAULT_FAVS = [
    { id: "home", icon: "🏠", label: t("fav_home"), addr: null, lat: null, lng: null },
    { id: "work", icon: "💼", label: t("fav_work"),   addr: null, lat: null, lng: null },
  ];

  var [favs, setFavs] = useState(DEFAULT_FAVS);

  // Charger les favoris depuis Supabase au démarrage (si connecté)
  useEffect(function() {
    if (!session || !session.user) { setFavs(DEFAULT_FAVS); return; } // pas connecté → favoris locaux par défaut, pas d'appel Supabase
    supabase.from("favorites").select("*").eq("user_id", session.user.id)
      .then(function(result) {
        if (result.error || !result.data || result.data.length === 0) return;
        // Fusionner avec les favoris par défaut (home/work), en priorité les données Supabase
        var remote = result.data;
        var merged = DEFAULT_FAVS.map(function(def) {
          var found = remote.filter(function(r) { return r.id === def.id; })[0];
          return found ? { id: found.id, icon: found.icon, label: found.label, addr: found.addr, lat: found.lat, lng: found.lng } : def;
        });
        var extras = remote.filter(function(r) { return r.id !== "home" && r.id !== "work"; })
          .map(function(r) { return { id: r.id, icon: r.icon, label: r.label, addr: r.addr, lat: r.lat, lng: r.lng }; });
        setFavs(merged.concat(extras));
      });
  }, [session]);

  var T = dark ? DARK : LIGHT;

  function upsertFav(fav) {
    if (!session) return;
    supabase.from("favorites").upsert({
      id: fav.id, user_id: session.user.id,
      icon: fav.icon, label: fav.label, addr: fav.addr, lat: fav.lat, lng: fav.lng
    }, { onConflict: "id,user_id" }).then(function(r) { if (r.error) console.error("favorites upsert", r.error); });
  }

  function saveFav(sel, custom) {
    if (favModal.mode === "new" && custom) {
      var newFav = { id: "f" + Date.now(), icon: custom.icon, label: custom.label, addr: sel.label, lat: sel.lat, lng: sel.lng };
      setFavs(function(prev) { return prev.concat([newFav]); });
      upsertFav(newFav);
    } else if (favModal.fav) {
      var updated = Object.assign({}, favModal.fav, { addr: sel.label, lat: sel.lat, lng: sel.lng });
      setFavs(function(prev) { return prev.map(function(f) { return f.id === favModal.fav.id ? updated : f; }); });
      upsertFav(updated);
    }
    setFavModal(null);
  }

  function removeFav(id) {
    setFavs(function(prev) { return prev.filter(function(f) { return f.id !== id; }); });
    if (session) supabase.from("favorites").delete().eq("id", id).eq("user_id", session.user.id).then(function(r) { if (r.error) console.error("favorites delete", r.error); });
  }

  return (
    <div style={{ width: "100%", maxWidth: "100vw", margin: "0 auto", height: "100dvh", display: "flex", flexDirection: "column", background: T.bg, position: "relative", overflow: "hidden", transition: "background .3s" }}>
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
        html, body, #root { margin: 0; padding: 0; height: 100%; overflow: hidden; background: #1a1a2e; } input, select, textarea { font-size: 16px !important; }
      `}</style>
      {showOnboarding && <Onboarding onDone={function() { localStorage.setItem("mobio_onboarded", "1"); setOnboarded(true); }} />}
      {showAuth && <AuthGate T={T} supabase={supabase} lang={lang} setLang={function(l) { setLang(l); localStorage.setItem("mobio_lang", l); }} />}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
      {tab === "compare" && <Compare T={T} lang={lang} onVehicle={setVehicle} favs={favs} onFav={function(f, m) { setFavModal({ fav: f, mode: m }); }} onBell={function() { setShowNotifs(true); }} unreadCount={unreadCount} fromAddr={fromAddr} toAddr={toAddr} setFromAddr={setFromAddr} setToAddr={setToAddr} geoLoading={geoLoading} isPremium={isPremium} session={session} onUse={function() { return checkAndIncrementUsage(); }} />}
      {tab === "map" && fromAddr && fromAddr.lat && <MapView T={T} fromAddr={fromAddr} toAddr={toAddr} onVehicle={setVehicle} setFromAddr={setFromAddr} setToAddr={setToAddr} isPremium={isPremium} session={session} searchRadius={searchRadius} onUse={function() { return checkAndIncrementUsage(); }} />}
      {tab === "map" && (!fromAddr || !fromAddr.lat) && (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#888", fontFamily: "'DM Sans',sans-serif", fontSize: 14 }}>
          📍 Localisation en cours...
        </div>
      )}
      {tab === "history" && <History T={T} lang={lang} />}
      {tab === "profile" && (
        session === undefined ? (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: T.muted, fontFamily: "'DM Sans',sans-serif" }}>Chargement…</div>
        ) : !session ? (
          <AuthScreen T={T} />
        ) : (
          <Profile T={T} session={session} favs={favs} onFav={function(f, m) { setFavModal({ fav: f, mode: m }); }} onRemoveFav={removeFav} dark={dark} setDark={setDark} onTestNotif={triggerToast} setSearchRadius={setSearchRadius} lang={lang} setLang={function(l) { setLang(l); localStorage.setItem("mobio_lang", l); }} />
        )
      )}
      </div>
      <BottomNav T={T} tab={tab} setTab={setTab} lang={lang} />
      {toast    && <Toast T={T} notif={toast} onClose={function() { setToast(null); }} />}
      {showNotifs && <NotifPanel T={T} dark={dark} notifs={notifs} onClose={function() { setShowNotifs(false); }} onMarkAll={markAllRead} onRead={markRead} />}
      {vehicle  && <Detail T={T} v={vehicle} fromAddr={fromAddr} toAddr={toAddr} onClose={function() { setVehicle(null); }} />}
      {favModal && <FavModal T={T} fav={favModal.fav} onSave={saveFav} onClose={function() { setFavModal(null); }} />}

      {showPaywall && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: T.card, borderRadius: 20, padding: 28, maxWidth: 340, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🚀</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: T.text, fontFamily: "'DM Sans',sans-serif", marginBottom: 8 }}>Tu as atteint ta limite gratuite</div>
            <div style={{ fontSize: 13, color: T.muted, fontFamily: "'DM Sans',sans-serif", marginBottom: 20, lineHeight: 1.5 }}>
              Tu as utilisé Mobio 5 fois cette semaine.<br/>Crée un compte gratuit pour continuer, ou passe Premium pour un accès illimité et la carte en temps réel sans destination.
            </div>
            <button onClick={function() { setShowPaywall(false); setTab("profile"); }}
              style={{ width: "100%", background: T.accent, color: "#fff", border: "none", borderRadius: 12, padding: "13px 0", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", marginBottom: 10 }}>
              Créer un compte gratuit
            </button>
            <button onClick={function() { setShowPaywall(false); setTab("profile"); }}
              style={{ width: "100%", background: "#1a1a2e", color: "#fff", border: "none", borderRadius: 12, padding: "13px 0", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", marginBottom: 10 }}>
              ⭐ Passer Premium — 3,99€/mois
            </button>
            <button onClick={function() { setShowPaywall(false); }}
              style={{ background: "none", border: "none", color: T.muted, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
