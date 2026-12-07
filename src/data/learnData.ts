export interface ChapterNote {
  id: string;
  subject: "Physics" | "Chemistry" | "Maths";
  chapter: string;
  summary: string;
  keyPoints: string[];
  keyFormula: string;
  trapWarning: string;
}

export interface ConceptPyqQuestion {
  year: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  solution: string;
}

export interface ConceptPyqGroup {
  id: string;
  subject: "Physics" | "Chemistry" | "Maths";
  conceptName: string;
  subtitle: string;
  pyqs: ConceptPyqQuestion[];
}

export interface LibraryBook {
  id: string;
  subject: "Physics" | "Chemistry" | "Maths";
  title: string;
  edition: string;
  chaptersCount: number;
  pagesCount: number;
  highlightTopics: string[];
}

export interface FormulaSheet {
  id: string;
  subject: "Physics" | "Chemistry" | "Maths";
  title: string;
  formulas: { name: string; expr: string }[];
}

export interface CutoffRow {
  exam: string;
  category: string;
  qualifyingMarksOrPercentile: string;
  targetSafeScore: string;
}

export interface ArenaQuestion {
  id: string;
  subject: "Physics" | "Chemistry" | "Maths";
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export const CHAPTER_NOTES: ChapterNote[] = [
  {
    id: "note-phy-1",
    subject: "Physics",
    chapter: "Kinematics & Projectile Motion",
    summary:
      "Horizontal aur vertical motion ko hamesha independent treat karo. Horizontal velocity constant rehti hai (aₓ = 0) jabki vertical motion par g = 9.8 m/s² lagta hai.",
    keyPoints: [
      "Maximum height par vertical velocity vᵧ = 0 hoti hai, par horizontal velocity u cosθ rehti hai.",
      "θ aur (90° − θ) angles par horizontal Range hamesha equal hoti hai.",
      "Time of flight sirf vertical component u sinθ par depend karta hai.",
    ],
    keyFormula: "R = u² sin(2θ) / g   |   H_max = u² sin²θ / (2g)",
    trapWarning:
      "Highest point par acceleration zero NAHI hota — hamesha g downward rehta hai!",
  },
  {
    id: "note-phy-2",
    subject: "Physics",
    chapter: "Electrostatics & Gauss Law",
    summary:
      "Closed Gaussian surface se pass hone wala total electric flux sirf andar enclosed charge q_in par depend karta hai, surface ke shape ya size par nahi.",
    keyPoints: [
      "Φ = ∮ E·dA = q_enclosed / ε₀.",
      "Conducting sphere ke andar electric field hamesha 0 hota hai (electrostatic shielding).",
      "Cube ke center par charge +q ho to har face se flux q/(6ε₀) nikalta hai.",
    ],
    keyFormula: "E_point = kq / r²   |   Φ = q_in / ε₀",
    trapWarning:
      "Bahar rakha charge surface se enter aur exit dono karta hai, isliye net flux zero deta hai.",
  },
  {
    id: "note-chem-1",
    subject: "Chemistry",
    chapter: "Chemical Bonding & VSEPR",
    summary:
      "Steric number (Bond Pairs + Lone Pairs) se hybridization aur molecular geometry turant nikalti hai. Lone pair–Lone pair repulsion sabse zyada hota hai.",
    keyPoints: [
      "LP–LP > LP–BP > BP–BP repulsion order bond angle ko compress karta hai.",
      "SF₆: sp³d² (Octahedral, 90°); XeF₄: sp³d² (Square Planar, 2 LP).",
      "CH₄ (109.5°) > NH₃ (107°) > H₂O (104.5°) due to increasing lone pairs.",
    ],
    keyFormula: "Steric No. = ½ (Valence e⁻ + Monovalent atoms − Charge)",
    trapWarning:
      "Shape dekhte waqt lone pairs ko ignore kiya jata hai, sirf atom positions count hoti hain!",
  },
  {
    id: "note-chem-2",
    subject: "Chemistry",
    chapter: "GOC & Carbocation Stability",
    summary:
      "Carbocation electron-deficient species hai (sp² hybridized, planar). +M/+R, Hyperconjugation, aur +I groups stability badhate hain.",
    keyPoints: [
      "Stability order: Resonance > Hyperconjugation > Inductive (+I).",
      "3° (9 α-H) > 2° (6 α-H) > 1° (3 α-H) > CH₃⁺.",
      "SN1 reaction rate directly carbocation stability par depend karta hai.",
    ],
    keyFormula: "More α-Hydrogens = More Hyperconjugating Structures = Higher Stability",
    trapWarning:
      "Rearrangement (hydride/methyl shift) check karna mat bhoolo jab 1°/2° se 3° ban sake!",
  },
  {
    id: "note-math-1",
    subject: "Maths",
    chapter: "Definite Integration & King Property",
    summary:
      "JEE Main ka sabse favourite topic! King's property ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx se 70% tricky integrals seconds mein solve hote hain.",
    keyPoints: [
      "King Property: ∫ₐᵇ f(x)dx = ∫ₐᵇ f(a + b − x)dx.",
      "Odd function par ∫₋ₐᵃ f(x)dx = 0 aur Even function par 2∫₀ᵃ f(x)dx.",
      "Leibniz rule se integral ka differentiation d/dx ∫_g(x)^h(x) f(t)dt nikalta hai.",
    ],
    keyFormula: "I = ∫ₐᵇ f(x)dx = ∫ₐᵇ f(a + b − x)dx",
    trapWarning:
      "Even/Odd check karne se pehle limit symmetric (−a se +a) hai ya nahi zaroor dekho.",
  },
  {
    id: "note-math-2",
    subject: "Maths",
    chapter: "Matrices & Determinants",
    summary:
      "Determinant scalar scaling aur adjoint properties har saal JEE Main mein direct 4 marks dilati hain.",
    keyPoints: [
      "|kA| = kⁿ|A| jahan n matrix ka order hai.",
      "|adj(A)| = |A|ⁿ⁻¹ (when n ≥ 2).",
      "A(adj A) = |A|I aur A⁻¹ = adj(A) / |A| (|A| ≠ 0).",
    ],
    keyFormula: "|kA| = kⁿ|A|   |   |adj(A)| = |A|ⁿ⁻¹",
    trapWarning:
      "|3A| ko 3|A| mat likhna! 3×3 matrix mein 3³|A| = 27|A| hota hai.",
  },
];

export const UNIQUE_PYQ_CONCEPTS: ConceptPyqGroup[] = [
  {
    id: "pyq-concept-1",
    subject: "Physics",
    conceptName: "Projectile Range & Complementary Angles",
    subtitle: "Same concept par alag-alag saal ke saare PYQs ek jagah",
    pyqs: [
      {
        year: "JEE Main 2024",
        question:
          "Two projectiles are thrown with the same speed u at angles 30° and 60° with the horizontal. What is the ratio of their horizontal ranges R₁ : R₂?",
        options: ["1 : 2", "1 : 1", "√3 : 1", "1 : 3"],
        correctIndex: 1,
        solution:
          "Since 30° + 60° = 90° (complementary angles) and speed u is identical, R₁ = R₂, so ratio = 1 : 1.",
      },
      {
        year: "JEE Main 2023",
        question:
          "A projectile is projected at 45° with speed 20√2 m/s (g = 10 m/s²). Find its maximum horizontal range.",
        options: ["40 m", "60 m", "80 m", "100 m"],
        correctIndex: 2,
        solution: "R_max = u²/g = (400 × 2)/10 = 80 m.",
      },
      {
        year: "NEET 2022",
        question:
          "At the highest point of a projectile thrown at angle θ with velocity u, the speed of the projectile is:",
        options: ["Zero", "u sinθ", "u cosθ", "u tanθ"],
        correctIndex: 2,
        solution:
          "Vertical component becomes zero at top, only horizontal component u cosθ remains.",
      },
    ],
  },
  {
    id: "pyq-concept-2",
    subject: "Chemistry",
    conceptName: "Hybridization & Lone Pair Geometry (VSEPR)",
    subtitle: "Har exam mein repeat hone wala VSEPR shape concept",
    pyqs: [
      {
        year: "JEE Main 2024",
        question:
          "What are the hybridization and shape of XeF₄ molecule respectively?",
        options: [
          "sp³, Tetrahedral",
          "sp³d², Square planar",
          "sp³d, See-saw",
          "sp³d², Octahedral",
        ],
        correctIndex: 1,
        solution:
          "Xe has 8 valence electrons: 4 bond pairs + 2 lone pairs = steric number 6 (sp³d²), shape = Square planar.",
      },
      {
        year: "NEET 2023",
        question:
          "Among CH₄, NH₃, and H₂O, the correct decreasing order of bond angle is:",
        options: [
          "H₂O > NH₃ > CH₄",
          "CH₄ > NH₃ > H₂O",
          "NH₃ > CH₄ > H₂O",
          "CH₄ > H₂O > NH₃",
        ],
        correctIndex: 1,
        solution:
          "Lone pairs: CH₄ (0 LP, 109.5°) > NH₃ (1 LP, 107°) > H₂O (2 LP, 104.5°).",
      },
      {
        year: "JEE Main 2022",
        question: "The hybridization of Sulphur in SF₆ is:",
        options: ["sp³", "sp³d", "sp³d²", "dsp²"],
        correctIndex: 2,
        solution: "SF₆ has 6 sigma bonds and 0 lone pairs => sp³d².",
      },
    ],
  },
  {
    id: "pyq-concept-3",
    subject: "Maths",
    conceptName: "Determinant Scaling |kA| & Adjoint |adj A|",
    subtitle: "Direct formula-based PYQs grouped together",
    pyqs: [
      {
        year: "JEE Main 2024",
        question:
          "If A is a 3 × 3 matrix with |A| = 4, then the value of |2A| is:",
        options: ["8", "16", "32", "64"],
        correctIndex: 2,
        solution: "|kA| = kⁿ|A| = 2³ × 4 = 8 × 4 = 32.",
      },
      {
        year: "JEE Main 2023",
        question:
          "If A is a 3 × 3 non-singular matrix with |A| = 5, find |adj(A)|.",
        options: ["5", "15", "25", "125"],
        correctIndex: 2,
        solution: "|adj(A)| = |A|ⁿ⁻¹ = 5³⁻¹ = 5² = 25.",
      },
      {
        year: "JEE Main 2021",
        question:
          "If A is a 2 × 2 matrix such that |A| = 5, what is |3A|?",
        options: ["15", "30", "45", "9"],
        correctIndex: 2,
        solution: "|3A| = 3² × 5 = 9 × 5 = 45.",
      },
    ],
  },
];

export const NOTES_LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: "book-physics",
    subject: "Physics",
    title: "Aaditya Prime Physics Handbook",
    edition: "JEE Main + Advanced & NEET 2026",
    chaptersCount: 28,
    pagesCount: 210,
    highlightTopics: [
      "Kinematics & NLM",
      "Rotational Dynamics",
      "Electrostatics & Current",
      "Ray & Wave Optics",
      "Modern Physics",
    ],
  },
  {
    id: "book-chemistry",
    subject: "Chemistry",
    title: "Aaditya Prime Chemistry Compendium",
    edition: "NCERT + NTA Line-by-Line",
    chaptersCount: 30,
    pagesCount: 240,
    highlightTopics: [
      "Atomic Structure & Bonding",
      "Thermodynamics & Equilibrium",
      "GOC & Reaction Mechanisms",
      "Coordination Compounds",
      "Electrochemistry & Kinetics",
    ],
  },
  {
    id: "book-maths",
    subject: "Maths",
    title: "Aaditya Prime Mathematics Vault",
    edition: "JEE Main & Advanced Ready",
    chaptersCount: 26,
    pagesCount: 195,
    highlightTopics: [
      "Quadratic & Complex Numbers",
      "Matrices & Determinants",
      "Limits, Continuity & Diff.",
      "Definite Integration",
      "Vectors & 3D Geometry",
    ],
  },
];

