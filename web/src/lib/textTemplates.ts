// Proprietar: P1. Textele din Wrapped, pe situații. Se pot schimba, șterge și adăuga liber.
//
// Pentru fiecare slide se strâng textele din toate situațiile adevărate pentru om și se alege unul.
// Un text cu {artist} apare doar dacă știm artistul, la fel pentru celelalte cuvinte din acolade:
//   {artist}       concertul la care omul a stat cel mai mult, la orice scenă
//   {min}          cât a stat la {artist}: „40 de minute”, „cam 40 de minute”; lipsește când știm doar
//                  dintr-o poză că a fost
//   {piesa}        o piesă de {artist}
//   {scena}        scena la care a stat cel mai mult
//   {artistScena}  concertul la care a stat cel mai mult, la {scena}
//   {gen}          genul ascultat cel mai mult, {altGen} un alt gen pe care l-a prins
//
// Reguli: cel mult 90 de caractere (160 la `persona`), cu tot cu numele artistului. Fără cifre scrise
// de mână. Nu știm dacă omul sau artistul e el, ea sau ei, deci fără „obosit”, „prins”, „a cântat”.

export type Context = {
  matches: number; // de câte ori e în arhivă
  groupPhotos: number;
  foodMinutes: number;
  stageMinutes: number; // la {scena}
  stageShare: number; // 0..1, din tot timpul petrecut în zone
  setsAtStage: number; // concerte prinse la {scena}
  sets: number;
  allSets: boolean;
  openingSet: boolean; // primul concert din program
  closingSet: boolean; // ultimul concert din program
  manyStages: boolean;
  oneGenre: boolean;
  topMinutes: number; // la {artist}
  almostWholeTop: boolean; // cel puțin 90% din concertul lui {artist}
  topGenre?: string; // genul lui {artist}, doar dacă e și genul ascultat cel mai mult
};

// Slide-urile fără date nu apar deloc (vezi Wrapped.tsx), deci nu au nevoie de texte pentru zero.
export type Situation = { when?: (c: Context) => boolean; texts: string[] };

export const CAPTIONS: Record<
  "intro" | "found" | "mainStage" | "foodCourt" | "moments" | "friends" | "soundtrack",
  Situation[]
