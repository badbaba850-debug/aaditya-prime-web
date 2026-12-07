export type PriorityTier = "Tier 1 (Must Do)" | "Tier 2 (High ROI)" | "Tier 3 (Bonus)";

export interface ChapterPriorityItem {
  id: string;
  subject: "Physics" | "Chemistry" | "Maths";
  chapter: string;
  tier: PriorityTier;
  weightagePercent: number;
  avgQuestionsPerPaper: string;
  effortLevel: "Easy" | "Medium" | "Hard";
  roiScore: number; // out of 100
  keyFocus: string;
  linkedTestId: string;
}

export const CHAPTER_PRIORITY_MAP: ChapterPriorityItem[] = [
  {
    id: "pm-phy-1",
    subject: "Physics",
    chapter: "Modern Physics & Semiconductors",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 14,
    avgQuestionsPerPaper: "3–4 Qs",
    effortLevel: "Easy",
    roiScore: 98,
    keyFocus: "Photoelectric effect, Bohr model, de Broglie, Logic gates",
    linkedTestId: "jee-physics-sprint",
  },
  {
    id: "pm-phy-2",
    subject: "Physics",
    chapter: "Current Electricity & Capacitors",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 12,
    avgQuestionsPerPaper: "3 Qs",
    effortLevel: "Easy",
    roiScore: 95,
    keyFocus: "KVL/KCL, Equivalent resistance, RC circuits, Meter bridge",
    linkedTestId: "jee-mains-mock-1",
  },
  {
    id: "pm-phy-3",
    subject: "Physics",
    chapter: "Electrostatics & Gauss Law",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 10,
    avgQuestionsPerPaper: "2–3 Qs",
    effortLevel: "Medium",
    roiScore: 90,
    keyFocus: "Electric flux, Dipole potential, Shell theorem",
    linkedTestId: "jee-physics-sprint",
  },
  {
    id: "pm-phy-4",
    subject: "Physics",
    chapter: "Ray & Wave Optics",
    tier: "Tier 2 (High ROI)",
    weightagePercent: 9,
    avgQuestionsPerPaper: "2 Qs",
    effortLevel: "Medium",
    roiScore: 84,
    keyFocus: "Lens maker formula, Prism deviation, YDSE fringe width",
    linkedTestId: "jee-mains-mock-2",
  },
  {
    id: "pm-phy-5",
    subject: "Physics",
    chapter: "Rotational Motion",
    tier: "Tier 3 (Bonus)",
    weightagePercent: 7,
    avgQuestionsPerPaper: "1–2 Qs",
    effortLevel: "Hard",
    roiScore: 68,
    keyFocus: "Moment of inertia, Angular momentum conservation, Rolling",
    linkedTestId: "jee-mains-mock-1",
  },
  {
    id: "pm-chem-1",
    subject: "Chemistry",
    chapter: "Coordination Compounds",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 11,
    avgQuestionsPerPaper: "3 Qs",
    effortLevel: "Easy",
    roiScore: 97,
    keyFocus: "CFT splitting, Magnetic moment, Isomerism, EAN",
    linkedTestId: "jee-chemistry-sprint",
  },
  {
    id: "pm-chem-2",
    subject: "Chemistry",
    chapter: "Chemical Bonding & VSEPR",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 10,
    avgQuestionsPerPaper: "2–3 Qs",
    effortLevel: "Easy",
    roiScore: 96,
    keyFocus: "MOT bond order, Hybridization, Dipole moment, H-bonding",
    linkedTestId: "jee-mains-mock-1",
  },
  {
    id: "pm-chem-3",
    subject: "Chemistry",
    chapter: "GOC & Reaction Mechanisms",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 11,
    avgQuestionsPerPaper: "3 Qs",
    effortLevel: "Medium",
    roiScore: 92,
    keyFocus: "Carbocation stability, Acidic/basic strength, SN1/SN2",
    linkedTestId: "jee-chemistry-sprint",
  },
  {
    id: "pm-chem-4",
    subject: "Chemistry",
    chapter: "Electrochemistry & Kinetics",
    tier: "Tier 2 (High ROI)",
    weightagePercent: 9,
    avgQuestionsPerPaper: "2 Qs",
    effortLevel: "Medium",
    roiScore: 86,
    keyFocus: "Nernst equation, Kohlrausch law, First order half-life",
    linkedTestId: "jee-mains-mock-1",
  },
  {
    id: "pm-chem-5",
    subject: "Chemistry",
    chapter: "Ionic Equilibrium",
    tier: "Tier 3 (Bonus)",
    weightagePercent: 6,
    avgQuestionsPerPaper: "1–2 Qs",
    effortLevel: "Hard",
    roiScore: 65,
    keyFocus: "Buffer pH, Solubility product Ksp, Salt hydrolysis",
    linkedTestId: "jee-mains-mock-1",
  },
  {
    id: "pm-math-1",
    subject: "Maths",
    chapter: "Matrices & Determinants",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 10,
    avgQuestionsPerPaper: "2–3 Qs",
    effortLevel: "Easy",
    roiScore: 96,
    keyFocus: "Cramer's rule, Adjoint properties, |kA| scaling",
    linkedTestId: "jee-maths-sprint",
  },
  {
    id: "pm-math-2",
    subject: "Maths",
    chapter: "Vectors & 3D Geometry",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 12,
    avgQuestionsPerPaper: "3 Qs",
    effortLevel: "Easy",
    roiScore: 95,
    keyFocus: "Shortest distance between skew lines, Dot & Cross product",
    linkedTestId: "jee-mains-mock-1",
  },
  {
    id: "pm-math-3",
    subject: "Maths",
    chapter: "Definite Integration & Area",
    tier: "Tier 1 (Must Do)",
    weightagePercent: 10,
    avgQuestionsPerPaper: "2–3 Qs",
    effortLevel: "Medium",
    roiScore: 91,
    keyFocus: "King property, Leibniz rule, Area under curves",
    linkedTestId: "jee-mains-mock-1",
  },
  {
    id: "pm-math-4",
    subject: "Maths",
    chapter: "Sequences, Series & Binomial",
    tier: "Tier 2 (High ROI)",
    weightagePercent: 9,
    avgQuestionsPerPaper: "2 Qs",
    effortLevel: "Medium",
    roiScore: 87,
    keyFocus: "General term, Sum of series, Telescoping method",
    linkedTestId: "jee-mains-mock-2",
  },
  {
    id: "pm-math-5",
    subject: "Maths",
    chapter: "Complex Numbers (Geometry)",
    tier: "Tier 3 (Bonus)",
    weightagePercent: 6,
    avgQuestionsPerPaper: "1–2 Qs",
    effortLevel: "Hard",
    roiScore: 67,
    keyFocus: "Rotation theorem, Argand plane locus, Cube roots of unity",
    linkedTestId: "jee-mains-mock-1",
  },
];

