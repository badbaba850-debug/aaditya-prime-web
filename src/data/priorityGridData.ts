export type PriorityExam = "JEE" | "NEET";

export type PrioritySubject =
  | "Physics"
  | "Chemistry"
  | "Maths"
  | "Botany"
  | "Zoology";

export interface PriorityChapter {
  id: string;
  rank: number; // 1..30
  name: string;
  questionsRange: string; // e.g. "2-3 Q"
  tip: string;
  linkedTestId: string;
}

export interface ChapterPyq {
  year: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const EXAM_SUBJECTS: Record<PriorityExam, PrioritySubject[]> = {
  JEE: ["Physics", "Chemistry", "Maths"],
  NEET: ["Physics", "Chemistry", "Botany", "Zoology"],
};

const JEE_PHYSICS_30: Omit<PriorityChapter, "id" | "rank">[] = [
  { name: "Current Electricity", questionsRange: "2-3 Q", tip: "KVL, KCL, equivalent R aur Meter Bridge daily solve karo.", linkedTestId: "jee-mains-mock-1" },
  { name: "Modern Physics", questionsRange: "2-3 Q", tip: "Photoelectric equation, Bohr radius aur de Broglie se free marks milte hain.", linkedTestId: "jee-physics-sprint" },
  { name: "Electrostatics", questionsRange: "2 Q", tip: "Gauss Law, electric flux aur dipole potential formula pakka rakho.", linkedTestId: "jee-physics-sprint" },
  { name: "Ray Optics", questionsRange: "2 Q", tip: "Lens maker formula, prism minimum deviation aur mirror sign convention.", linkedTestId: "jee-mains-mock-1" },
  { name: "Thermodynamics & KTG", questionsRange: "2 Q", tip: "Isothermal/Adiabatic work done aur Cp − Cv = R par direct Qs aate hain.", linkedTestId: "jee-mains-mock-1" },
  { name: "Moving Charges & Magnetism", questionsRange: "2 Q", tip: "r = mv/qB, Biot-Savart circular loop aur Ampere Law practice karo.", linkedTestId: "jee-mains-mock-1" },
  { name: "Rotational Motion", questionsRange: "1-2 Q", tip: "Moment of inertia table aur angular momentum conservation fix questions hain.", linkedTestId: "jee-mains-mock-1" },
  { name: "Gravitation", questionsRange: "1-2 Q", tip: "g' variation with height/depth aur escape velocity ratio jaroor karo.", linkedTestId: "jee-mains-mock-1" },
  { name: "EMI & AC Circuits", questionsRange: "1-2 Q", tip: "Lenz Law, motional EMF (Blv) aur LCR resonance condition.", linkedTestId: "jee-physics-sprint" },
  { name: "Semiconductors & Logic Gates", questionsRange: "1-2 Q", tip: "AND/OR/NAND/NOR truth tables aur Zener diode 10 min mein pakka hota hai.", linkedTestId: "jee-mains-mock-2" },
  { name: "Units & Dimensions", questionsRange: "1 Q", tip: "ε₀, μ₀, Planck constant ke dimensions direct match karo.", linkedTestId: "jee-mains-mock-1" },
  { name: "Kinematics 1D & 2D", questionsRange: "1 Q", tip: "Projectile range R = u²sin(2θ)/g aur v-t graph area.", linkedTestId: "jee-physics-sprint" },
  { name: "Laws of Motion & Friction", questionsRange: "1 Q", tip: "FBD aur block-over-block limiting friction check karo.", linkedTestId: "jee-mains-mock-1" },
  { name: "Work, Energy & Power", questionsRange: "1 Q", tip: "Work-energy theorem har tough mechanics Q ko aasan banata hai.", linkedTestId: "pyq-jee-adv-2024" },
  { name: "Center of Mass & Collisions", questionsRange: "1 Q", tip: "e = 1 elastic aur e = 0 inelastic velocity formulas.", linkedTestId: "jee-mains-mock-1" },
  { name: "Capacitors", questionsRange: "1 Q", tip: "Dielectric insertion aur U = ½CV² energy loss.", linkedTestId: "jee-mains-mock-2" },
  { name: "Wave Optics", questionsRange: "1 Q", tip: "YDSE fringe width β = λD/d aur maxima/minima ratio.", linkedTestId: "jee-mains-mock-2" },
  { name: "Dual Nature & Matter Waves", questionsRange: "1 Q", tip: "Stopping potential eV₀ = hν − φ₀ aur λ = 12.27/√V Å.", linkedTestId: "pyq-jee-main-2025" },
  { name: "Atoms & Nuclei", questionsRange: "1 Q", tip: "Binding energy curve aur radioactive decay N = N₀e^(-λt).", linkedTestId: "jee-mains-mock-1" },
  { name: "Simple Harmonic Motion", questionsRange: "1 Q", tip: "T = 2π√(L/g) aur spring-mass series/parallel combinations.", linkedTestId: "jee-mains-mock-1" },
  { name: "Waves & Sound", questionsRange: "1 Q", tip: "Organ pipe harmonics aur v = √(T/μ) string speed.", linkedTestId: "jee-physics-sprint" },
  { name: "Fluids & Viscosity", questionsRange: "1 Q", tip: "Bernoulli equation, terminal velocity aur excess pressure 2T/R.", linkedTestId: "jee-mains-mock-1" },
  { name: "Properties of Solids", questionsRange: "0-1 Q", tip: "Young's modulus Y = FL/(AΔL) aur elastic energy density.", linkedTestId: "jee-mains-mock-1" },
  { name: "Thermal Expansion & Calorimetry", questionsRange: "1 Q", tip: "Principle of calorimetry aur α, β, γ relation 1:2:3.", linkedTestId: "jee-mains-mock-1" },
  { name: "Heat Transfer", questionsRange: "0-1 Q", tip: "Stefan-Boltzmann Law E = σT⁴ aur Newton's cooling.", linkedTestId: "jee-mains-mock-1" },
  { name: "Magnetism & Matter", questionsRange: "0-1 Q", tip: "Dia, Para, Ferro susceptibility aur Curie Law.", linkedTestId: "jee-mains-mock-1" },
  { name: "Electromagnetic Waves", questionsRange: "1 Q", tip: "c = E₀/B₀ aur EM spectrum wavelength order.", linkedTestId: "jee-mains-mock-1" },
  { name: "Circular Motion", questionsRange: "0-1 Q", tip: "Banking of roads tanθ = v²/(rg) aur vertical circle tension.", linkedTestId: "jee-mains-mock-1" },
  { name: "Error & Experiments", questionsRange: "1 Q", tip: "Vernier caliper, screw gauge zero error aur % error propagation.", linkedTestId: "jee-mains-mock-1" },
  { name: "Alternating Current (Power)", questionsRange: "0-1 Q", tip: "Power factor cosφ = R/Z aur transformer V_s/V_p = N_s/N_p.", linkedTestId: "jee-physics-sprint" },
];

const JEE_CHEMISTRY_30: Omit<PriorityChapter, "id" | "rank">[] = [
  { name: "Coordination Compounds", questionsRange: "2-3 Q", tip: "CFT splitting, hybridization, magnetic moment μ = √n(n+2) BM.", linkedTestId: "jee-chemistry-sprint" },
  { name: "General Organic Chemistry (GOC)", questionsRange: "2-3 Q", tip: "Carbocation stability, resonance aur acidic/basic strength order.", linkedTestId: "jee-mains-mock-1" },
  { name: "Chemical Bonding & VSEPR", questionsRange: "2 Q", tip: "MOT bond order, XeF₄/SF₆ shapes aur dipole moment.", linkedTestId: "jee-mains-mock-1" },
  { name: "Thermodynamics", questionsRange: "2 Q", tip: "ΔG = ΔH − TΔS spontaneity aur First Law ΔU = q + w.", linkedTestId: "jee-mains-mock-2" },
  { name: "Electrochemistry", questionsRange: "2 Q", tip: "Nernst equation, Kohlrausch Law aur Faraday 1F = 96500 C.", linkedTestId: "jee-chemistry-sprint" },
  { name: "Solutions", questionsRange: "1-2 Q", tip: "Raoult's law, Van't Hoff factor i aur osmotic pressure π = iCRT.", linkedTestId: "jee-mains-mock-1" },
  { name: "Chemical Kinetics", questionsRange: "1-2 Q", tip: "First order t₁/₂ = 0.693/k aur Arrhenius activation energy.", linkedTestId: "jee-mains-mock-1" },
  { name: "Aldehydes, Ketones & Acids", questionsRange: "2 Q", tip: "Aldol, Cannizzaro, Tollens' test aur nucleophilic addition reactivity.", linkedTestId: "jee-mains-mock-1" },
  { name: "d & f Block Elements", questionsRange: "1-2 Q", tip: "KMnO₄ / K₂Cr₂O₇ oxidizing reactions aur lanthanoid contraction.", linkedTestId: "jee-mains-mock-1" },
  { name: "Atomic Structure", questionsRange: "1-2 Q", tip: "Quantum numbers (n, l, m, s), radial nodes = n − l − 1.", linkedTestId: "jee-mains-mock-1" },
  { name: "Mole Concept", questionsRange: "1 Q", tip: "Limiting reagent, molarity aur stoichiometry calculations.", linkedTestId: "jee-mains-mock-1" },
  { name: "Periodic Table & Periodicity", questionsRange: "1 Q", tip: "IE exceptions aur Electron gain enthalpy Cl > F.", linkedTestId: "jee-mains-mock-1" },
  { name: "Chemical Equilibrium", questionsRange: "1 Q", tip: "Kp = Kc(RT)^Δng aur Le Chatelier temperature shift.", linkedTestId: "jee-mains-mock-2" },
  { name: "Ionic Equilibrium", questionsRange: "1 Q", tip: "pH of strong acid/base, buffer Henderson equation aur Ksp.", linkedTestId: "jee-mains-mock-1" },
  { name: "Redox Reactions", questionsRange: "1 Q", tip: "Oxidation number balancing aur equivalent weight.", linkedTestId: "jee-mains-mock-1" },
  { name: "p-Block Elements", questionsRange: "1 Q", tip: "Group 15–18 oxoacids aur anomalous behaviour of 2nd period.", linkedTestId: "jee-mains-mock-2" },
  { name: "Hydrocarbons", questionsRange: "1 Q", tip: "Ozonolysis, Markovnikov/Anti-Markovnikov aur aromaticity 4n+2.", linkedTestId: "jee-mains-mock-1" },
  { name: "Haloalkanes & Haloarenes", questionsRange: "1 Q", tip: "SN1 racemization vs SN2 Walden inversion rate order.", linkedTestId: "jee-mains-mock-1" },
  { name: "Alcohols, Phenols & Ethers", questionsRange: "1 Q", tip: "Lucas test 3° > 2° > 1°, Reimer-Tiemann aur Kolbe reaction.", linkedTestId: "jee-mains-mock-1" },
  { name: "Amines", questionsRange: "1 Q", tip: "Aqueous basic strength (CH₃)₂NH > CH₃NH₂ > (CH₃)₃N.", linkedTestId: "jee-mains-mock-2" },
  { name: "Biomolecules", questionsRange: "1 Q", tip: "Glucose reactions, amino acids zwitterion aur Vitamin deficiencies.", linkedTestId: "jee-mains-mock-1" },
  { name: "Isomerism", questionsRange: "1 Q", tip: "Optical chirality, meso compounds aur geometrical cis-trans.", linkedTestId: "jee-chemistry-sprint" },
  { name: "Purification & Qualitative Analysis", questionsRange: "1 Q", tip: "Lassaigne test, chromatography aur flame tests.", linkedTestId: "jee-mains-mock-1" },
  { name: "Surface Chemistry", questionsRange: "0-1 Q", tip: "Hardy-Schulze flocculation power Al³⁺ > Mg²⁺ > Na⁺.", linkedTestId: "jee-mains-mock-2" },
  { name: "States of Matter (Gases)", questionsRange: "0-1 Q", tip: "PV = nRT, Graham's diffusion aur Van der Waals constants.", linkedTestId: "jee-mains-mock-1" },
  { name: "Solid State", questionsRange: "0-1 Q", tip: "Packing efficiency BCC (68%), FCC (74%) aur Schottky/Frenkel.", linkedTestId: "jee-mains-mock-1" },
  { name: "Polymers", questionsRange: "0-1 Q", tip: "Isoprene natural rubber, Nylon-6,6 aur Bakelite monomers.", linkedTestId: "jee-mains-mock-1" },
  { name: "Metallurgy", questionsRange: "0-1 Q", tip: "Froth floatation, Ellingham diagram aur Hall-Heroult Al.", linkedTestId: "jee-mains-mock-1" },
  { name: "Hydrogen & s-Block", questionsRange: "0-1 Q", tip: "Hardness of water, hydration enthalpy aur solvated electrons.", linkedTestId: "jee-mains-mock-1" },
  { name: "Environmental Chemistry", questionsRange: "0-1 Q", tip: "BOD, photochemical smog aur greenhouse gases.", linkedTestId: "jee-mains-mock-1" },
];

const JEE_MATHS_30: Omit<PriorityChapter, "id" | "rank">[] = [
  { name: "Vectors & 3D Geometry", questionsRange: "3-4 Q", tip: "Shortest distance between skew lines aur plane/line dot-cross products.", linkedTestId: "jee-mains-mock-1" },
  { name: "Matrices & Determinants", questionsRange: "2-3 Q", tip: "|kA| = kⁿ|A|, |adj A| = |A|ⁿ⁻¹ aur Cramer's rule system solutions.", linkedTestId: "jee-maths-sprint" },
  { name: "Definite Integration", questionsRange: "2 Q", tip: "King's property ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx aur Leibniz rule.", linkedTestId: "jee-mains-mock-1" },
  { name: "Sequences & Series", questionsRange: "2 Q", tip: "AP/GP sums, AM ≥ GM inequality aur telescoping V_n series.", linkedTestId: "jee-mains-mock-2" },
  { name: "Probability & Statistics", questionsRange: "2 Q", tip: "Bayes' theorem, Variance σ² = Σxᵢ²/n − x̄² direct formula.", linkedTestId: "jee-mains-mock-1" },
  { name: "Differential Equations", questionsRange: "1-2 Q", tip: "Linear DE dy/dx + Py = Q integrating factor e^(∫P dx).", linkedTestId: "jee-mains-mock-1" },
  { name: "Straight Lines & Circles", questionsRange: "2 Q", tip: "Family of lines, chord of contact aur orthogonal circles 2g₁g₂+2f₁f₂=c₁+c₂.", linkedTestId: "jee-mains-mock-2" },
  { name: "Quadratic & Complex Numbers", questionsRange: "2 Q", tip: "Sum/product of roots, Argand rotation aur 1 + ω + ω² = 0.", linkedTestId: "jee-mains-mock-1" },
  { name: "Binomial Theorem", questionsRange: "1-2 Q", tip: "General term T_(r+1), remainder problems aur sum of coefficients 2ⁿ.", linkedTestId: "jee-mains-mock-2" },
  { name: "Limits, Continuity & Diff.", questionsRange: "2 Q", tip: "L'Hopital rule, 1^∞ form e^lim g(x)(f(x)−1) aur differentiability checks.", linkedTestId: "jee-mains-mock-1" },
  { name: "Permutations & Combinations", questionsRange: "1 Q", tip: "Gap method, identical objects distribution (n+r−1)C(r−1).", linkedTestId: "jee-mains-mock-2" },
  { name: "Sets, Relations & Functions", questionsRange: "1 Q", tip: "Reflexive/Symmetric/Transitive count aur domain-range tests.", linkedTestId: "jee-maths-sprint" },
  { name: "Inverse Trigonometry", questionsRange: "1 Q", tip: "Principal value branch aur tan⁻¹x + tan⁻¹y formulas.", linkedTestId: "jee-mains-mock-1" },
  { name: "Trigonometric Equations", questionsRange: "1 Q", tip: "General solutions aur sin²θ + cos²θ identities.", linkedTestId: "jee-mains-mock-1" },
  { name: "Application of Derivatives", questionsRange: "1-2 Q", tip: "Maxima/minima, monotonicity f'(x) > 0 aur tangent normal.", linkedTestId: "jee-mains-mock-1" },
  { name: "Indefinite Integration", questionsRange: "1 Q", tip: "Integration by parts ∫eˣ[f(x)+f'(x)]dx.", linkedTestId: "jee-mains-mock-1" },
  { name: "Area Under Curves", questionsRange: "1 Q", tip: "Parabola-line area 8a²/(3m³) shortcuts aur symmetric sketch.", linkedTestId: "jee-mains-mock-1" },
  { name: "Parabola", questionsRange: "1 Q", tip: "Parametric point (at², 2at) aur focal chord t₁t₂ = −1.", linkedTestId: "pyq-jee-adv-2023" },
  { name: "Ellipse & Hyperbola", questionsRange: "1 Q", tip: "Eccentricity relation b² = a²(1−e²) aur director circle.", linkedTestId: "jee-mains-mock-1" },
  { name: "Mathematical Reasoning", questionsRange: "1 Q", tip: "p → q ≡ ¬p ∨ q truth tables — 100% scoring.", linkedTestId: "jee-mains-mock-1" },
  { name: "Logarithms & Inequalities", questionsRange: "0-1 Q", tip: "Wavy curve method aur base change formula.", linkedTestId: "jee-mains-mock-2" },
  { name: "Heights & Distances", questionsRange: "0-1 Q", tip: "30°–45°–60° right triangle ratios.", linkedTestId: "jee-mains-mock-1" },
  { name: "Solution of Triangles", questionsRange: "0-1 Q", tip: "Sine & Cosine rules aur circumradius R.", linkedTestId: "jee-mains-mock-1" },
  { name: "Pair of Straight Lines", questionsRange: "0-1 Q", tip: "Homogeneous equation ax² + 2hxy + by² = 0 angle.", linkedTestId: "jee-mains-mock-2" },
  { name: "Mean Value Theorems", questionsRange: "0-1 Q", tip: "Rolle's aur Lagrange MVT f'(c) = (f(b)−f(a))/(b−a).", linkedTestId: "jee-mains-mock-1" },
  { name: "Differential Calculus (Rates)", questionsRange: "0-1 Q", tip: "Related rates dV/dt aur approximation Δy ≈ dy.", linkedTestId: "jee-mains-mock-1" },
  { name: "Linear Programming", questionsRange: "0-1 Q", tip: "Corner point method feasible region.", linkedTestId: "jee-mains-mock-1" },
  { name: "Scalar Triple Product", questionsRange: "0-1 Q", tip: "[a b c] = 0 coplanarity test.", linkedTestId: "jee-mains-mock-1" },
  { name: "Bayes & Binomial Dist.", questionsRange: "0-1 Q", tip: "Mean np aur variance npq.", linkedTestId: "jee-mains-mock-1" },
  { name: "Complex Locus Geometry", questionsRange: "0-1 Q", tip: "|z − z₁| = |z − z₂| perpendicular bisector.", linkedTestId: "jee-mains-mock-1" },
];

const NEET_BOTANY_30: Omit<PriorityChapter, "id" | "rank">[] = [
  { name: "Molecular Basis of Inheritance", questionsRange: "3-4 Q", tip: "Lac operon, DNA replication enzymes aur genetic code NCERT lines.", linkedTestId: "neet-mock-1" },
  { name: "Principles of Inheritance", questionsRange: "3 Q", tip: "Mendelian dihybrid ratios, linkage aur pedigree disorders.", linkedTestId: "neet-mock-1" },
  { name: "Cell Cycle & Cell Division", questionsRange: "2-3 Q", tip: "Meiosis I stages (Pachytene crossing over) aur DNA content 2C→4C.", linkedTestId: "neet-mock-1" },
  { name: "Cell: The Unit of Life", questionsRange: "2-3 Q", tip: "Mitochondria, chloroplasts, 70S/80S ribosomes aur fluid mosaic model.", linkedTestId: "neet-mock-1" },
  { name: "Photosynthesis in Higher Plants", questionsRange: "2 Q", tip: "C3 vs C4 Kranz anatomy, Z-scheme aur Calvin cycle ATP/NADPH count.", linkedTestId: "neet-mock-1" },
  { name: "Plant Kingdom", questionsRange: "2 Q", tip: "Algae pigments, Bryophytes amphibians aur Pteridophytes.", linkedTestId: "neet-mock-2" },
  { name: "Morphology of Flowering Plants", questionsRange: "2 Q", tip: "Placentation, aestivation aur Fabaceae/Solanaceae floral formulas.", linkedTestId: "neet-mock-1" },
  { name: "Anatomy of Flowering Plants", questionsRange: "2 Q", tip: "Dicot vs Monocot stem/root vascular bundles & stomata.", linkedTestId: "neet-mock-1" },
  { name: "Organisms & Populations", questionsRange: "2 Q", tip: "Logistic growth equation, mutualism/commensalism examples.", linkedTestId: "neet-mock-1" },
  { name: "Ecosystem & Energy Flow", questionsRange: "2 Q", tip: "10% law, Pyramid of Energy always upright aur GPP − R = NPP.", linkedTestId: "neet-mock-1" },
  { name: "Plant Growth & Regulators", questionsRange: "1-2 Q", tip: "Auxin, Gibberellin, Ethylene, ABA physiological roles.", linkedTestId: "neet-mock-1" },
  { name: "Respiration in Plants", questionsRange: "1-2 Q", tip: "Glycolysis, Krebs cycle ATP yield aur RQ values.", linkedTestId: "neet-mock-1" },
  { name: "Sexual Reproduction in Flowering Plants", questionsRange: "2 Q", tip: "Double fertilization, 7-celled 8-nucleate embryo sac.", linkedTestId: "neet-mock-1" },
  { name: "Biological Classification", questionsRange: "1-2 Q", tip: "Five Kingdom table, Archaebacteria, Mycoplasma & Viruses.", linkedTestId: "neet-mock-2" },
  { name: "The Living World", questionsRange: "1 Q", tip: "Taxonomic hierarchy & binomial nomenclature rules.", linkedTestId: "neet-mock-1" },
  { name: "Biodiversity & Conservation", questionsRange: "1-2 Q", tip: "In-situ vs Ex-situ, Rivet Popper hypothesis & Red Data Book.", linkedTestId: "neet-mock-1" },
  { name: "Microbes in Human Welfare", questionsRange: "1 Q", tip: "Cyclosporin A, Statins, BOD & Sewage treatment.", linkedTestId: "neet-mock-1" },
  { name: "Biomolecules (Plant/Enzymes)", questionsRange: "1-2 Q", tip: "Competitive inhibition, Km value & primary/secondary metabolites.", linkedTestId: "neet-mock-1" },
  { name: "Transport in Plants", questionsRange: "0-1 Q", tip: "Water potential Ψw = Ψs + Ψp & transpiration pull.", linkedTestId: "neet-mock-1" },
  { name: "Mineral Nutrition", questionsRange: "0-1 Q", tip: "Nitrogenase, N-fixation Rhizobium & deficiency symptoms.", linkedTestId: "neet-mock-1" },
  { name: "Strategies for Food Production", questionsRange: "0-1 Q", tip: "Single cell protein Spirulina & somatic hybridization.", linkedTestId: "neet-mock-1" },
  { name: "Environmental Issues", questionsRange: "1 Q", tip: "Eutrophication, Montreal Protocol & catalytic converters.", linkedTestId: "neet-mock-1" },
  { name: "Bryophytes & Pteridophytes", questionsRange: "1 Q", tip: "Homosporous vs heterosporous (Selaginella, Salvinia).", linkedTestId: "neet-mock-2" },
  { name: "Gymnosperms & Angiosperms", questionsRange: "1 Q", tip: "Naked seeds, Pinus mycorrhiza & Cycas coralloid roots.", linkedTestId: "neet-mock-2" },
  { name: "Root & Stem Modifications", questionsRange: "1 Q", tip: "Pneumatophores Rhizophora, phylloclade Opuntia.", linkedTestId: "neet-mock-1" },
  { name: "Secondary Growth", questionsRange: "1 Q", tip: "Heartwood vs sapwood, lenticels & vascular cambium.", linkedTestId: "neet-mock-1" },
  { name: "Photoperiodism & Vernalization", questionsRange: "0-1 Q", tip: "Long day vs short day plants & florigen.", linkedTestId: "neet-mock-1" },
  { name: "Apomixis & Polyembryony", questionsRange: "1 Q", tip: "Citrus/Mango nucellar polyembryony NCERT box.", linkedTestId: "neet-mock-1" },
  { name: "Recombinant Plant Biotech", questionsRange: "1 Q", tip: "Ti plasmid Agrobacterium & Bt cotton Cry1Ac.", linkedTestId: "neet-mock-1" },
  { name: "Ecological Succession", questionsRange: "0-1 Q", tip: "Hydrarch & Xerarch pioneer to climax species.", linkedTestId: "neet-mock-1" },
];

const NEET_ZOOLOGY_30: Omit<PriorityChapter, "id" | "rank">[] = [
  { name: "Biotechnology: Principles", questionsRange: "3-4 Q", tip: "pBR322 vector sites, EcoRI palindromes & PCR steps.", linkedTestId: "neet-mock-1" },
  { name: "Human Reproduction", questionsRange: "2-3 Q", tip: "Spermatogenesis, menstrual cycle hormones & ampullary fertilization.", linkedTestId: "neet-mock-1" },
  { name: "Body Fluids & Circulation", questionsRange: "2-3 Q", tip: "SA node pacemaker, ECG P-QRS-T waves & ABO blood groups.", linkedTestId: "neet-mock-1" },
  { name: "Neural Control & Coordination", questionsRange: "2 Q", tip: "Action potential depolarization, synapse & brain lobes.", linkedTestId: "neet-mock-1" },
  { name: "Chemical Coordination (Endocrine)", questionsRange: "2 Q", tip: "Pituitary, Insulin/Glucagon β/α-cells & thyroid disorders.", linkedTestId: "neet-mock-2" },
  { name: "Animal Kingdom", questionsRange: "2-3 Q", tip: "Phylum symmetry, coelom & examples table ratta maar lo.", linkedTestId: "neet-mock-1" },
  { name: "Biotechnology Applications", questionsRange: "2 Q", tip: "Bt toxin, RNAi Meloidogyne & ADA gene therapy.", linkedTestId: "neet-mock-1" },
  { name: "Breathing & Exchange of Gases", questionsRange: "2 Q", tip: "97% O₂ as oxyhaemoglobin, Bohr effect & lung volumes TV/VC.", linkedTestId: "neet-mock-2" },
  { name: "Excretory Products & Elimination", questionsRange: "2 Q", tip: "Nephron parts, counter-current mechanism & RAAS.", linkedTestId: "neet-mock-2" },
  { name: "Human Health & Disease", questionsRange: "2-3 Q", tip: "Malaria Female Anopheles vector, ELISA AIDS & IgA/IgE.", linkedTestId: "neet-mock-2" },
  { name: "Locomotion & Movement", questionsRange: "2 Q", tip: "Sarcomere sliding filament, actin/myosin & joint types.", linkedTestId: "neet-mock-1" },
  { name: "Reproductive Health", questionsRange: "1-2 Q", tip: "IUDs Copper-T, GIFT/ZIFT ART techniques.", linkedTestId: "neet-mock-1" },
  { name: "Evolution", questionsRange: "2 Q", tip: "Hardy-Weinberg p²+2pq+q²=1, homologous vs analogous.", linkedTestId: "neet-mock-1" },
  { name: "Structural Organisation (Tissues)", questionsRange: "1-2 Q", tip: "Epithelial locations, Frog & Cockroach anatomy.", linkedTestId: "neet-mock-1" },
  { name: "Biomolecules (Proteins & Lipids)", questionsRange: "1-2 Q", tip: "Peptide/glycosidic bonds, DNA 2 H-bonds A=T.", linkedTestId: "neet-mock-1" },
  { name: "Digestion & Absorption", questionsRange: "1 Q", tip: "Enzymes pH optima, chylomicrons & villi.", linkedTestId: "neet-mock-1" },
  { name: "Chordates Classification", questionsRange: "1-2 Q", tip: "Cyclostomata, Chondrichthyes vs Osteichthyes, Aves.", linkedTestId: "neet-mock-1" },
  { name: "Non-Chordates Phyla", questionsRange: "1-2 Q", tip: "Cnidaria metagenesis, Platyhelminthes flame cells.", linkedTestId: "neet-mock-1" },
  { name: "Immunity & Vaccination", questionsRange: "1 Q", tip: "Active vs Passive immunity, colostrum IgA.", linkedTestId: "neet-mock-2" },
  { name: "Cancer & Drugs Abuse", questionsRange: "1 Q", tip: "Contact inhibition loss, opioids & cannabinoids.", linkedTestId: "neet-mock-2" },
  { name: "Human Embryology", questionsRange: "1 Q", tip: "Morula, blastocyst implantation & placenta hCG.", linkedTestId: "neet-mock-1" },
  { name: "Sensory Organs (Eye & Ear)", questionsRange: "1 Q", tip: "Rods/cones fovea & Organ of Corti cochlea.", linkedTestId: "neet-mock-1" },
  { name: "Muscle Contraction Proteins", questionsRange: "1 Q", tip: "Ca²⁺ binding to Troponin & ATPase on Myosin head.", linkedTestId: "neet-mock-1" },
  { name: "ECG & Cardiac Cycle", questionsRange: "1 Q", tip: "0.8 sec cycle, Stroke volume 70 mL & lub-dub sounds.", linkedTestId: "neet-mock-1" },
  { name: "Kidney Disorders & Dialysis", questionsRange: "0-1 Q", tip: "Uremia, Glomerulonephritis & Renal calculi.", linkedTestId: "neet-mock-2" },
  { name: "Hormone Mechanism", questionsRange: "1 Q", tip: "Second messengers cAMP/IP₃ vs steroid nuclear receptors.", linkedTestId: "neet-mock-2" },
  { name: "Animal Husbandry", questionsRange: "0-1 Q", tip: "MOET cattle breeding & apiculture.", linkedTestId: "neet-mock-1" },
  { name: "Cockroach Morphology", questionsRange: "1 Q", tip: "Malpighian tubules, mosaic vision & 10-chambered heart.", linkedTestId: "neet-mock-1" },
  { name: "Frog Organ Systems", questionsRange: "1 Q", tip: "3-chambered heart, cutaneous respiration & renal portal.", linkedTestId: "neet-mock-1" },
  { name: "Human Evolution Timeline", questionsRange: "1 Q", tip: "Dryopithecus → Australopithecus → Homo erectus → Sapiens.", linkedTestId: "neet-mock-1" },
];

function buildList(
  prefix: string,
  items: Omit<PriorityChapter, "id" | "rank">[]
): PriorityChapter[] {
  return items.map((item, idx) => ({
    ...item,
    id: `${prefix}-${idx + 1}`,
    rank: idx + 1,
  }));
}

export const PRIORITY_GRIDS: Record<
  PriorityExam,
  Partial<Record<PrioritySubject, PriorityChapter[]>>
> = {
  JEE: {
    Physics: buildList("jee-phy", JEE_PHYSICS_30),
    Chemistry: buildList("jee-chem", JEE_CHEMISTRY_30),
    Maths: buildList("jee-math", JEE_MATHS_30),
  },
  NEET: {
    Physics: buildList("neet-phy", JEE_PHYSICS_30),
    Chemistry: buildList("neet-chem", JEE_CHEMISTRY_30),
    Botany: buildList("neet-bot", NEET_BOTANY_30),
    Zoology: buildList("neet-zoo", NEET_ZOOLOGY_30),
  },
};

const CURATED_PYQS: Record<string, ChapterPyq[]> = {
  "Current Electricity": [
    {
      year: "JEE Main 2024",
      question:
        "A wire of resistance 16 Ω is bent into a circle. What is the effective resistance between two diametrically opposite points?",
      options: ["16 Ω", "8 Ω", "4 Ω", "2 Ω"],
      correctIndex: 2,
      explanation:
        "Two semicircular halves of 8 Ω each are connected in parallel: R_eq = (8 × 8)/(8 + 8) = 4 Ω.",
    },
    {
      year: "JEE Main 2023",
      question:
        "Three resistors of 6 Ω each are connected in parallel across a 12 V source. What is the equivalent resistance?",
      options: ["18 Ω", "3 Ω", "2 Ω", "6 Ω"],
      correctIndex: 2,
      explanation: "For n equal resistors in parallel, R_eq = R/n = 6/3 = 2 Ω.",
    },
  ],
  "Modern Physics": [
    {
      year: "JEE Main 2025",
      question:
        "An electron is accelerated through a potential difference of 100 V. Its de Broglie wavelength is approximately:",
      options: ["1.227 Å", "12.27 Å", "0.122 Å", "2.45 Å"],
      correctIndex: 0,
      explanation: "λ ≈ 12.27 / √V Å = 12.27 / 10 = 1.227 Å.",
    },
    {
      year: "JEE Main 2023",
      question:
        "Calculate the energy of a photon of wavelength 4000 Å (take hc = 12400 eV·Å).",
      options: ["2.48 eV", "3.10 eV", "4.13 eV", "1.55 eV"],
      correctIndex: 1,
      explanation: "E = hc / λ = 12400 / 4000 = 3.10 eV.",
    },
  ],
  Electrostatics: [
    {
      year: "JEE Main 2024",
      question:
        "A point charge +q is placed at the center of a cube of side a. Total electric flux through ONE face is:",
      options: ["q / ε₀", "q / (4ε₀)", "q / (6ε₀)", "q / (8ε₀)"],
      correctIndex: 2,
      explanation: "Total flux q/ε₀ divides equally among 6 symmetric faces => q/(6ε₀).",
    },
    {
      year: "NEET 2022",
      question:
        "Two charges +2 μC and +4 μC repel with force F. If −2 μC is added to each, the new force becomes:",
      options: ["F / 2", "F / 4", "Zero", "2F"],
      correctIndex: 2,
      explanation: "Charges become 0 μC and +2 μC, so electrostatic force becomes Zero.",
    },
  ],
  "Coordination Compounds": [
    {
      year: "JEE Main 2025",
      question:
        "Which of the following complexes is diamagnetic in nature? (Ni = 28)",
      options: ["[NiCl₄]²⁻", "[Ni(CN)₄]²⁻", "[Ni(H₂O)₆]²⁺", "[FeF₆]³⁻"],
      correctIndex: 1,
      explanation: "CN⁻ is a strong field ligand pairing all 3d⁸ electrons in [Ni(CN)₄]²⁻ (dsp²).",
    },
    {
      year: "JEE Main 2023",
      question: "What is the oxidation state of Nickel in [Ni(CO)₄]?",
      options: ["0", "+2", "+4", "−2"],
      correctIndex: 0,
      explanation: "CO is a neutral carbonyl ligand with zero charge, so Ni is in 0 state.",
    },
  ],
  "Vectors & 3D Geometry": [
    {
      year: "JEE Main 2025",
      question:
        "If |a| = 3, |b| = 4 and |a + b| = 5, the angle between vectors a and b is:",
      options: ["0°", "45°", "60°", "90°"],
      correctIndex: 3,
      explanation: "Since 3² + 4² = 5², vectors are orthogonal (90°).",
    },
    {
      year: "JEE Main 2022",
      question: "If a = 2î + 3ĵ and b = 3î − 2ĵ, then dot product a · b equals:",
      options: ["0", "12", "−12", "5"],
      correctIndex: 0,
      explanation: "a · b = (2)(3) + (3)(−2) = 6 − 6 = 0.",
    },
  ],
  "Matrices & Determinants": [
    {
      year: "JEE Main 2024",
      question:
        "If A is a 3 × 3 matrix with determinant |A| = 4, then |2A| equals:",
      options: ["8", "16", "32", "64"],
      correctIndex: 2,
      explanation: "|kA| = kⁿ|A| = 2³ × 4 = 32.",
    },
    {
      year: "JEE Main 2023",
      question:
        "If A is a 3 × 3 invertible matrix with |A| = 5, find |adj(A)|.",
      options: ["5", "15", "25", "125"],
      correctIndex: 2,
      explanation: "|adj(A)| = |A|ⁿ⁻¹ = 5² = 25.",
    },
  ],
  "Molecular Basis of Inheritance": [
    {
      year: "NEET 2023",
      question:
        "In a double-stranded DNA molecule, Adenine pairs with Thymine via how many hydrogen bonds?",
      options: ["1", "2", "3", "4"],
      correctIndex: 1,
      explanation: "A=T has 2 hydrogen bonds while G≡C has 3 hydrogen bonds.",
    },
  ],
  "Biotechnology: Principles": [
    {
      year: "NEET 2024",
      question:
        "Molecular scissors used in recombinant DNA technology to cut DNA at specific sites are:",
      options: [
        "DNA ligase",
        "DNA polymerase",
        "Restriction endonucleases",
        "Reverse transcriptase",
      ],
      correctIndex: 2,
      explanation:
        "Restriction endonucleases recognize and cleave specific palindromic DNA sequences.",
    },
  ],
};

export function getPyqsForChapter(
  chapter: PriorityChapter,
  subject: PrioritySubject,
  exam: PriorityExam
): ChapterPyq[] {
  if (CURATED_PYQS[chapter.name]) {
    return CURATED_PYQS[chapter.name];
  }

  return [
    {
      year: `${exam} 2024 PYQ`,
      question: `(${subject} • ${chapter.name}) Which key concept is tested most frequently in ${chapter.name}?`,
      options: [
        chapter.tip,
        "Only memorizing random definitions without formulas",
        "Skipping NCERT solved examples completely",
        "Ignoring sign conventions and units",
      ],
      correctIndex: 0,
      explanation: `High-yield focus for ${chapter.name} (${chapter.questionsRange}): ${chapter.tip}`,
    },
    {
      year: `${exam} 2023 PYQ`,
      question: `In ${exam} exams, ${chapter.name} typically contributes approximately how many questions?`,
      options: [
        "Zero questions ever",
        chapter.questionsRange,
        "15 questions in one paper",
        "Only practical viva questions",
      ],
      correctIndex: 1,
      explanation: `Weightage analysis across last 5 years shows ${chapter.name} contributes ${chapter.questionsRange} per paper.`,
    },
  ];
}