export const FORMULA_SHEETS: FormulaSheet[] = [
  {
    id: "fs-physics",
    subject: "Physics",
    title: "Physics Quick Formula Sheet",
    formulas: [
      { name: "Equations of Motion", expr: "v = u + at,  s = ut + ½at²,  v² = u² + 2as" },
      { name: "Gravitational Escape Speed", expr: "vₑ = √(2GM / R) = √(2gR) ≈ 11.2 km/s" },
      { name: "Capacitor Energy", expr: "U = ½CV² = Q² / (2C)" },
      { name: "Magnetic Force & Radius", expr: "F = qvB sinθ,  r = mv / (qB)" },
      { name: "Lens Maker / Power", expr: "1/f = (μ − 1)(1/R₁ − 1/R₂),  P = 100 / f(cm)" },
    ],
  },
  {
    id: "fs-chemistry",
    subject: "Chemistry",
    title: "Chemistry Quick Formula Sheet",
    formulas: [
      { name: "Ideal Gas & Density", expr: "PV = nRT,  PM = dRT" },
      { name: "First Order Kinetics", expr: "k = (2.303/t) log([A]₀/[A]),  t₁/₂ = 0.693 / k" },
      { name: "pH & Buffer (Henderson)", expr: "pH = pKa + log([Salt]/[Acid])" },
      { name: "Nernst Equation (298 K)", expr: "E = E° − (0.0591 / n) log Q" },
      { name: "Osmotic Pressure", expr: "π = iCRT" },
    ],
  },
  {
    id: "fs-maths",
    subject: "Maths",
    title: "Maths Quick Formula Sheet",
    formulas: [
      { name: "Quadratic Roots", expr: "α + β = −b/a,  αβ = c/a,  D = b² − 4ac" },
      { name: "Sum of Infinite GP", expr: "S_∞ = a / (1 − r),  |r| < 1" },
      { name: "Standard Limit", expr: "lim(x→0) sin(kx)/x = k,  lim(x→0) (1+x)^(1/x) = e" },
      { name: "Determinant Scaling", expr: "|kA| = kⁿ|A|,  |adj A| = |A|ⁿ⁻¹" },
      { name: "Angle Between Vectors", expr: "cosθ = (a · b) / (|a| |b|)" },
    ],
  },
];

