'use client';

import React, { useState } from 'react';
import { Sword, Users, Eye, EyeOff, RotateCcw, ShieldAlert, Crown, Lock, Castle } from 'lucide-react';

const LOL_CHAMPIONS = [
  "Aatrox", "Ahri", "Akali", "Alistar", "Amumu", "Anivia", "Annie", "Aphelios", "Ashe", "Aurelion Sol",
  "Azir", "Bard", "Bel'Veth", "Blitzcrank", "Brand", "Braum", "Briar", "Caitlyn", "Camille", "Cassiopeia",
  "Cho'Gath", "Corki", "Darius", "Diana", "Dr. Mundo", "Draven", "Ekko", "Elise", "Evelynn", "Ezreal",
  "Fiddlesticks", "Fiora", "Fizz", "Galio", "Gangplank", "Garen", "Gnar", "Gragas", "Graves", "Gwen",
  "Hecarim", "Heimerdinger", "Hwei", "Illaoi", "Irelia", "Ivern", "Janna", "Jarvan IV", "Jax", "Jayce",
  "Jhin", "Jinx", "K'Sante", "Kai'Sa", "Kalista", "Karma", "Karthus", "Kassadin", "Katarina", "Kayle",
  "Kayn", "Kennen", "Kha'Zix", "Kindred", "Kled", "Kog'Maw", "LeBlanc", "Lee Sin", "Leona", "Lillia",
  "Lissandra", "Lucian", "Lulu", "Lux", "Malphite", "Malzahar", "Maokai", "Master Yi", "Milio", "Miss Fortune",
  "Mordekaiser", "Morgana", "Naafiri", "Nami", "Nasus", "Nautilus", "Neeko", "Nidalee", "Nilah", "Nocturne",
  "Nunu & Willump", "Olaf", "Orianna", "Ornn", "Pantheon", "Poppy", "Pyke", "Qiyana", "Quinn", "Rakan",
  "Rammus", "Rek'Sai", "Rell", "Renata Glasc", "Renekton", "Rengar", "Riven", "Rumble", "Ryze", "Samira",
  "Sejuani", "Senna", "Seraphine", "Sett", "Shaco", "Shen", "Shyvana", "Singed", "Sion", "Sivir",
  "Skarner", "Smolder", "Sona", "Soraka", "Swain", "Sylas", "Syndra", "Tahm Kench", "Taliyah", "Talon",
  "Taric", "Teemo", "Thresh", "Tristana", "Trundle", "Tryndamere", "Twisted Fate", "Twitch", "Udyr", "Urgot",
  "Varus", "Vayne", "Veigar", "Vel'Koz", "Vex", "Vi", "Viego", "Viktor", "Vladimir", "Volibear", "Warwick",
  "Wukong", "Xayah", "Xerath", "Xin Zhao", "Yasuo", "Yone", "Yorick", "Yuumi", "Zac", "Zed", "Zeri",
  "Ziggs", "Zilean", "Zoe", "Zyra"
];
const LOL_CHAMPION_HINTS = {
  "Aatrox": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño constante", "Complejo de dominar"],
  "Ahri": ["A distancia", "Daño mágico", "Alta movilidad", "Daño explosivo", "Mixto"],
  "Akali": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Alistar": ["Cuerpo a cuerpo", "Resistente", "Soporte", "Control", "Sencillo de usar"],
  "Amumu": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño mágico", "Sencillo de usar"],
  "Anivia": ["A distancia", "Daño mágico", "Control", "Daño constante", "Complejo de dominar"],
  "Annie": ["A distancia", "Daño mágico", "Daño explosivo", "Control", "Sencillo de usar"],
  "Aphelios": ["A distancia", "Daño físico", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "Ashe": ["A distancia", "Daño físico", "Control", "Daño constante", "Sencillo de usar"],
  "Aurelion Sol": ["A distancia", "Daño mágico", "Daño constante", "Control", "Complejo de dominar"],
  "Azir": ["A distancia", "Daño mágico", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "Bard": ["A distancia", "Soporte", "Control", "Alta movilidad", "Complejo de dominar"],
  "Bel'Veth": ["Cuerpo a cuerpo", "Daño físico", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "Blitzcrank": ["Cuerpo a cuerpo", "Resistente", "Soporte", "Control", "Sencillo de usar"],
  "Brand": ["A distancia", "Daño mágico", "Daño constante", "Daño explosivo", "Sencillo de usar"],
  "Braum": ["Cuerpo a cuerpo", "Resistente", "Soporte", "Control", "Sencillo de usar"],
  "Briar": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Caitlyn": ["A distancia", "Daño físico", "Daño constante", "Control", "Sencillo de usar"],
  "Camille": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Cassiopeia": ["A distancia", "Daño mágico", "Daño constante", "Control", "Complejo de dominar"],
  "Cho'Gath": ["Cuerpo a cuerpo", "Resistente", "Daño mágico", "Control", "Sencillo de usar"],
  "Corki": ["A distancia", "Daño mixto", "Alta movilidad", "Daño constante", "Mixto"],
  "Darius": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño constante", "Sencillo de usar"],
  "Diana": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Daño explosivo", "Mixto"],
  "Dr. Mundo": ["Cuerpo a cuerpo", "Resistente", "Daño físico", "Daño constante", "Sencillo de usar"],
  "Draven": ["A distancia", "Daño físico", "Daño explosivo", "Daño constante", "Complejo de dominar"],
  "Ekko": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Elise": ["Mixto", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Evelynn": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Ezreal": ["A distancia", "Daño físico", "Alta movilidad", "Daño constante", "Complejo de dominar"],
  "Fiddlesticks": ["A distancia", "Daño mágico", "Control", "Daño explosivo", "Complejo de dominar"],
  "Fiora": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño constante", "Complejo de dominar"],
  "Fizz": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Galio": ["Cuerpo a cuerpo", "Resistente", "Daño mágico", "Control", "Mixto"],
  "Gangplank": ["Cuerpo a cuerpo", "Daño físico", "Daño explosivo", "Escala con el tiempo", "Complejo de dominar"],
  "Garen": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño constante", "Sencillo de usar"],
  "Gnar": ["Mixto", "Daño físico", "Control", "Alta movilidad", "Complejo de dominar"],
  "Gragas": ["Cuerpo a cuerpo", "Daño mágico", "Resistente", "Control", "Mixto"],
  "Graves": ["A distancia", "Daño físico", "Daño constante", "Alta movilidad", "Mixto"],
  "Gwen": ["Cuerpo a cuerpo", "Daño mágico", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "Hecarim": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Mixto"],
  "Heimerdinger": ["A distancia", "Daño mágico", "Control", "Daño constante", "Sencillo de usar"],
  "Hwei": ["A distancia", "Daño mágico", "Control", "Daño constante", "Complejo de dominar"],
  "Illaoi": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño constante", "Sencillo de usar"],
  "Irelia": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño constante", "Complejo de dominar"],
  "Ivern": ["A distancia", "Soporte", "Control", "Resistente", "Complejo de dominar"],
  "Janna": ["A distancia", "Soporte", "Control", "Alta movilidad", "Sencillo de usar"],
  "Jarvan IV": ["Cuerpo a cuerpo", "Daño físico", "Control", "Resistente", "Mixto"],
  "Jax": ["Cuerpo a cuerpo", "Daño físico", "Escala con el tiempo", "Daño constante", "Mixto"],
  "Jayce": ["Mixto", "Daño físico", "Daño explosivo", "Daño constante", "Complejo de dominar"],
  "Jhin": ["A distancia", "Daño físico", "Daño explosivo", "Control", "Complejo de dominar"],
  "Jinx": ["A distancia", "Daño físico", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "K'Sante": ["Cuerpo a cuerpo", "Resistente", "Daño físico", "Control", "Complejo de dominar"],
  "Kai'Sa": ["A distancia", "Daño mixto", "Alta movilidad", "Escala con el tiempo", "Complejo de dominar"],
  "Kalista": ["A distancia", "Daño físico", "Alta movilidad", "Daño constante", "Complejo de dominar"],
  "Karma": ["A distancia", "Daño mágico", "Soporte", "Control", "Mixto"],
  "Karthus": ["A distancia", "Daño mágico", "Daño constante", "Escala con el tiempo", "Sencillo de usar"],
  "Kassadin": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Escala con el tiempo", "Complejo de dominar"],
  "Katarina": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Kayle": ["A distancia", "Daño mixto", "Escala con el tiempo", "Daño constante", "Complejo de dominar"],
  "Kayn": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Mixto"],
  "Kennen": ["A distancia", "Daño mágico", "Control", "Alta movilidad", "Mixto"],
  "Kha'Zix": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Kindred": ["A distancia", "Daño físico", "Alta movilidad", "Escala con el tiempo", "Complejo de dominar"],
  "Kled": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño constante", "Mixto"],
  "Kog'Maw": ["A distancia", "Daño mixto", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "LeBlanc": ["A distancia", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Lee Sin": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Mixto", "Complejo de dominar"],
  "Leona": ["Cuerpo a cuerpo", "Resistente", "Soporte", "Control", "Sencillo de usar"],
  "Lillia": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Control", "Complejo de dominar"],
  "Lissandra": ["A distancia", "Daño mágico", "Control", "Daño explosivo", "Mixto"],
  "Lucian": ["A distancia", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Lulu": ["A distancia", "Soporte", "Control", "Mixto", "Sencillo de usar"],
  "Lux": ["A distancia", "Daño mágico", "Control", "Daño explosivo", "Sencillo de usar"],
  "Malphite": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño mágico", "Sencillo de usar"],
  "Malzahar": ["A distancia", "Daño mágico", "Control", "Daño constante", "Sencillo de usar"],
  "Maokai": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño mágico", "Mixto"],
  "Master Yi": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Escala con el tiempo", "Sencillo de usar"],
  "Milio": ["A distancia", "Soporte", "Mixto", "Control", "Sencillo de usar"],
  "Miss Fortune": ["A distancia", "Daño físico", "Daño constante", "Daño explosivo", "Sencillo de usar"],
  "Mordekaiser": ["Cuerpo a cuerpo", "Daño mágico", "Resistente", "Daño constante", "Sencillo de usar"],
  "Morgana": ["A distancia", "Daño mágico", "Control", "Soporte", "Sencillo de usar"],
  "Naafiri": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Sencillo de usar"],
  "Nami": ["A distancia", "Soporte", "Control", "Mixto", "Sencillo de usar"],
  "Nasus": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Escala con el tiempo", "Sencillo de usar"],
  "Nautilus": ["Cuerpo a cuerpo", "Resistente", "Soporte", "Control", "Sencillo de usar"],
  "Neeko": ["A distancia", "Daño mágico", "Control", "Daño explosivo", "Mixto"],
  "Nidalee": ["Mixto", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Nilah": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Escala con el tiempo", "Complejo de dominar"],
  "Nocturne": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Mixto"],
  "Nunu & Willump": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño mágico", "Sencillo de usar"],
  "Olaf": ["Cuerpo a cuerpo", "Daño físico", "Daño constante", "Resistente", "Sencillo de usar"],
  "Orianna": ["A distancia", "Daño mágico", "Control", "Daño constante", "Complejo de dominar"],
  "Ornn": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño mágico", "Sencillo de usar"],
  "Pantheon": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Sencillo de usar"],
  "Poppy": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño físico", "Mixto"],
  "Pyke": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Control", "Complejo de dominar"],
  "Qiyana": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Quinn": ["A distancia", "Daño físico", "Alta movilidad", "Daño explosivo", "Mixto"],
  "Rakan": ["Cuerpo a cuerpo", "Soporte", "Alta movilidad", "Control", "Complejo de dominar"],
  "Rammus": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño mágico", "Sencillo de usar"],
  "Rek'Sai": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Mixto"],
  "Rell": ["Cuerpo a cuerpo", "Resistente", "Soporte", "Control", "Complejo de dominar"],
  "Renata Glasc": ["A distancia", "Soporte", "Control", "Mixto", "Complejo de dominar"],
  "Renekton": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño explosivo", "Mixto"],
  "Rengar": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Riven": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Rumble": ["Cuerpo a cuerpo", "Daño mágico", "Daño constante", "Control", "Complejo de dominar"],
  "Ryze": ["A distancia", "Daño mágico", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "Samira": ["A distancia", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Sejuani": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño mágico", "Mixto"],
  "Senna": ["A distancia", "Daño físico", "Soporte", "Daño constante", "Complejo de dominar"],
  "Seraphine": ["A distancia", "Daño mágico", "Soporte", "Control", "Sencillo de usar"],
  "Sett": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño explosivo", "Sencillo de usar"],
  "Shaco": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Control", "Complejo de dominar"],
  "Shen": ["Cuerpo a cuerpo", "Resistente", "Control", "Soporte", "Mixto"],
  "Shyvana": ["Cuerpo a cuerpo", "Daño mixto", "Resistente", "Daño constante", "Mixto"],
  "Singed": ["Cuerpo a cuerpo", "Resistente", "Daño mágico", "Daño constante", "Complejo de dominar"],
  "Sion": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño físico", "Sencillo de usar"],
  "Sivir": ["A distancia", "Daño físico", "Daño constante", "Escala con el tiempo", "Sencillo de usar"],
  "Skarner": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño físico", "Mixto"],
  "Smolder": ["A distancia", "Daño físico", "Escala con el tiempo", "Daño constante", "Sencillo de usar"],
  "Sona": ["A distancia", "Soporte", "Daño mágico", "Mixto", "Sencillo de usar"],
  "Soraka": ["A distancia", "Soporte", "Mixto", "Control", "Sencillo de usar"],
  "Swain": ["A distancia", "Daño mágico", "Resistente", "Daño constante", "Mixto"],
  "Sylas": ["Cuerpo a cuerpo", "Daño mágico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Syndra": ["A distancia", "Daño mágico", "Daño explosivo", "Control", "Complejo de dominar"],
  "Tahm Kench": ["Cuerpo a cuerpo", "Resistente", "Soporte", "Control", "Mixto"],
  "Taliyah": ["A distancia", "Daño mágico", "Control", "Daño constante", "Complejo de dominar"],
  "Talon": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Taric": ["Cuerpo a cuerpo", "Soporte", "Resistente", "Control", "Mixto"],
  "Teemo": ["A distancia", "Daño mágico", "Control", "Daño constante", "Mixto"],
  "Thresh": ["A distancia", "Soporte", "Control", "Resistente", "Complejo de dominar"],
  "Tristana": ["A distancia", "Daño físico", "Alta movilidad", "Escala con el tiempo", "Sencillo de usar"],
  "Trundle": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño constante", "Sencillo de usar"],
  "Tryndamere": ["Cuerpo a cuerpo", "Daño físico", "Escala con el tiempo", "Daño constante", "Sencillo de usar"],
  "Twisted Fate": ["A distancia", "Daño mágico", "Control", "Mixto", "Complejo de dominar"],
  "Twitch": ["A distancia", "Daño físico", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "Udyr": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño constante", "Mixto"],
  "Urgot": ["A distancia", "Daño físico", "Resistente", "Daño constante", "Mixto"],
  "Varus": ["A distancia", "Daño físico", "Daño mixto", "Control", "Mixto"],
  "Vayne": ["A distancia", "Daño físico", "Alta movilidad", "Escala con el tiempo", "Complejo de dominar"],
  "Veigar": ["A distancia", "Daño mágico", "Daño explosivo", "Escala con el tiempo", "Sencillo de usar"],
  "Vel'Koz": ["A distancia", "Daño mágico", "Control", "Daño constante", "Complejo de dominar"],
  "Vex": ["A distancia", "Daño mágico", "Control", "Daño explosivo", "Sencillo de usar"],
  "Vi": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Sencillo de usar"],
  "Viego": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Viktor": ["A distancia", "Daño mágico", "Daño constante", "Escala con el tiempo", "Complejo de dominar"],
  "Vladimir": ["A distancia", "Daño mágico", "Resistente", "Escala con el tiempo", "Complejo de dominar"],
  "Volibear": ["Cuerpo a cuerpo", "Resistente", "Daño físico", "Control", "Mixto"],
  "Warwick": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Alta movilidad", "Sencillo de usar"],
  "Wukong": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Control", "Mixto"],
  "Xayah": ["A distancia", "Daño físico", "Daño constante", "Control", "Complejo de dominar"],
  "Xerath": ["A distancia", "Daño mágico", "Daño constante", "Control", "Complejo de dominar"],
  "Xin Zhao": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño constante", "Sencillo de usar"],
  "Yasuo": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Escala con el tiempo", "Complejo de dominar"],
  "Yone": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Yorick": ["Cuerpo a cuerpo", "Daño físico", "Resistente", "Daño constante", "Sencillo de usar"],
  "Yuumi": ["A distancia", "Soporte", "Mixto", "Control", "Sencillo de usar"],
  "Zac": ["Cuerpo a cuerpo", "Resistente", "Control", "Daño mágico", "Mixto"],
  "Zed": ["Cuerpo a cuerpo", "Daño físico", "Alta movilidad", "Daño explosivo", "Complejo de dominar"],
  "Zeri": ["A distancia", "Daño físico", "Alta movilidad", "Daño constante", "Complejo de dominar"],
  "Ziggs": ["A distancia", "Daño mágico", "Daño explosivo", "Control", "Sencillo de usar"],
  "Zilean": ["A distancia", "Soporte", "Control", "Mixto", "Complejo de dominar"],
  "Zoe": ["A distancia", "Daño mágico", "Daño explosivo", "Alta movilidad", "Complejo de dominar"],
  "Zyra": ["A distancia", "Daño mágico", "Control", "Daño constante", "Sencillo de usar"]
};
const LOL_CHAMPION_HINTS_CATEGORIES = {
  rol: [
    "Daño",
    "Soporte",
    "Resistente",
    "Mixto"
  ],
  rango: [
    "Cuerpo a cuerpo",
    "A distancia"
  ],
  dano: [
    "Daño físico",
    "Daño mágico",
    "Daño mixto"
  ],
  estilo: [
    "Alta movilidad",
    "Control",
    "Daño constante",
    "Daño explosivo",
    "Escala con el tiempo"
  ],
  dificultad: [
    "Sencillo de usar",
    "Complejo de dominar"
  ]
};


const CLASH_CARDS = [
  "Esqueletos", "Espíritu de Hielo", "Duendes", "Duendes con Lanza", "Murciélagos", "Zap", "Bola de Nieve",
  "Arqueras", "Caballero", "Esbirros", "Cañón", "Flechas", "Descarga", "Bombardero",
  "Gigante", "Mosquetera", "Mini P.E.K.K.A", "Montapuercos", "Valkiria", "Mago", "Torre Infernal",
  "Cohete", "Bárbaros", "Horda de Esbirros", "Recolector de Elixir", 
  "Gólem", "P.E.K.K.A", "Príncipe", "Bruja", "Globo Bombástico", "Ballesta", "Esqueleto Gigante", "Rayo",
  "Ejército de Esqueletos", "Barril de Duendes", "Bebé Dragón", "Príncipe Oscuro", "Guardias", "Tornado", "Clon",
  "Mago de Hielo", "Princesa", "Minero", "Chispitas", "Sabueso de Lava", "Leñador", "Dragón Infernal", 
  "Mago Eléctrico", "Cementerio", "Bandida", "Fantasma Real", "Megacaballero", "Arquero Mágico", "Madre Bruja",
  "Rey Esqueleto", "Reina Arquera", "El Monje", "Fénix", "Gran Minero", "Principito", "Duende Gigante", 
  "Lanzafuegos", "Sanadora Guerrera", "Dragones Esqueleto", "Electrocutadores", "Zappies", "Máquina Voladora",
  "Montacarneros", "Pescador", "Cazador", "Verdugo", "Lanzarrocas", "Cañón con Ruedas", "Gólem de Hielo"
];
const CLASH_CARD_HINTS = {
  "Esqueletos": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso temprano"],
  "Espíritu de Hielo": ["Tropa", "Ataca unidades", "Control", "Uso temprano"],
  "Duendes": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso temprano"],
  "Duendes con Lanza": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso temprano"],
  "Murciélagos": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso temprano"],
  "Zap": ["Hechizo", "Ataca unidades", "Control", "Uso frecuente"],
  "Bola de Nieve": ["Hechizo", "Ataca unidades", "Control", "Uso frecuente"],
  "Arqueras": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Caballero": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Esbirros": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Cañón": ["Estructura", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Flechas": ["Hechizo", "Ataca unidades", "Control", "Uso frecuente"],
  "Descarga": ["Hechizo", "Ataca unidades", "Control", "Uso frecuente"],
  "Bombardero": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso temprano"],

  "Gigante": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso frecuente"],
  "Mosquetera": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Mini P.E.K.K.A": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Montapuercos": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso frecuente"],
  "Valkiria": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Mago": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Torre Infernal": ["Estructura", "Ataca unidades", "Relacionado a defensa", "Uso situacional"],
  "Cohete": ["Hechizo", "Ataca estructuras", "Relacionado a ataque", "Uso situacional"],
  "Bárbaros": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Horda de Esbirros": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Recolector de Elixir": ["Estructura", "Mixto", "Apoyo", "Uso situacional"],

  "Gólem": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso avanzado"],
  "P.E.K.K.A": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso avanzado"],
  "Príncipe": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Bruja": ["Tropa", "Ataca unidades", "Apoyo", "Uso frecuente"],
  "Globo Bombástico": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso avanzado"],
  "Ballesta": ["Estructura", "Ataca estructuras", "Relacionado a ataque", "Uso situacional"],
  "Esqueleto Gigante": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso frecuente"],
  "Rayo": ["Hechizo", "Ataca unidades", "Relacionado a ataque", "Uso situacional"],
  "Ejército de Esqueletos": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso situacional"],
  "Barril de Duendes": ["Hechizo", "Ataca estructuras", "Relacionado a ataque", "Uso frecuente"],
  "Bebé Dragón": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Príncipe Oscuro": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Guardias": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso situacional"],
  "Tornado": ["Hechizo", "Ataca unidades", "Control", "Uso situacional"],
  "Clon": ["Hechizo", "Mixto", "Apoyo", "Uso situacional"],

  "Mago de Hielo": ["Tropa", "Ataca unidades", "Control", "Uso frecuente"],
  "Princesa": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Minero": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso frecuente"],
  "Chispitas": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso avanzado"],
  "Sabueso de Lava": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso avanzado"],
  "Leñador": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Dragón Infernal": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso avanzado"],
  "Mago Eléctrico": ["Tropa", "Ataca unidades", "Control", "Uso frecuente"],
  "Cementerio": ["Hechizo", "Ataca unidades", "Relacionado a ataque", "Uso avanzado"],
  "Bandida": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Fantasma Real": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Megacaballero": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso avanzado"],
  "Arquero Mágico": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Madre Bruja": ["Tropa", "Ataca unidades", "Apoyo", "Uso situacional"],

  "Rey Esqueleto": ["Tropa", "Ataca unidades", "Apoyo", "Uso avanzado"],
  "Reina Arquera": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso avanzado"],
  "El Monje": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso avanzado"],
  "Fénix": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso avanzado"],
  "Gran Minero": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso avanzado"],
  "Principito": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso avanzado"],
  "Duende Gigante": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso frecuente"],

  "Lanzafuegos": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Sanadora Guerrera": ["Tropa", "Ataca unidades", "Apoyo", "Uso situacional"],
  "Dragones Esqueleto": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Electrocutadores": ["Tropa", "Ataca unidades", "Control", "Uso frecuente"],
  "Zappies": ["Tropa", "Ataca unidades", "Control", "Uso frecuente"],
  "Máquina Voladora": ["Tropa", "Ataca unidades", "Relacionado a ataque", "Uso frecuente"],
  "Montacarneros": ["Tropa", "Ataca estructuras", "Relacionado a ataque", "Uso frecuente"],
  "Pescador": ["Tropa", "Ataca unidades", "Control", "Uso situacional"],
  "Cazador": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Verdugo": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso frecuente"],
  "Lanzarrocas": ["Estructura", "Ataca unidades", "Relacionado a defensa", "Uso situacional"],
  "Cañón con Ruedas": ["Estructura", "Ataca unidades", "Relacionado a defensa", "Uso situacional"],
  "Gólem de Hielo": ["Tropa", "Ataca unidades", "Relacionado a defensa", "Uso temprano"]
};
const CLASH_CARD_HINTS_CATEGORIES = {
  "tipo": [
    "Tropa",
    "Hechizo",
    "Estructura"
  ],
  "objetivo": [
    "Ataca unidades",
    "Ataca estructuras",
    "Mixto"
  ],
  "funcion": [
    "Relacionado a ataque",
    "Relacionado a defensa",
    "Control",
    "Apoyo"
  ],
  "progresion": [
    "Uso temprano",
    "Uso frecuente",
    "Uso avanzado",
    "Uso situacional"
  ]
}

const MINECRAFT_ELEMENTS = [
  // Mobs
  "Zombi",
  "Zombi Aldeano",
  "Esqueleto",
  "Esqueleto Wither",
  "Creeper",
  "Creeper Cargado",
  "Araña",
  "Araña de Cueva",
  "Enderman",
  "Aldeano",
  "Iron Golem",
  "Snow Golem",
  "Wither",
  "Ender Dragon",
  "Cerdo",
  "Vaca",
  "Oveja",
  "Gallina",
  "Caballo",
  "Lobo",
  "Gato",
  "Slime",
  "Magma Cube",
  "Blaze",
  "Ghast",

  // Bloques
  "Tierra",
  "Césped",
  "Podzol",
  "Piedra",
  "Granito",
  "Diorita",
  "Andesita",
  "Madera de Roble",
  "Madera de Abedul",
  "Madera de Abeto",
  "Madera de Jungla",
  "Tablones de Roble",
  "Arena",
  "Arena Roja",
  "Grava",
  "Obsidiana",
  "Bedrock",
  "Bloque de Carbón",
  "Bloque de Hierro",
  "Bloque de Oro",
  "Bloque de Diamante",
  "Bloque de Netherite",
  "Ladrillos",
  "Ladrillos de Piedra",
  "Ladrillos del Nether",
  "Bloque de Cuarzo",
  "Redstone",
  "Lámpara de Redstone",
  "Pistón",
  "Pistón Pegajoso",
  "Hopper",
  "Dispensador",
  "Observador",
  "Puerta de Hierro",
  "Puerta de Roble",
  "Cristal",
  "Cristal Tintado",
  "Hielo",
  "Hielo Compacto",
  "Hielo Azul",
  "Terracota",
  "Terracota Blanca",
  "Terracota Roja",

  // Ítems
  "Espada de Madera",
  "Espada de Piedra",
  "Espada de Hierro",
  "Espada de Diamante",
  "Espada de Netherite",
  "Pico de Madera",
  "Pico de Piedra",
  "Pico de Hierro",
  "Pico de Diamante",
  "Hacha de Hierro",
  "Pala de Hierro",
  "Azada de Diamante",
  "Armadura de Cuero",
  "Armadura de Hierro",
  "Armadura de Diamante",
  "Casco de Netherite",
  "Arco",
  "Ballesta",
  "Flecha",
  "Flecha Espectral",
  "Escudo",
  "Manzana",
  "Manzana Dorada",
  "Pan",
  "Zanahoria",
  "Zanahoria Dorada",
  "Carne Asada",
  "Antorcha",
  "Antorcha de Redstone",
  "Cama",
  "Mesa de Crafteo",
  "Horno",
  "Horno de Fundición",
  "Yunque",
  "Cofre",
  "Cofre Trampa",
  "Cubo",
  "Cubo con Agua",
  "Cubo con Lava",
  "Cubo con Leche",
  "Perla de Ender",
  "Ojo de Ender",
  "Papel",
  "Libro",
  "Libro Encantado",
  "Mapa",
  "Brújula",
  "Reloj",
  "Fuegos Artificiales"
];
const MINECRAFT_HINTS = {
  // Mobs
  "Zombi": ["Mob", "Hostil", "Relacionado a combate", "Uso frecuente"],
  "Zombi Aldeano": ["Mob", "Hostil", "Uso situacional", "Relacionado a combate"],
  "Esqueleto": ["Mob", "Hostil", "Relacionado a combate", "Uso frecuente"],
  "Esqueleto Wither": ["Mob", "Hostil", "Uso avanzado", "Relacionado a combate"],
  "Creeper": ["Mob", "Hostil", "Uso frecuente", "Relacionado a combate"],
  "Creeper Cargado": ["Mob", "Hostil", "Uso avanzado", "Uso situacional"],
  "Araña": ["Mob", "Hostil", "Relacionado a combate", "Uso frecuente"],
  "Araña de Cueva": ["Mob", "Hostil", "Uso situacional", "Relacionado a combate"],
  "Enderman": ["Mob", "Neutral", "Relacionado a exploración", "Uso frecuente"],
  "Aldeano": ["Mob", "Pacífico", "Relacionado a crafteo", "Uso frecuente"],
  "Iron Golem": ["Mob", "Neutral", "Relacionado a defensa", "Uso frecuente"],
  "Snow Golem": ["Mob", "Neutral", "Decorativo", "Uso situacional"],
  "Wither": ["Mob", "Hostil", "Uso avanzado", "Relacionado a combate"],
  "Ender Dragon": ["Mob", "Hostil", "Uso avanzado", "Relacionado a combate"],
  "Cerdo": ["Mob", "Pacífico", "Uso temprano", "Uso frecuente"],
  "Vaca": ["Mob", "Pacífico", "Uso temprano", "Uso frecuente"],
  "Oveja": ["Mob", "Pacífico", "Uso temprano", "Uso frecuente"],
  "Gallina": ["Mob", "Pacífico", "Uso temprano", "Uso frecuente"],
  "Caballo": ["Mob", "Neutral", "Relacionado a exploración", "Uso frecuente"],
  "Lobo": ["Mob", "Neutral", "Relacionado a combate", "Uso situacional"],
  "Gato": ["Mob", "Pacífico", "Decorativo", "Uso situacional"],
  "Slime": ["Mob", "Hostil", "Relacionado a crafteo", "Uso frecuente"],
  "Magma Cube": ["Mob", "Hostil", "Uso avanzado", "Uso situacional"],
  "Blaze": ["Mob", "Hostil", "Uso avanzado", "Relacionado a combate"],
  "Ghast": ["Mob", "Hostil", "Uso avanzado", "Relacionado a combate"],

  // Bloques
  "Tierra": ["Bloque", "Uso temprano", "Uso frecuente", "Funcional"],
  "Césped": ["Bloque", "Decorativo", "Uso frecuente"],
  "Podzol": ["Bloque", "Decorativo", "Uso situacional"],
  "Piedra": ["Bloque", "Uso temprano", "Uso frecuente", "Funcional"],
  "Granito": ["Bloque", "Decorativo", "Uso frecuente"],
  "Diorita": ["Bloque", "Decorativo", "Uso frecuente"],
  "Andesita": ["Bloque", "Decorativo", "Uso frecuente"],
  "Madera de Roble": ["Bloque", "Uso temprano", "Relacionado a crafteo", "Uso frecuente"],
  "Madera de Abedul": ["Bloque", "Uso temprano", "Decorativo", "Uso frecuente"],
  "Madera de Abeto": ["Bloque", "Uso temprano", "Decorativo", "Uso frecuente"],
  "Madera de Jungla": ["Bloque", "Uso temprano", "Decorativo", "Uso situacional"],
  "Tablones de Roble": ["Bloque", "Uso temprano", "Relacionado a crafteo", "Uso frecuente"],
  "Arena": ["Bloque", "Uso temprano", "Relacionado a crafteo", "Uso frecuente"],
  "Arena Roja": ["Bloque", "Decorativo", "Uso situacional"],
  "Grava": ["Bloque", "Uso temprano", "Uso frecuente"],
  "Obsidiana": ["Bloque", "Uso avanzado", "Relacionado a exploración", "Uso frecuente"],
  "Bedrock": ["Bloque", "Uso avanzado", "Uso situacional"],
  "Bloque de Carbón": ["Bloque", "Relacionado a crafteo", "Uso frecuente"],
  "Bloque de Hierro": ["Bloque", "Relacionado a crafteo", "Uso frecuente"],
  "Bloque de Oro": ["Bloque", "Relacionado a crafteo", "Uso frecuente"],
  "Bloque de Diamante": ["Bloque", "Uso avanzado", "Relacionado a crafteo"],
  "Bloque de Netherite": ["Bloque", "Uso avanzado", "Relacionado a crafteo"],
  "Ladrillos": ["Bloque", "Decorativo", "Uso frecuente"],
  "Ladrillos de Piedra": ["Bloque", "Decorativo", "Uso frecuente"],
  "Ladrillos del Nether": ["Bloque", "Decorativo", "Uso situacional"],
  "Bloque de Cuarzo": ["Bloque", "Decorativo", "Uso frecuente"],
  "Redstone": ["Bloque", "Relacionado a crafteo", "Uso avanzado"],
  "Lámpara de Redstone": ["Bloque", "Funcional", "Uso situacional"],
  "Pistón": ["Bloque", "Funcional", "Uso avanzado"],
  "Pistón Pegajoso": ["Bloque", "Funcional", "Uso avanzado"],
  "Hopper": ["Bloque", "Funcional", "Uso avanzado"],
  "Dispensador": ["Bloque", "Funcional", "Uso avanzado"],
  "Observador": ["Bloque", "Funcional", "Uso avanzado"],
  "Puerta de Hierro": ["Bloque", "Funcional", "Uso frecuente"],
  "Puerta de Roble": ["Bloque", "Funcional", "Uso temprano"],
  "Cristal": ["Bloque", "Decorativo", "Uso frecuente"],
  "Cristal Tintado": ["Bloque", "Decorativo", "Uso situacional"],
  "Hielo": ["Bloque", "Decorativo", "Uso situacional"],
  "Hielo Compacto": ["Bloque", "Uso avanzado", "Uso situacional"],
  "Hielo Azul": ["Bloque", "Uso avanzado", "Uso situacional"],
  "Terracota": ["Bloque", "Decorativo", "Uso frecuente"],
  "Terracota Blanca": ["Bloque", "Decorativo", "Uso frecuente"],
  "Terracota Roja": ["Bloque", "Decorativo", "Uso frecuente"],

  // Ítems
  "Espada de Madera": ["Ítem", "Relacionado a combate", "Uso temprano"],
  "Espada de Piedra": ["Ítem", "Relacionado a combate", "Uso temprano"],
  "Espada de Hierro": ["Ítem", "Relacionado a combate", "Uso frecuente"],
  "Espada de Diamante": ["Ítem", "Relacionado a combate", "Uso avanzado"],
  "Espada de Netherite": ["Ítem", "Relacionado a combate", "Uso avanzado"],
  "Pico de Madera": ["Ítem", "Relacionado a crafteo", "Uso temprano"],
  "Pico de Piedra": ["Ítem", "Relacionado a crafteo", "Uso temprano"],
  "Pico de Hierro": ["Ítem", "Relacionado a crafteo", "Uso frecuente"],
  "Pico de Diamante": ["Ítem", "Relacionado a crafteo", "Uso avanzado"],
  "Hacha de Hierro": ["Ítem", "Relacionado a crafteo", "Uso frecuente"],
  "Pala de Hierro": ["Ítem", "Relacionado a crafteo", "Uso frecuente"],
  "Azada de Diamante": ["Ítem", "Relacionado a crafteo", "Uso avanzado"],
  "Armadura de Cuero": ["Ítem", "Relacionado a combate", "Uso temprano"],
  "Armadura de Hierro": ["Ítem", "Relacionado a combate", "Uso frecuente"],
  "Armadura de Diamante": ["Ítem", "Relacionado a combate", "Uso avanzado"],
  "Casco de Netherite": ["Ítem", "Relacionado a combate", "Uso avanzado"],
  "Arco": ["Ítem", "Relacionado a combate", "Uso frecuente"],
  "Ballesta": ["Ítem", "Relacionado a combate", "Uso avanzado"],
  "Flecha": ["Ítem", "Relacionado a combate", "Uso frecuente"],
  "Flecha Espectral": ["Ítem", "Relacionado a combate", "Uso situacional"],
  "Escudo": ["Ítem", "Relacionado a combate", "Uso frecuente"],
  "Manzana": ["Ítem", "Uso temprano", "Uso frecuente"],
  "Manzana Dorada": ["Ítem", "Uso avanzado", "Uso situacional"],
  "Pan": ["Ítem", "Uso temprano", "Uso frecuente"],
  "Zanahoria": ["Ítem", "Uso temprano", "Uso frecuente"],
  "Zanahoria Dorada": ["Ítem", "Uso avanzado", "Uso situacional"],
  "Carne Asada": ["Ítem", "Uso frecuente", "Relacionado a supervivencia"],
  "Antorcha": ["Ítem", "Uso temprano", "Uso frecuente"],
  "Antorcha de Redstone": ["Ítem", "Relacionado a crafteo", "Uso avanzado"],
  "Cama": ["Ítem", "Uso temprano", "Uso frecuente"],
  "Mesa de Crafteo": ["Ítem", "Relacionado a crafteo", "Uso frecuente"],
  "Horno": ["Ítem", "Relacionado a crafteo", "Uso frecuente"],
  "Horno de Fundición": ["Ítem", "Relacionado a crafteo", "Uso avanzado"],
  "Yunque": ["Ítem", "Relacionado a crafteo", "Uso avanzado"],
  "Cofre": ["Ítem", "Relacionado a crafteo", "Uso frecuente"],
  "Cofre Trampa": ["Ítem", "Relacionado a crafteo", "Uso situacional"],
  "Cubo": ["Ítem", "Uso frecuente", "Relacionado a exploración"],
  "Cubo con Agua": ["Ítem", "Uso frecuente", "Relacionado a exploración"],
  "Cubo con Lava": ["Ítem", "Uso situacional", "Relacionado a exploración"],
  "Cubo con Leche": ["Ítem", "Uso situacional", "Relacionado a supervivencia"],
  "Perla de Ender": ["Ítem", "Uso avanzado", "Relacionado a exploración"],
  "Ojo de Ender": ["Ítem", "Uso avanzado", "Relacionado a exploración"],
  "Papel": ["Ítem", "Relacionado a crafteo", "Uso situacional"],
  "Libro": ["Ítem", "Relacionado a crafteo", "Uso situacional"],
  "Libro Encantado": ["Ítem", "Uso avanzado", "Uso situacional"],
  "Mapa": ["Ítem", "Relacionado a exploración", "Uso situacional"],
  "Brújula": ["Ítem", "Relacionado a exploración", "Uso situacional"],
  "Reloj": ["Ítem", "Relacionado a exploración", "Uso situacional"],
  "Fuegos Artificiales": ["Ítem", "Uso situacional", "Decorativo"]
};
const MINECRAFT_HINTS_CATEGORIES = {
  "tipo": [
    "Mob",
    "Bloque",
    "Ítem"
  ],
  "naturaleza": [
    "Hostil",
    "Pacífico",
    "Neutral"
  ],
  "funcion": [
    "Relacionado a combate",
    "Relacionado a crafteo",
    "Relacionado a exploración",
    "Decorativo",
    "Funcional",
    "Relacionado a supervivencia"
  ],
  "progresion": [
    "Uso temprano",
    "Uso frecuente",
    "Uso avanzado",
    "Uso situacional"
  ]
}



export default function App() {
  // Estados del juego: 'setup', 'pass', 'reveal', 'playing', 'finished'
  const [gameState, setGameState] = useState('setup');
  const [playerCount, setPlayerCount] = useState(4);
  const [impostorCount, setImpostorCount] = useState(1);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [impostorIndices, setImpostorIndices] = useState<number[]>([]);
  const [currentSecretItem, setCurrentSecretItem] = useState('');
  const [isRevealing, setIsRevealing] = useState(false);
  
  // Nuevo estado para elegir el modo de juego
  const [gameMode, setGameMode] = useState('lol'); // 'lol', 'clash', 'minecraft' o 'custom'
  const [customInput, setCustomInput] = useState('');
  const [customElements, setCustomElements] = useState<string[]>([]);
  const [hintsEnabled, setHintsEnabled] = useState(false);
  const [impostorHints, setImpostorHints] = useState<{[key: number]: {hint: string, category: string}}>({}); // Almacena pista y categoría para cada impostor
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [customHints, setCustomHints] = useState<{[key: string]: string[]}>({});
  const [customCategories, setCustomCategories] = useState<{[key: string]: string[]}>({});
  const [randomImpostors, setRandomImpostors] = useState(false);
  const [minRandomImpostors, setMinRandomImpostors] = useState(1);
  const [maxRandomImpostors, setMaxRandomImpostors] = useState(2);

  // Configuración dinámica según el modo
  const getGameConfig = () => {
    if (gameMode === 'lol') {
      return { 
        title: 'Impostor LoL', 
        itemLabel: 'Campeón', 
        list: Object.keys(LOL_CHAMPION_HINTS), 
        hints: LOL_CHAMPION_HINTS,
        icon: <Sword size={48} className="text-yellow-500" /> 
      };
    } else if (gameMode === 'clash') {
      return { 
        title: 'Impostor Clash', 
        itemLabel: 'Carta', 
        list: Object.keys(CLASH_CARD_HINTS), 
        hints: CLASH_CARD_HINTS,
        icon: <Castle size={48} className="text-blue-400" /> 
      };
    } else if (gameMode === 'minecraft') {
      return { 
        title: 'Impostor Minecraft', 
        itemLabel: 'Elemento', 
        list: Object.keys(MINECRAFT_HINTS), 
        hints: MINECRAFT_HINTS,
        icon: <Lock size={48} className="text-green-500" /> 
      };
    } else {
      return { 
        title: 'Impostor Personalizado', 
        itemLabel: 'Elemento', 
        list: customElements, 
        hints: customHints,
        icon: <Crown size={48} className="text-purple-500" /> 
      };
    }
  };

  const config = getGameConfig();

  // Iniciar el juego
  const startGame = () => {
    const list = config.list;
    if (list.length === 0) {
      alert('Por favor ingresa al menos un elemento');
      return;
    }
    
    // Determinar el número de impostores
    let finalImpostorCount = impostorCount;
    if (randomImpostors) {
      // Generar un número aleatorio entre el mínimo y el máximo configurado
      const range = maxRandomImpostors - minRandomImpostors + 1;
      finalImpostorCount = Math.floor(Math.random() * range) + minRandomImpostors;
    }
    
    if (finalImpostorCount >= playerCount) {
      alert('El número de impostores debe ser menor al número de jugadores');
      return;
    }
    const randomItem = list[Math.floor(Math.random() * list.length)];
    
    // Generar múltiples impostores aleatorios sin repetir
    const impostors: number[] = [];
    while (impostors.length < finalImpostorCount) {
      const randomImpostor = Math.floor(Math.random() * playerCount) + 1;
      if (!impostors.includes(randomImpostor)) {
        impostors.push(randomImpostor);
      }
    }
    
    // Generar pistas aleatorias para cada impostor (solo si las pistas están habilitadas)
    const hintsMap: {[key: number]: {hint: string, category: string}} = {};
    if (hintsEnabled) {
      const hints = config.hints[randomItem as keyof typeof config.hints] as string[] | undefined;
      const categories = gameMode === 'lol' ? LOL_CHAMPION_HINTS_CATEGORIES : gameMode === 'clash' ? CLASH_CARD_HINTS_CATEGORIES : gameMode === 'minecraft' ? MINECRAFT_HINTS_CATEGORIES : customCategories;
      
      if (hints) {
        impostors.forEach(impostorIndex => {
          // Seleccionar una pista aleatoria
          const randomHint = hints[Math.floor(Math.random() * hints.length)];
          
          // Encontrar la categoría de esta pista
          let categoryName = '';
          for (const [catKey, catValues] of Object.entries(categories)) {
            if (catValues.includes(randomHint)) {
              categoryName = catKey;
              break;
            }
          }
          
          hintsMap[impostorIndex] = { hint: randomHint, category: categoryName };
        });
      }
    }
    
    setCurrentSecretItem(randomItem);
    setImpostorIndices(impostors);
    setImpostorHints(hintsMap);
    setCurrentPlayer(1);
    setGameState('pass');
  };

  // Procesar elementos personalizados
  const handleCustomInput = (value: string) => {
    setCustomInput(value);
    
    // Intentar parsear como JSON primero
    try {
      const parsed = JSON.parse(value);
      if (parsed.elementos && Array.isArray(parsed.elementos)) {
        setCustomElements(parsed.elementos);
        setCustomHints(parsed.pistas || {});
        setCustomCategories(parsed.categorias || {});
        return;
      }
    } catch (e) {
      // No es JSON válido, procesar como CSV
    }
    
    // Procesar como lista separada por comas
    const elements = value
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
    setCustomElements(elements);
    setCustomHints({});
    setCustomCategories({});
  };

  // Ir al siguiente jugador
  const nextPlayer = () => {
    if (currentPlayer >= playerCount) {
      setGameState('playing');
    } else {
      setCurrentPlayer(prev => prev + 1);
      setGameState('pass');
    }
    setIsRevealing(false);
  };

  // Reiniciar todo
  const resetGame = () => {
    setGameState('setup');
    setImpostorIndices([]);
    setCurrentSecretItem('');
    setCurrentPlayer(1);
  };

  // Copiar texto al portapapeles
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Generar ejemplo para IA
  const getAIExample = () => {
    if (hintsEnabled) {
      return `Dame una lista en formato JSON para un juego de impostores sobre [TU TEMA]. Necesito:
- Una lista de elementos
- Para cada elemento, 4 pistas organizadas en categorías
- Las categorías deben tener nombres descriptivos

Formato exacto:
{
  "elementos": ["Elemento1", "Elemento2", "Elemento3"],
  "pistas": {
    "Elemento1": ["Pista tipo 1", "Pista tipo 2", "Pista tipo 3", "Pista tipo 4"],
    "Elemento2": ["Pista tipo 1", "Pista tipo 2", "Pista tipo 3", "Pista tipo 4"]
  },
  "categorias": {
    "categoria1": ["Pista tipo 1"],
    "categoria2": ["Pista tipo 2"],
    "categoria3": ["Pista tipo 3"],
    "categoria4": ["Pista tipo 4"]
  }
}

Ejemplo con frutas:
{
  "elementos": ["Manzana", "Plátano", "Fresa"],
  "pistas": {
    "Manzana": ["Fruta", "Roja o verde", "Dulce", "Común"],
    "Plátano": ["Fruta", "Amarilla", "Dulce", "Tropical"],
    "Fresa": ["Fruta", "Roja", "Dulce y ácida", "Pequeña"]
  },
  "categorias": {
    "tipo": ["Fruta"],
    "color": ["Roja o verde", "Amarilla", "Roja"],
    "sabor": ["Dulce", "Dulce y ácida"],
    "caracteristica": ["Común", "Tropical", "Pequeña"]
  }
}`;
    } else {
      return `Dame una lista de elementos sobre [TU TEMA] para un juego de impostores.
Solo necesito los nombres separados por comas.

Ejemplo con frutas:
Manzana, Plátano, Fresa, Naranja, Uva, Sandía, Melón, Piña`;
    }
  };

  // Renderizado de la pantalla de Configuración
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-slate-900 text-blue-100 flex flex-col items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-slate-800 border-2 border-slate-600 rounded-xl shadow-2xl shadow-blue-900/50 p-8 relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${gameMode === 'lol' ? 'from-blue-900 via-yellow-500 to-blue-900' : gameMode === 'clash' ? 'from-blue-900 via-red-500 to-blue-900' : gameMode === 'minecraft' ? 'from-green-900 via-green-500 to-green-900' : 'from-purple-900 via-purple-500 to-purple-900'}`}></div>
          
          <div className="flex justify-center mb-6">
            <div className={`p-4 bg-slate-900 rounded-full border shadow-lg transition-colors duration-300 ${gameMode === 'lol' ? 'border-yellow-600/50 shadow-yellow-500/20' : gameMode === 'clash' ? 'border-red-600/50 shadow-red-500/20' : gameMode === 'minecraft' ? 'border-green-600/50 shadow-green-500/20' : 'border-purple-600/50 shadow-purple-500/20'}`}>
              {config.icon}
            </div>
          </div>

          <h1 className="text-4xl font-bold text-center mb-2 text-white uppercase tracking-wider">
            {config.title}
          </h1>
          <p className="text-center text-blue-300 mb-8 text-sm">
            Encuentra al que no conoce {gameMode === 'lol' ? 'al campeón' : gameMode === 'clash' ? 'la carta' : gameMode === 'minecraft' ? 'el elemento' : 'el elemento'}
          </p>

          <div className="space-y-6">
            {/* Selector de Juego */}
            <div className="grid grid-cols-2 bg-slate-900 p-1 rounded-lg border border-slate-700 gap-1">
              <button
                onClick={() => setGameMode('lol')}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === 'lol' 
                    ? 'bg-yellow-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                LoL
              </button>
              <button
                onClick={() => setGameMode('clash')}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === 'clash' 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Clash
              </button>
              <button
                onClick={() => setGameMode('minecraft')}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === 'minecraft' 
                    ? 'bg-green-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Minecraft
              </button>
              <button
                onClick={() => setGameMode('custom')}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === 'custom' 
                    ? 'bg-purple-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Personalizado
              </button>
            </div>

            {/* Input para modo personalizado */}
            {gameMode === 'custom' && (
              <div className="space-y-3">
                {/* Toggle de Pistas para personalizado */}
                <div className="flex items-center justify-between">
                  <label className="text-purple-300 font-semibold uppercase text-xs tracking-widest">Pistas</label>
                  <button
                    onClick={() => setHintsEnabled(!hintsEnabled)}
                    className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${
                      hintsEnabled
                        ? 'bg-green-600 hover:bg-green-500 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {hintsEnabled ? '✓ Activadas' : 'Desactivadas'}
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-purple-300 font-semibold uppercase text-xs tracking-widest">Ingresa tus elementos</label>
                    <button
                      onClick={() => setShowHelpModal(true)}
                      className="px-3 py-1 bg-purple-900/50 hover:bg-purple-800/50 text-purple-300 text-xs rounded border border-purple-600/50 transition-colors"
                    >
                      ? Ayuda
                    </button>
                  </div>
                  <textarea
                    value={customInput}
                    onChange={(e) => handleCustomInput(e.target.value)}
                    placeholder={hintsEnabled ? 'Pega aquí el JSON generado por la IA...' : 'Elemento1, Elemento2, Elemento3, ...'}
                    className="w-full px-4 py-3 bg-slate-900 border border-purple-600/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none font-mono text-sm"
                    rows={hintsEnabled ? 6 : 3}
                  />
                  {customElements.length > 0 && (
                    <p className="text-xs text-purple-400">
                      {customElements.length} elemento{customElements.length !== 1 ? 's' : ''} detectado{customElements.length !== 1 ? 's' : ''}
                      {hintsEnabled && Object.keys(customHints).length > 0 && ` con pistas`}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Selector de Jugadores */}
            <div className="flex flex-col space-y-2">
              <label className="text-blue-200 font-semibold uppercase text-xs tracking-widest">Número de Jugadores</label>
              <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2 border border-slate-700">
                <button 
                  onClick={() => {
                    const newCount = Math.max(3, playerCount - 1);
                    setPlayerCount(newCount);
                    if (maxRandomImpostors >= newCount) {
                      setMaxRandomImpostors(Math.max(1, newCount - 1));
                    }
                    if (minRandomImpostors >= newCount) {
                      setMinRandomImpostors(Math.max(1, newCount - 1));
                    }
                  }}
                  className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                >
                  -
                </button>
                <span className="text-3xl font-bold text-white">{playerCount}</span>
                <button 
                  onClick={() => {
                    const newCount = Math.min(20, playerCount + 1);
                    setPlayerCount(newCount);
                  }}
                  className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Selector de Impostores */}
            <div className="flex flex-col space-y-2">
              <label className="text-red-200 font-semibold uppercase text-xs tracking-widest">Número de Impostores</label>
              
              {/* Botón de modo aleatorio */}
              <button
                onClick={() => setRandomImpostors(!randomImpostors)}
                className={`w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all transform active:scale-95 ${
                  randomImpostors
                    ? 'bg-orange-600 hover:bg-orange-500 text-white border-2 border-orange-400 shadow-lg shadow-orange-900/50'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-2 border-slate-700'
                }`}
              >
                {randomImpostors ? '🎲 Impostores Al Azar (Nadie sabe cuántos)' : '🎲 Impostores Al Azar'}
              </button>
              
              {/* Selector numérico (solo visible si no es aleatorio) */}
              {!randomImpostors && (
                <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2 border border-slate-700">
                  <button 
                    onClick={() => setImpostorCount(Math.max(1, impostorCount - 1))}
                    className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                  >
                    -
                  </button>
                  <span className="text-3xl font-bold text-white">{impostorCount}</span>
                  <button 
                    onClick={() => setImpostorCount(Math.min(playerCount - 1, impostorCount + 1))}
                    className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                  >
                    +
                  </button>
                </div>
              )}
              
              {/* Slider para rango mínimo y máximo (solo visible en modo aleatorio) */}
              {randomImpostors && (
                <div className="bg-slate-900 rounded-lg p-4 border border-orange-600/50 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-orange-300 text-sm font-semibold">Rango: {minRandomImpostors} a {maxRandomImpostors}</span>
                    <span className="text-orange-400 text-xs">(máximo {playerCount - 1})</span>
                  </div>
                  
                  {/* Slider para mínimo */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-orange-200 text-xs uppercase tracking-wider">Mínimo</label>
                      <span className="text-orange-400 font-bold">{minRandomImpostors}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max={maxRandomImpostors}
                      value={minRandomImpostors}
                      onChange={(e) => setMinRandomImpostors(Number(e.target.value))}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                  </div>
                  
                  {/* Slider para máximo */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-orange-200 text-xs uppercase tracking-wider">Máximo</label>
                      <span className="text-orange-400 font-bold">{maxRandomImpostors}</span>
                    </div>
                    <input
                      type="range"
                      min={minRandomImpostors}
                      max={playerCount - 1}
                      value={maxRandomImpostors}
                      onChange={(e) => setMaxRandomImpostors(Number(e.target.value))}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                  </div>
                  
                  <p className="text-xs text-orange-400 text-center">
                    El número de impostores será sorpresa entre {minRandomImpostors} y {maxRandomImpostors}
                  </p>
                </div>
              )}
            </div>

            {/* Toggle de Pistas */}
            {gameMode !== 'custom' && (
              <div className="flex flex-col space-y-2">
                <label className="text-green-200 font-semibold uppercase text-xs tracking-widest">Pistas</label>
                <button
                  onClick={() => setHintsEnabled(!hintsEnabled)}
                  className={`w-full py-4 rounded-lg font-bold text-sm uppercase tracking-wider transition-all transform active:scale-95 ${
                    hintsEnabled
                      ? 'bg-green-600 hover:bg-green-500 text-white border-2 border-green-400 shadow-lg shadow-green-900/50'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-2 border-slate-700'
                  }`}
                >
                  {hintsEnabled ? '✓ Pistas Activadas' : 'Pistas Desactivadas'}
                </button>
                {hintsEnabled && (
                  <p className="text-xs text-green-400 text-center">
                    {gameMode === 'custom' 
                      ? 'Solo los impostores verán una pista aleatoria (requiere formato JSON con pistas)'
                      : 'Solo los impostores verán una pista aleatoria con su categoría'
                    }
                  </p>
                )}
              </div>
            )}

            <button 
              onClick={startGame}
              className={`w-full py-4 font-bold text-lg uppercase tracking-widest rounded border shadow-lg transition-all transform active:scale-95 text-white
                ${gameMode === 'lol' 
                  ? 'bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 border-blue-400 shadow-blue-900/50'
                  : gameMode === 'clash'
                  ? 'bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 border-red-400 shadow-red-900/50'
                  : gameMode === 'minecraft'
                  ? 'bg-gradient-to-r from-green-700 to-green-600 hover:from-green-600 hover:to-green-500 border-green-400 shadow-green-900/50'
                  : 'bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 border-purple-400 shadow-purple-900/50'
                }`}
            >
              Iniciar Partida
            </button>
          </div>
        </div>

        {/* Modal de Ayuda */}
        {showHelpModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-slate-800 border-2 border-purple-600 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
              <button
                onClick={() => setShowHelpModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
              
              <h2 className="text-2xl font-bold text-purple-400 mb-4">Ayuda - Modo Personalizado</h2>
              
              <div className="space-y-4">
                <p className="text-slate-300">
                  Puedes usar una IA (ChatGPT, Claude, etc.) para generar tus elementos personalizados.
                </p>

                <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-purple-300">
                      {hintsEnabled ? 'Ejemplo CON pistas' : 'Ejemplo SIN pistas'}
                    </h3>
                    <button
                      onClick={() => copyToClipboard(getAIExample())}
                      className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded transition-colors"
                    >
                      Copiar
                    </button>
                  </div>
                  <pre className="text-xs text-slate-300 whitespace-pre-wrap overflow-x-auto">
                    {getAIExample()}
                  </pre>
                </div>

                <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                  <p className="text-sm text-blue-300">
                    💡 <strong>Tip:</strong> Activa o desactiva las pistas arriba para ver ejemplos diferentes.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-purple-300">Pasos:</h4>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-slate-300">
                    <li>Copia el ejemplo de arriba</li>
                    <li>Pégalo en tu IA favorita y reemplaza [TU TEMA]</li>
                    <li>Copia la respuesta de la IA</li>
                    <li>Pégala en el campo de texto</li>
                    <li>¡Listo para jugar!</li>
                  </ol>
                </div>
              </div>

              <button
                onClick={() => setShowHelpModal(false)}
                className="w-full mt-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Pantalla intermedia para pasar el teléfono
  if (gameState === 'pass') {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md animate-fade-in">
          <Users size={64} className="mx-auto text-blue-400 mb-6 opacity-80" />
          <h2 className="text-2xl font-bold text-blue-100 mb-4 uppercase tracking-wide">
            Pásale el dispositivo al
          </h2>
          <h1 className={`text-5xl font-black text-transparent bg-clip-text mb-12 bg-gradient-to-b ${
            gameMode === 'lol' ? 'from-yellow-200 to-yellow-600' : gameMode === 'clash' ? 'from-blue-200 to-blue-600' : gameMode === 'minecraft' ? 'from-green-200 to-green-600' : 'from-purple-200 to-purple-600'
          }`}>
            JUGADOR {currentPlayer}
          </h1>
          
          <button 
            onClick={() => setGameState('reveal')}
            className={`w-full py-5 bg-slate-800 border text-white font-bold text-xl rounded-lg hover:bg-slate-700 transition-all ${
              gameMode === 'lol' ? 'border-yellow-600/50 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : gameMode === 'clash' ? 'border-blue-600/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : gameMode === 'minecraft' ? 'border-green-600/50 shadow-[0_0_15px_rgba(34,197,94,0.2)]' : 'border-purple-600/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
            }`}
          >
            Soy el Jugador {currentPlayer}
          </button>
        </div>
      </div>
    );
  }

  // Pantalla de revelación (Click para ver / Click para ocultar)
  if (gameState === 'reveal') {
    const isImpostor = impostorIndices.includes(currentPlayer);

    const toggleReveal = () => {
      setIsRevealing(!isRevealing);
    };

    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
        {/* Background effects */}
        <div className={`absolute inset-0 opacity-20 pointer-events-none ${isRevealing ? (isImpostor ? 'bg-red-900' : 'bg-blue-900') : 'bg-slate-900'}`}></div>

        <div className="w-full max-w-md z-10 flex flex-col h-full justify-between py-10">
          <div className="text-center">
            <h2 className="text-xl text-slate-400 uppercase tracking-widest mb-2">Identidad Secreta</h2>
            <div className="h-1 w-20 bg-slate-700 mx-auto rounded-full"></div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center">
            {!isRevealing ? (
              <div className="text-center animate-pulse">
                <EyeOff size={80} className="text-slate-600 mx-auto mb-6" />
                <p className="text-slate-400 text-lg font-medium">
                  La identidad está oculta
                </p>
                <p className="text-slate-500 text-sm mt-2">
                  Toca el botón para revelar
                </p>
              </div>
            ) : (
              <div className="text-center animate-in zoom-in duration-200">
                {isImpostor ? (
                  <>
                    <ShieldAlert size={100} className="text-red-500 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
                    <h2 className="text-2xl text-red-300 uppercase tracking-wide mb-2">Tu rol es</h2>
                    <h1 className="text-5xl font-black text-red-500 tracking-tight drop-shadow-lg">IMPOSTOR</h1>
                    <p className="mt-6 text-red-200/80 bg-red-900/30 p-4 rounded-lg border border-red-900/50">
                      No sabes {gameMode === 'lol' ? 'el campeón' : gameMode === 'clash' ? 'la carta' : gameMode === 'minecraft' ? 'el elemento' : 'el elemento'}. <br/>Finge que sí.
                    </p>
                    {hintsEnabled && impostorHints[currentPlayer] && (
                      <div className="mt-4 bg-red-900/20 p-4 rounded-lg border border-red-700/50">
                        <p className="text-xs text-red-300 uppercase tracking-wide mb-2">Tu pista</p>
                        <div className="bg-red-900/30 px-3 py-2 rounded border border-red-800/50 inline-block">
                          <span className="text-red-200 font-bold capitalize">{impostorHints[currentPlayer].category}:</span>
                          <span className="text-red-100 ml-2">{impostorHints[currentPlayer].hint}</span>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {gameMode === 'lol' 
                      ? <Sword size={100} className="text-blue-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
                      : gameMode === 'clash'
                      ? <Castle size={100} className="text-blue-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
                      : gameMode === 'minecraft'
                      ? <Lock size={100} className="text-green-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                      : <Crown size={100} className="text-purple-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                    }
                    <h2 className="text-2xl text-blue-300 uppercase tracking-wide mb-2">
                      {config.itemLabel} Secreto
                    </h2>
                    <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-200 to-blue-500 tracking-tight drop-shadow-lg">
                      {currentSecretItem}
                    </h1>
                    <p className="mt-6 text-blue-200/80 bg-blue-900/30 p-4 rounded-lg border border-blue-900/50">
                      Encuentra al impostor. <br/>Disimula tu información.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Área de control */}
          <div className="space-y-4 w-full">
             <button
              onClick={toggleReveal}
              className={`w-full py-6 rounded-xl border-2 font-bold text-xl tracking-widest select-none flex items-center justify-center gap-3 outline-none ring-0 focus:ring-0 transition-all transform active:scale-95
                ${isRevealing 
                  ? 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700' 
                  : `bg-gradient-to-r ${gameMode === 'lol' ? 'from-yellow-600 to-yellow-500 border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.3)]' : gameMode === 'clash' ? 'from-blue-600 to-blue-500 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : gameMode === 'minecraft' ? 'from-green-600 to-green-500 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]' : 'from-purple-600 to-purple-500 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.3)]'} text-white hover:brightness-110`
                }`}
            >
              {isRevealing ? (
                <>
                  <EyeOff size={24} />
                  OCULTAR ROL
                </>
              ) : (
                <>
                  <Eye size={24} />
                  MOSTRAR ROL
                </>
              )}
            </button>

            <button 
              onClick={nextPlayer}
              disabled={isRevealing} // Evita pasar turno con el rol visible
              className={`w-full py-4 font-semibold uppercase tracking-wider rounded-lg border transition-colors
                ${isRevealing 
                  ? 'bg-slate-900 text-slate-700 border-slate-800 cursor-not-allowed' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
            >
              {currentPlayer >= playerCount ? 'Empezar Partida' : 'Siguiente Jugador'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla de Juego en curso
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md space-y-8">
          <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700 backdrop-blur-sm">
            <h1 className="text-3xl font-bold text-white mb-4 uppercase tracking-widest border-b border-slate-700 pb-4">
              En Curso
            </h1>
            <p className="text-blue-200 text-lg mb-6 leading-relaxed">
              Hagan preguntas por turnos sobre {gameMode === 'lol' ? 'el campeón' : gameMode === 'clash' ? 'la carta' : gameMode === 'minecraft' ? 'el elemento' : 'el elemento'}. <br/>
              <span className="text-sm text-slate-400 block mt-2">
                (Ej: "{gameMode === 'lol' ? '¿Usa maná?' : gameMode === 'clash' ? '¿Ataca aire?' : gameMode === 'minecraft' ? '¿Es un mob?' : 'Pregunta 1'}", "{gameMode === 'lol' ? '¿Es top laner?' : gameMode === 'clash' ? '¿Cuesta 4 de elixir?' : gameMode === 'minecraft' ? '¿Se encuentra en el Nether?' : 'Pregunta 2'}")
              </span>
            </p>
            <div className="flex justify-center space-x-2">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className={`w-3 h-3 rounded-full animate-bounce ${gameMode === 'lol' ? 'bg-yellow-500' : gameMode === 'clash' ? 'bg-blue-500' : gameMode === 'minecraft' ? 'bg-green-500' : 'bg-purple-500'}`} style={{animationDelay: `${i * 0.2}s`}}></div>
                ))}
            </div>
          </div>

          <button 
            onClick={() => setGameState('finished')}
            className="w-full py-4 bg-red-900/80 hover:bg-red-800 text-red-100 font-bold uppercase tracking-widest rounded border border-red-700 shadow-lg transition-all"
          >
            Revelar Resultados
          </button>
        </div>
      </div>
    );
  }

  // Pantalla Final
  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md animate-fade-in-up">
          <h2 className="text-xl text-slate-400 uppercase tracking-widest mb-8">La partida ha terminado</h2>
          
          <div className={`bg-slate-800 border-2 rounded-xl p-8 shadow-2xl mb-8 relative overflow-hidden ${gameMode === 'lol' ? 'border-yellow-600 shadow-yellow-900/20' : gameMode === 'clash' ? 'border-blue-600 shadow-blue-900/20' : gameMode === 'minecraft' ? 'border-green-600 shadow-green-900/20' : 'border-purple-600 shadow-purple-900/20'}`}>
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-yellow-500/20 rounded-full blur-2xl"></div>
            <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl"></div>
            
            <div className="mb-6">
              <p className={`text-sm uppercase font-bold mb-1 ${gameMode === 'lol' ? 'text-yellow-500' : gameMode === 'clash' ? 'text-red-400' : gameMode === 'minecraft' ? 'text-green-400' : 'text-purple-400'}`}>
                {impostorIndices.length > 1 ? 'Los Impostores eran' : 'El Impostor era'}
              </p>
              <p className="text-4xl font-black text-white">
                {impostorIndices.length > 1 
                  ? impostorIndices.sort((a, b) => a - b).map((idx, i) => (
                      <span key={idx}>
                        JUGADOR {idx}
                        {i < impostorIndices.length - 1 && <span className="text-2xl text-slate-500 mx-2">&</span>}
                      </span>
                    ))
                  : `JUGADOR ${impostorIndices[0]}`
                }
              </p>
            </div>

            <div className="w-full h-px bg-slate-600 my-6"></div>

            <div>
              <p className="text-sm text-blue-400 uppercase font-bold mb-1">
                {config.itemLabel} Correcto
              </p>
              <p className="text-3xl font-bold text-blue-100">{currentSecretItem}</p>
            </div>
          </div>

          <button 
            onClick={resetGame}
            className={`flex items-center justify-center w-full py-4 text-white font-bold uppercase tracking-widest rounded border-b-4 active:border-b-0 active:mt-1 transition-all
              ${gameMode === 'lol' 
                ? 'bg-blue-600 hover:bg-blue-500 border-blue-800' 
                : gameMode === 'clash'
                ? 'bg-red-600 hover:bg-red-500 border-red-800'
                : gameMode === 'minecraft'
                ? 'bg-green-600 hover:bg-green-500 border-green-800'
                : 'bg-purple-600 hover:bg-purple-500 border-purple-800'}`}
          >
            <RotateCcw className="mr-2" size={20} />
            Jugar Otra Vez
          </button>
        </div>
      </div>
    );
  }

  return null;
}