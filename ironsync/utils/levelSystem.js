export const RANKS = [
  { minLevel: 1,  name: "Novato",    color: "#888" },
  { minLevel: 5,  name: "Atleta",    color: "#4fc3f7" },
  { minLevel: 10, name: "Guerrero",  color: "#81c784" },
  { minLevel: 15, name: "Veterano",  color: "#c9ee01" },
  { minLevel: 20, name: "Élite",     color: "#ffb74d" },
  { minLevel: 30, name: "Leyenda",   color: "#f06292" },
];

// XP necesaria para subir de nivel (escala progresiva)
export const xpForLevel = (level) => Math.floor(500 * Math.pow(level, 1.4));

// Dado un total de XP acumulada, calcula nivel actual, XP en el nivel y XP necesaria
export const calcLevel = (totalXp) => {
  let level = 1;
  let accumulated = 0;

  while (true) {
    const needed = xpForLevel(level);
    if (accumulated + needed > totalXp) {
      return {
        level,
        currentXp: totalXp - accumulated,
        neededXp: needed,
        progress: (totalXp - accumulated) / needed, 
      };
    }
    accumulated += needed;
    level++;
  }
};

export const getRank = (level) => {
  let rank = RANKS[0];
  for (const r of RANKS) {
    if (level >= r.minLevel) rank = r;
    else break;
  }
  return rank;
};