> = {
  intro: [
    {
      texts: [
        "Toată lumea a fost acolo. Ăsta e filmul tău.",
        "Rulează filmul. Rolul principal e al tău.",
        "Ai fost acolo. Avem dovezi.",
        "Pregătește-te să-ți fie dor.",
        "Ce s-a întâmplat la festival ajunge, de fapt, aici.",
        "Începe cu muzică și se termină prea repede.",
        "Coloana sonoră: {artist}. Restul ai făcut tu.",
        "Cu {artist} pe scenă și cu tine în public.",
        "Un film cu mult {gen} și cu tine.",
      ],
    },
    {
      when: (c) => c.foodMinutes > 0,
      texts: ["Cu {artist}, cu mâncare și cu tine în rolul principal."],
    },
  ],

  found: [
    {
      when: (c) => c.matches === 1,
      texts: [
        "O singură apariție, dar de efect.",
        "O apariție rară. Colecționarii sunt în alertă.",
        "Ai scăpat aproape de tot. Aproape.",
      ],
    },
    {
      when: (c) => c.matches >= 2 && c.matches <= 4,
      texts: [
        "Credeai că nu te vede nimeni. Te vedea.",
        "Suficient cât să nu poți nega că ai fost.",
        "Discreția a fost un plan bun. A fost.",
        "Nu te-ai ascuns destul de bine.",
      ],
    },
    {
      when: (c) => c.matches >= 5 && c.matches <= 8,
      texts: [
        "Camera te-a găsit mai ușor decât prietenii.",
        "Începem să credem că știai unde sunt fotografii.",
        "Ai un talent să apari exact când trebuie.",
        "Arhiva asta începe să semene cu albumul tău.",
      ],
    },
    {
      when: (c) => c.matches >= 9,
      texts: [
        "La câte apariții ai, meritai un loc pe afiș.",
        "Asta nu mai e prezență, e ședință foto.",
        "Fotografii aproape că lucrau pentru tine.",
        "Cineva ar trebui să-ți ceară un autograf.",
      ],
    },
  ],

  mainStage: [
    {
      when: (c) => c.stageMinutes > 0 && c.stageMinutes < 15,
      texts: [
        "{scena} te-a văzut puțin. Vrea revanșa.",
        "O vizită scurtă la {artistScena}, cât să zici că ai fost.",
        "Ai trecut pe la {artistScena}. Scurt, dar la obiect.",
        "{artistScena} și tu: o poveste scurtă, dar intensă.",
      ],
    },
    {
      when: (c) => c.stageMinutes >= 15 && c.stageMinutes < 60,
      texts: [
        "Destul cât să prinzi refrenul la {artistScena}.",
        "Cu {artistScena} pe scenă, nici nu era grabă.",
        "Ai venit pentru atmosferă și ai rămas pentru {artistScena}.",
        "{scena} îți știe deja fața.",
      ],
    },
    {
      when: (c) => c.stageMinutes >= 60,
      texts: [
        "{scena} te-a văzut mai des decât familia.",
        "La {artistScena} aveai deja locul tău.",
        "Cu {artistScena} pe scenă, restul festivalului a așteptat.",
        "Încă puțin și intrai la probele de sunet.",
      ],
    },
    {
      when: (c) => c.stageMinutes >= 120,
      texts: ["La cât ai stat, puteai să-ți muți adresa la {scena}."],
    },
    {
      when: (c) => c.stageMinutes > 0 && c.stageShare > 0.5,
      texts: [
        "Mai mult de jumătate din timp, aici. Nu te judecăm.",
        "Harta ta are un singur punct important: {scena}.",
      ],
    },
    {
      when: (c) => c.stageMinutes > 0 && c.setsAtStage === 0,
      texts: [
        "Ai venit la scenă și între concerte. Asta da dedicare.",
        "Locul bun se ocupă din timp. Știai asta.",
        "Scena era liberă. Era momentul tău.",
      ],
    },
  ],

  foodCourt: [
    {
      when: (c) => c.foodMinutes > 0 && c.foodMinutes < 15,
      texts: [
        "O escală tehnică, nimic mai mult.",
        "Intri, alegi, ieși. Eficiență maximă.",
        "Pit stop de campionat.",
        "Cât să ai energie pentru {artist}.",
      ],
    },
    {
      when: (c) => c.foodMinutes >= 15 && c.foodMinutes < 45,
      texts: [
        "Și pauza a fost în program.",
        "O masă cinstită, fără grabă.",
        "Meniul a fost citit cu atenție.",
        "Între {artist} și mâncare, ai găsit echilibrul.",
      ],
    },
    {
      when: (c) => c.foodMinutes >= 45,
      texts: [
        "Cel mai fidel fan al meniului.",
        "La tarabă îți știau deja comanda.",
        "Ai tratat meniul ca pe un lineup.",
        "Nici {artist} nu are fani atât de fideli ca meniul.",
      ],
    },
    {
      when: (c) => c.stageMinutes > 0 && c.foodMinutes > c.stageMinutes,
      texts: [
        "Aici ai stat mai mult decât la scenă. Fără regrete.",
        "{scena} a pierdut la puncte în fața mâncării.",
        "Muzica se auzea bine și de la masă.",
      ],
    },
  ],

  moments: [
    {
      when: (c) => c.sets === 1,
      texts: [
        "Ai venit pentru {artist} și gata. Respect.",
        "{artist} sau nimic. Clar.",
        "Calitate, nu cantitate.",
        "Un singur concert, dar ales bine.",
      ],
    },
    {
      when: (c) => c.sets >= 2,
      texts: [
        "Ai fost fix unde trebuia, fix când trebuia.",
        "De la {gen} la {altGen}: playlistul tău nu are frontiere.",
      ],
    },
    {
      when: (c) => c.sets >= 2 && c.topMinutes > 0,
      texts: ["Cel mai mult ai stat la {artist}.", "La {artist} ai uitat de restul programului."],
    },
    {
      when: (c) => c.sets >= 2 && c.oneGenre,
      texts: ["Numai {gen}. Știi exact ce-ți place."],
    },
    {
      when: (c) => c.openingSet,
      texts: [
        "Ai prins și deschiderea. Puțini se pot lăuda.",
        "Ai venit de la primul concert. Cine mai face asta?",
      ],
    },
    {
      when: (c) => c.closingSet,
      texts: [
        "Ai prins și ultimul concert. Greu de trimis acasă.",
        "Ultimul concert din program te-a avut în public.",
      ],
    },
    {
      when: (c) => c.manyStages,
      texts: ["Concerte la scene diferite. Cardio inclus."],
    },
    {
      when: (c) => c.allSets,
      texts: [
        "Ai prins tot programul. Organizatorii iau notițe.",
        "N-ai ratat niciun concert. Nici organizatorii nu pot spune asta.",
      ],
    },
  ],

  friends: [
    {
      when: (c) => c.groupPhotos === 1,
      texts: [
        "Una reușită bate un album întreg.",
        "Dovada că ai avut companie.",
        "Poza asta merită înrămată.",
      ],
    },
    {
      when: (c) => c.groupPhotos >= 2,
      texts: [
        "Cineva clipea în fiecare. Nu spunem cine.",
        "Gașca ți-a ocupat toată galeria.",
        "Cu așa companie, cine se mai uita la scenă?",
        "{artist} pe scenă, gașca în poză. Echilibru.",
      ],
    },
    {
      when: (c) => c.groupPhotos >= 5,
      texts: ["La câte poze de grup ai, îți trebuie un album."],
    },
  ],

  soundtrack: [
    {
      texts: [
        "Dă-i volum și ești din nou acolo.",
        "Bună pentru drumul spre casă. Și pentru lunea care vine.",
        "O asculți o dată și îți e dor de festival.",
        "Ține loc de mașina timpului până la ediția viitoare.",
        "Pune {piesa} și închide ochii. Ești iar la scenă.",
      ],
    },
  ],
};