export const CUTOFF_TABLE: CutoffRow[] = [
  {
    exam: "JEE Main (Qualifying for Adv)",
    category: "General (UR)",
    qualifyingMarksOrPercentile: "~93.2 %ile",
    targetSafeScore: "110+ / 300 Marks",
  },
  {
    exam: "JEE Main (Top NIT CSE)",
    category: "General (UR)",
    qualifyingMarksOrPercentile: "99.3+ %ile",
    targetSafeScore: "215+ / 300 Marks",
  },
  {
    exam: "JEE Main (Qualifying)",
    category: "OBC-NCL / EWS",
    qualifyingMarksOrPercentile: "~79.6 – 81.3 %ile",
    targetSafeScore: "95+ / 300 Marks",
  },
  {
    exam: "NEET UG (Govt MBBS Safe)",
    category: "General / EWS",
    qualifyingMarksOrPercentile: "50th %ile (Qualifying)",
    targetSafeScore: "645+ / 720 Marks",
  },
  {
    exam: "NEET UG (Govt MBBS Safe)",
    category: "OBC",
    qualifyingMarksOrPercentile: "40th %ile (Qualifying)",
    targetSafeScore: "635+ / 720 Marks",
  },
  {
    exam: "NEET UG (AIIMS Delhi Target)",
    category: "General (UR)",
    qualifyingMarksOrPercentile: "99.99 %ile",
    targetSafeScore: "705+ / 720 Marks",
  },
];

