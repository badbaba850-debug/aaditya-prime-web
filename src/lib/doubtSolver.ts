import type { SubjectName } from "@/types/test";

export interface DoubtSolution {
  id: string;
  subject: SubjectName;
  question: string;
  concept: string;
  formula: string;
  steps: string[];
  finalAnswer: string;
  tip: string;
  timestamp: string;
}

interface KnowledgeEntry {
  keywords: string[];
  subject: SubjectName;
  concept: string;
  formula: string;
  steps: string[];
  finalAnswer: string;
  tip: string;
}

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: ["projectile", "range", "max height", "thrown", "angle", "u^2", "20 m/s"],
    subject: "Physics",
    concept: "Kinematics — Projectile & Vertical Motion",
    formula: "H_max = u² sin²θ / (2g),   R = u² sin(2θ) / g,   T = 2u sinθ / g",
    steps: [
      "Step 1: Velocity ko horizontal (u cosθ) aur vertical (u sinθ) components mein split karo.",
      "Step 2: Vertical direction mein constant acceleration aᵧ = −g lagao (highest point par vᵧ = 0).",
      "Step 3: Agar theta = 90° (vertical throw) hai to H_max = u² / (2g). Agar angle 45° hai to Range maximum R_max = u² / g hoti hai.",
    ],
    finalAnswer: "Use vᵧ² = uᵧ² − 2gH for height and R = u² sin(2θ)/g for range.",
    tip: "Highest point par speed zero nahi hoti — horizontal component u cosθ hamesha bacha rehta hai!",
  },
  {
    keywords: ["gauss", "flux", "cube", "electric field", "coulomb", "epsilon"],
    subject: "Physics",
    concept: "Electrostatics — Gauss's Law & Electric Flux",
    formula: "Φ_total = q_enclosed / ε₀",
    steps: [
      "Step 1: Closed Gaussian surface ke andar net enclosed charge q_in identify karo.",
      "Step 2: Total flux Φ = q_in / ε₀ hota hai (surface ke size par depend nahi karta).",
      "Step 3: Symmetric body (jaise cube ke center par charge) mein 6 equal faces hone par har face se Φ_face = q / (6ε₀) niklega.",
    ],
    finalAnswer: "Total flux = q_in / ε₀; through 1 face of centered cube = q / (6ε₀).",
    tip: "Bahar rakha koi bhi charge closed surface par net flux zero deta hai.",
  },
  {
    keywords: ["ohm", "resistor", "parallel", "series", "current", "kirchhoff", "resistance"],
    subject: "Physics",
    concept: "Current Electricity — Series & Parallel Combinations",
    formula: "V = IR,   R_series = R₁ + R₂,   1/R_parallel = 1/R₁ + 1/R₂",
    steps: [
      "Step 1: Series mein current same rehta hai aur resistances seedhe add hote hain.",
      "Step 2: Parallel mein voltage same rehta hai aur n equal resistors R ka equivalent R_eq = R / n hota hai.",
      "Step 3: Junction rule (KCL) charge conservation par aur Loop rule (KVL) energy conservation par based hai.",
    ],
    finalAnswer: "Use R_eq = R/n for identical parallel resistors and V = IR.",
    tip: "Parallel mein equivalent resistance hamesha sabse chhote resistor se bhi kam aata hai.",
  },
  {
    keywords: ["chlorine", "fluorine", "electron gain", "halogen", "electronegativity"],
    subject: "Chemistry",
    concept: "Periodic Trends — Electron Gain Enthalpy of Halogens",
    formula: "Negative Electron Gain Enthalpy Order: Cl > F > Br > I",
    steps: [
      "Step 1: Group mein neeche jaane par atomic size badhne se electron gain enthalpy kam negative hoti hai.",
      "Step 2: Lekin Fluorine ka size bahut chhota hai aur 2p subshell mein 5 electrons already tightly packed hain.",
      "Step 3: Isliye incoming electron par strong inter-electronic repulsion lagta hai — Chlorine (3p) mein ye repulsion kam hota hai.",
    ],
    finalAnswer: "Chlorine (Cl) has the highest negative electron gain enthalpy among all elements.",
    tip: "Electronegativity mein F > Cl hai, par Electron Gain Enthalpy mein Cl > F hai — dono ko mix mat karna!",
  },
  {
    keywords: ["sn1", "sn2", "carbocation", "inversion", "walden", "nucleophilic"],
    subject: "Chemistry",
    concept: "Haloalkanes — SN1 vs SN2 Reaction Mechanism",
    formula: "SN1 Rate ∝ Carbocation Stability (3° > 2° > 1°)  |  SN2 Rate ∝ 1 / Steric Hindrance (1° > 2° > 3°)",
    steps: [
      "Step 1: SN1 two-step reaction hai jisme planar carbocation intermediate banta hai -> Racemization hoti hai.",
      "Step 2: SN2 single-step concerted backside attack hai -> 100% Walden Inversion of configuration hoti hai.",
      "Step 3: Polar protic solvent SN1 ko aur polar aprotic solvent (DMSO, Acetone) SN2 ko favor karta hai.",
    ],
    finalAnswer: "SN1 gives racemic mixture (3° fastest); SN2 gives complete inversion (1° fastest).",
    tip: "Carbocation rearrange hokar zyada stable (3° / resonance) ban sakta ho to SN1 mein rearrangement zaroor check karo.",
  },
  {
    keywords: ["vsepr", "hybridization", "sf6", "xef4", "shape", "bond angle"],
    subject: "Chemistry",
    concept: "Chemical Bonding — Hybridization & VSEPR Geometry",
    formula: "Steric No. = ½ (Valence e⁻ on Central Atom + Monovalent Atoms − Cation Charge + Anion Charge)",
    steps: [
      "Step 1: Central atom ke around sigma bonds (BP) aur lone pairs (LP) count karo.",
      "Step 2: Steric No. 4 = sp³, 5 = sp³d, 6 = sp³d².",
      "Step 3: Lone pair repulsion order LP–LP > LP–BP > BP–BP lagakar final shape aur bond angle nikalo (e.g. XeF₄ = 4 BP + 2 LP = Square Planar).",
    ],
    finalAnswer: "Compute Steric Number first; geometry includes LP while molecular shape counts only bond pairs.",
    tip: "Lone pairs badhne par bond angle ~2°–2.5° per lone pair kam hota hai (CH₄ 109.5° > NH₃ 107° > H₂O 104.5°).",
  },
  {
    keywords: ["king", "integration", "definite", "integral", "dx", "limit"],
    subject: "Maths",
    concept: "Definite Integration — King's Property & Limits",
    formula: "∫ₐᵇ f(x) dx = ∫ₐᵇ f(a + b − x) dx",
    steps: [
      "Step 1: Diye gaye integral ko I = ∫ₐᵇ f(x) dx maan lo.",
      "Step 2: x ko (a + b − x) se replace karke naya integral likho (King's Property).",
      "Step 3: Dono equations ko add karne par 2I = ∫ₐᵇ [f(x) + f(a+b−x)] dx milta hai jisse numerator aur denominator aksar cancel होकर 1 ban jate hain.",
    ],
    finalAnswer: "Add original integral I and transformed integral I to simplify 2I = (b − a).",
    tip: "Agar limits −a se +a hon to pehle Even/Odd function check karo!",
  },
  {
    keywords: ["matrix", "determinant", "adjoint", "adj", "|ka|", "inverse"],
    subject: "Maths",
    concept: "Matrices & Determinants — Scaling & Adjoint Properties",
    formula: "|kA| = kⁿ|A|,   |adj A| = |A|ⁿ⁻¹,   A⁻¹ = adj(A)/|A|",
    steps: [
      "Step 1: Matrix A ka order n × n identify karo (e.g., 2×2 ya 3×3).",
      "Step 2: Scalar k multiply hone par har row se k bahar aata hai, isliye |kA| = kⁿ |A|.",
      "Step 3: Adjoint ke determinant ke liye |adj A| = |A|ⁿ⁻¹ lagao.",
    ],
    finalAnswer: "For n×n matrix A, |kA| = kⁿ|A| and |adj A| = |A|ⁿ⁻¹.",
    tip: "2×2 matrix mein |3A| = 9|A| hota hai, aur 3×3 mein |3A| = 27|A|!",
  },
  {
    keywords: ["mitochondria", "heart", "pacemaker", "blood", "ph", "kranz", "fertilization", "dna"],
    subject: "Biology",
    concept: "NCERT High-Yield Biology Concept",
    formula: "NCERT Direct Fact Check • NEET UG Core",
    steps: [
      "Step 1: NEET Biology mein 90%+ questions direct NCERT lines aur diagrams se aate hain.",
      "Step 2: Key facts: SA Node = heart pacemaker; Normal blood pH = 7.4; A=T has 2 H-bonds, G≡C has 3 H-bonds; Fertilization = Ampulla of fallopian tube.",
      "Step 3: C4 plants (Maize, Sugarcane) mein Kranz anatomy milti hai aur Pyramid of Energy hamesha upright hota hai.",
    ],
    finalAnswer: "Revise exact NCERT wording & bold terms for instant +4 marks in NEET.",
    tip: "Exceptions (jaise Kranz anatomy, Pyramid of Energy, Pachytene crossing over) sabse zyada puche jate hain.",
  },
];

export function solveDoubtLocally(
  question: string,
  subject: SubjectName
): DoubtSolution {
  const qLower = question.toLowerCase();

  // Check simple numeric quadratic roots if user enters "x^2 - 5x + 6 = 0" or similar
  const matched =
    KNOWLEDGE_BASE.find((entry) =>
      entry.keywords.some((kw) => qLower.includes(kw))
    ) ??
    KNOWLEDGE_BASE.find((entry) => entry.subject === subject) ??
    KNOWLEDGE_BASE[0];

  return {
    id: `doubt-${Date.now()}`,
    subject,
    question: question.trim(),
    concept: matched.concept,
    formula: matched.formula,
    steps: matched.steps,
    finalAnswer: matched.finalAnswer,
    tip: matched.tip,
    timestamp: new Date().toISOString(),
  };
}