/** Sub numele artistului, la „Artistul tău #1”. */
export const PERSONA: Situation[] = [
  {
    when: (c) => c.topMinutes === 0, // știm doar din poze că a fost acolo
    texts: [
      "Nu știm cât ai stat, dar pozele spun clar unde ai fost.",
      "Te-am găsit în poze la {artist}. Dovada e la dosar.",
      "Camera te-a prins la {artist}. Restul rămâne între voi.",
    ],
  },
  {
    when: (c) => c.topMinutes > 0 && c.topMinutes < 15,
    texts: [
      "Ai stat doar {min}, dar {artist} tot iese pe primul loc.",
      "A fost scurt: {min}. Uneori atât e nevoie.",
      "Doar {min}, dar te-ai dus exact unde trebuia.",
    ],
  },
  {
    when: (c) => c.topMinutes >= 15,
    texts: [
      "Ai stat acolo {min}. La un moment dat devii parte din trupă.",
      "Ai stat {min} la {artist}. Asta nu mai e curiozitate.",
    ],
  },
  {
    when: (c) => c.topMinutes >= 45,
    texts: [
      "Ai stat {min}. De aici încolo te trec și pe tine pe afiș.",
      "După {min} la {artist}, știi și pauzele dintre piese.",
    ],
  },
  {
    when: (c) => c.almostWholeTop,
    texts: [
      "Ai văzut aproape tot concertul: {min}. Asta se cheamă loialitate.",
      "Aproape tot concertul, adică {min}. {artist} îți datorează un bis.",
    ],
  },
  {
    when: (c) => c.sets >= 2 && c.topMinutes > 0,
    texts: [
      "Cel mai mult timp ți l-a luat {artist}: {min}.",
      "Din tot ce ai văzut, la {artist} ai stat cel mai mult: {min}.",
    ],
  },
  {
    when: (c) => c.topGenre === "electronic",
    texts: [
      "Ai stat {min} pe ritm. Inima ta bate deja în BPM.",
      "Luminile, basul și tu: {min} de electronic.",
    ],
  },
  {
    when: (c) => c.topGenre === "indie",
    texts: [
      "Ai stat {min} la indie. Puteai jura că piesele erau despre tine.",
      "Ai ascultat {min} de indie. Acum ai voie să spui că îi știai dinainte.",
    ],
  },
  {
    when: (c) => c.topGenre === "hip-hop",
    texts: [
      "Ai stat {min} cu mâna sus. Flow-ul s-a lipit de tine.",
      "Ai ascultat {min} de hip-hop și dai din cap și acum.",
    ],
  },
  {
    when: (c) => c.topGenre === "pop",
    texts: [
      "Ai ascultat {min} de refrene. Unul sigur ți-a rămas în cap.",
      "Ai stat {min} la pop. Refrenul îl știai de la prima strofă.",
    ],
  },
  {
    when: (c) => c.topGenre === "rock",
    texts: [
      "Ai stat {min} lângă chitare. Vecinii vor afla.",
      "Ai ascultat {min} de rock. Gâtul își cere drepturile.",
    ],
  },
];