export const MIND_ARENA_QUESTIONS: ArenaQuestion[] = [
  {
    id: "arena-1",
    subject: "Physics",
    question: "SI unit of Electric Flux is:",
    options: ["N·m²/C", "N·C/m²", "V/m", "J/C"],
    correctIndex: 0,
  },
  {
    id: "arena-2",
    subject: "Chemistry",
    question: "Oxidation state of Cr in K₂Cr₂O₇ is:",
    options: ["+3", "+5", "+6", "+7"],
    correctIndex: 2,
  },
  {
    id: "arena-3",
    subject: "Maths",
    question: "Value of d/dx (tan x) is:",
    options: ["cot x", "sec²x", "cosec²x", "sec x tan x"],
    correctIndex: 1,
  },
  {
    id: "arena-4",
    subject: "Physics",
    question: "Escape velocity on Earth's surface is approximately:",
    options: ["7.9 km/s", "9.8 km/s", "11.2 km/s", "15.0 km/s"],
    correctIndex: 2,
  },
  {
    id: "arena-5",
    subject: "Chemistry",
    question: "Which bond angle is found in sp² hybridized Carbon (like Ethene)?",
    options: ["90°", "109.5°", "120°", "180°"],
    correctIndex: 2,
  },
  {
    id: "arena-6",
    subject: "Maths",
    question: "Value of ∫₀^(π/2) cos x dx is:",
    options: ["0", "1", "-1", "π/2"],
    correctIndex: 1,
  },
];