export interface NcertPyqMappingItem {
  id: string;
  subject: "Physics" | "Chemistry" | "Maths" | "Biology";
  ncertClass: "Class 11" | "Class 12";
  ncertChapter: string;
  ncertLineHighlight: string;
  pyqExamYear: string;
  pyqQuestion: string;
  pyqAnswer: string;
  explanation: string;
}

export const NCERT_PYQ_MAPPINGS: NcertPyqMappingItem[] = [
  {
    id: "map-1",
    subject: "Physics",
    ncertClass: "Class 12",
    ncertChapter: "Ch. 1 — Electric Charges & Fields (Gauss's Law)",
    ncertLineHighlight:
      "NCERT Example 1.11 / Summary: Total electric flux through a closed surface depends only on enclosed charge q/ε₀, independent of shape.",
    pyqExamYear: "JEE Main 2024",
    pyqQuestion:
      "A point charge +q is placed at the center of a cube of side a. Find the flux passing through one face of the cube.",
    pyqAnswer: "q / (6ε₀)",
    explanation:
      "Total flux = q/ε₀ across 6 symmetric faces => q/(6ε₀) per face.",
  },
  {
    id: "map-2",
    subject: "Physics",
    ncertClass: "Class 12",
    ncertChapter: "Ch. 11 — Dual Nature of Radiation & Matter",
    ncertLineHighlight:
      "NCERT Eq. (11.2): K_max = hν − φ₀; stopping potential V₀ depends linearly on frequency ν above threshold ν₀.",
    pyqExamYear: "JEE Main 2023 & NEET 2022",
    pyqQuestion:
      "If work function of a metal is 2.1 eV and incident photon energy is 3.5 eV, find stopping potential.",
    pyqAnswer: "1.4 V",
    explanation: "eV₀ = 3.5 − 2.1 = 1.4 eV => V₀ = 1.4 V.",
  },
  {
    id: "map-3",
    subject: "Chemistry",
    ncertClass: "Class 11",
    ncertChapter: "Ch. 3 — Classification of Elements (Electron Gain Enthalpy)",
    ncertLineHighlight:
      "NCERT Page 90: Electron gain enthalpy of Cl (−349 kJ/mol) is more negative than F (−328 kJ/mol) due to small size of 2p orbital in F.",
    pyqExamYear: "JEE Main 2024 & NEET 2023",
    pyqQuestion:
      "Among F, Cl, Br, I, which halogen has the highest negative electron gain enthalpy?",
    pyqAnswer: "Chlorine (Cl)",
    explanation:
      "Compact 2p subshell of Fluorine causes strong inter-electronic repulsion for the incoming electron.",
  },
  {
    id: "map-4",
    subject: "Chemistry",
    ncertClass: "Class 12",
    ncertChapter: "Ch. 2 — Solutions (Osmotic Pressure)",
    ncertLineHighlight:
      "NCERT Section 2.6.4: Osmotic pressure method has advantage over other colligative properties for biomolecules/polymers as it is measured at room temperature.",
    pyqExamYear: "JEE Main 2023",
    pyqQuestion:
      "Which colligative property is preferred for determining the molar mass of proteins and polymers?",
    pyqAnswer: "Osmotic pressure",
    explanation:
      "Proteins are unstable at higher boiling/freezing shifts and give very small ΔTb/ΔTf, whereas π is sizable at 298 K.",
  },
  {
    id: "map-5",
    subject: "Maths",
    ncertClass: "Class 12",
    ncertChapter: "Ch. 4 — Determinants (Theorem 3 & Adjoint)",
    ncertLineHighlight:
      "NCERT Ex 4.5 / Properties: If A is a square matrix of order n, then |adj A| = |A|ⁿ⁻¹ and |kA| = kⁿ|A|.",
    pyqExamYear: "JEE Main 2024",
    pyqQuestion:
      "If A is a 3 × 3 matrix with |A| = 4, find the value of |2A|.",
    pyqAnswer: "32",
    explanation: "|2A| = 2³ × |A| = 8 × 4 = 32.",
  },
  {
    id: "map-6",
    subject: "Biology",
    ncertClass: "Class 12",
    ncertChapter: "Ch. 3 — Human Reproduction (Fertilization)",
    ncertLineHighlight:
      "NCERT Exact Line: Fertilisation can only occur if the ovum and sperms are transported simultaneously to the ampullary region.",
    pyqExamYear: "NEET 2023",
    pyqQuestion:
      "Where does fertilization normally take place in the human female reproductive tract?",
    pyqAnswer: "Ampullary region of fallopian tube",
    explanation: "Direct NCERT line-by-line match from Class 12 Ch. 3.",
  },
];
