export type AnimationType =
  | "add"
  | "resuspend"
  | "incubate"
  | "incubate-ice"
  | "invert"
  | "centrifuge"
  | "transfer"
  | "discard"
  | "airdry"

export type Band = {
  color: string
  /** fraction of the liquid column, top -> bottom order in the array */
  fraction: number
  precipitate?: boolean
  viscous?: boolean
}

export type Pellet = {
  color: string
  kind: "cells" | "debris" | "dna"
}

export type TubeState = {
  /** 0..1 how full the tube is */
  fillLevel: number
  bands: Band[]
  pellet?: Pellet
  /** label printed on the tube */
  tubeLabel: string
  temp?: "RT" | "ICE"
}

export type ProtocolStep = {
  id: number
  short: string
  title: string
  instruction: string
  reagent?: { name: string; volume: string; color: string }
  action: string
  animation: AnimationType
  /** ~ how long the real step takes */
  realTime: string
  /** the science behind the step */
  note: string
  /** resulting tube state after this step is performed */
  result: TubeState
}

// Reagent / liquid colors (data visualization, not UI chrome)
const C = {
  culture: "#b9c26a",
  cellPellet: "#cdb46a",
  solI: "#bfe3f2",
  resuspended: "#cddba0",
  lysate: "#dce9c4",
  clearLysate: "#e7f0d7",
  solIII: "#eef3f8",
  debris: "#e8ece2",
  cleared: "#eaf3fb",
  emulsion: "#f0dcd6",
  organic: "#f2cfcf",
  aqueous: "#e6f2fb",
  isoprop: "#eef4f6",
  dnaCloud: "#e2eef6",
  dnaPellet: "#f7fbff",
  te: "#e4f1fb",
}

export const INITIAL_TUBE: TubeState = {
  fillLevel: 0.85,
  bands: [{ color: C.culture, fraction: 1 }],
  tubeLabel: "Culture",
  temp: "RT",
}

export const PROTOCOL: ProtocolStep[] = [
  {
    id: 1,
    short: "Harvest cells",
    title: "Harvest cells by centrifugation",
    instruction:
      "Take 2 ml of overnight bacterial culture and harvest the cells by centrifugation for 5 minutes. Discard the supernatant carefully.",
    action: "Centrifuge & discard supernatant",
    animation: "centrifuge",
    realTime: "5 min spin",
    note: "Spinning pellets the bacterial cells at the bottom. The spent growth medium (supernatant) is discarded, leaving a concentrated cell pellet to work with.",
    result: {
      fillLevel: 0.05,
      bands: [{ color: C.cellPellet, fraction: 1 }],
      pellet: { color: C.cellPellet, kind: "cells" },
      tubeLabel: "Cell pellet",
      temp: "RT",
    },
  },
  {
    id: 2,
    short: "Solution I",
    title: "Resuspend in Solution I",
    instruction:
      "Add 100 μl of Solution I to the cell pellet and resuspend the cells by gentle mixing.",
    reagent: { name: "Solution I", volume: "100 μl", color: C.solI },
    action: "Add Solution I & resuspend",
    animation: "resuspend",
    realTime: "gentle mix",
    note: "Solution I (glucose, Tris-HCl, EDTA) resuspends the cells. EDTA chelates divalent cations to destabilise the cell wall, while glucose maintains osmotic balance.",
    result: {
      fillLevel: 0.16,
      bands: [{ color: C.resuspended, fraction: 1 }],
      pellet: { color: C.cellPellet, kind: "cells" },
      tubeLabel: "Cells + Sol I",
      temp: "RT",
    },
  },
  {
    id: 3,
    short: "Incubate",
    title: "Incubate at room temperature",
    instruction: "Incubate the mixture at room temperature for 5 minutes.",
    action: "Incubate (RT)",
    animation: "incubate",
    realTime: "5 min",
    note: "Room temperature incubation lets Solution I act evenly on all cells, ensuring the suspension is uniform before lysis.",
    result: {
      fillLevel: 0.16,
      bands: [{ color: C.resuspended, fraction: 1 }],
      tubeLabel: "Cells + Sol I",
      temp: "RT",
    },
  },
  {
    id: 4,
    short: "Solution II",
    title: "Lyse with Solution II",
    instruction:
      "Add 200 μl of Solution II to the mixture and mix by gently inverting the tubes for 5 minutes.",
    reagent: { name: "Solution II", volume: "200 μl", color: "#d9f2e6" },
    action: "Add Solution II & invert",
    animation: "invert",
    realTime: "invert 5 min",
    note: "Solution II (NaOH + SDS) is the lysis buffer. SDS dissolves the cell membrane while NaOH denatures chromosomal DNA and proteins. The mixture turns clear and viscous — never vortex, or you will shear the plasmid.",
    result: {
      fillLevel: 0.4,
      bands: [{ color: C.lysate, fraction: 1, viscous: true }],
      tubeLabel: "Lysate",
      temp: "RT",
    },
  },
  {
    id: 5,
    short: "Incubate",
    title: "Incubate at room temperature",
    instruction: "Incubate for 5–10 minutes at room temperature.",
    action: "Incubate (RT)",
    animation: "incubate",
    realTime: "5–10 min",
    note: "Controlled lysis time is critical. Too short and cells are not fully lysed; too long and chromosomal DNA is irreversibly denatured and contaminates the prep.",
    result: {
      fillLevel: 0.4,
      bands: [{ color: C.clearLysate, fraction: 1, viscous: true }],
      tubeLabel: "Lysate",
      temp: "RT",
    },
  },
  {
    id: 6,
    short: "Solution III",
    title: "Neutralize with ice-cold Solution III",
    instruction:
      "Add 500 μl of ice-cold Solution III to the mixture and mix by inverting the tube.",
    reagent: { name: "Solution III", volume: "500 μl", color: C.solIII },
    action: "Add Solution III & invert",
    animation: "invert",
    realTime: "invert",
    note: "Solution III (potassium acetate, pH ~5.5) neutralises the lysate. Plasmid DNA quickly re-anneals and stays in solution, while chromosomal DNA, proteins and SDS form an insoluble white precipitate.",
    result: {
      fillLevel: 0.82,
      bands: [{ color: C.solIII, fraction: 1, precipitate: true }],
      tubeLabel: "Neutralized",
      temp: "ICE",
    },
  },
  {
    id: 7,
    short: "Ice",
    title: "Incubate on ice",
    instruction: "Incubate on ice for 10 minutes.",
    action: "Incubate on ice",
    animation: "incubate-ice",
    realTime: "10 min",
    note: "Chilling maximises precipitation of the potassium–SDS–protein–chromosomal DNA complex, so it can be pelleted cleanly away from the plasmid.",
    result: {
      fillLevel: 0.82,
      bands: [{ color: C.solIII, fraction: 1, precipitate: true }],
      tubeLabel: "Neutralized",
      temp: "ICE",
    },
  },
  {
    id: 8,
    short: "Centrifuge",
    title: "Centrifuge the precipitate",
    instruction: "Centrifuge at 10,000 rpm for 5 minutes.",
    action: "Centrifuge 10,000 rpm",
    animation: "centrifuge",
    realTime: "5 min spin",
    note: "High-speed centrifugation pellets the white precipitate (chromosomal DNA, proteins, debris). The plasmid DNA remains dissolved in the clear supernatant.",
    result: {
      fillLevel: 0.82,
      bands: [
        { color: C.cleared, fraction: 0.8 },
        { color: C.debris, fraction: 0.2 },
      ],
      pellet: { color: C.debris, kind: "debris" },
      tubeLabel: "Spun down",
      temp: "RT",
    },
  },
  {
    id: 9,
    short: "Transfer",
    title: "Transfer supernatant to a fresh tube",
    instruction: "Transfer the supernatant into a fresh tube.",
    action: "Transfer supernatant",
    animation: "transfer",
    realTime: "careful pipetting",
    note: "Only the plasmid-containing supernatant is kept. Avoid disturbing the pellet so contaminants are left behind in the old tube.",
    result: {
      fillLevel: 0.62,
      bands: [{ color: C.cleared, fraction: 1 }],
      tubeLabel: "Cleared lysate",
      temp: "RT",
    },
  },
  {
    id: 10,
    short: "Phenol-CHCl₃",
    title: "Extract with phenol–chloroform",
    instruction:
      "Add 400 μl of phenol–chloroform mixture, mix well by inverting, and incubate at room temperature for 5 minutes.",
    reagent: { name: "Phenol–chloroform", volume: "400 μl", color: C.organic },
    action: "Add phenol–chloroform & invert",
    animation: "invert",
    realTime: "invert + 5 min",
    note: "Phenol–chloroform denatures and extracts residual proteins into the organic phase, purifying the nucleic acids. Handle in a fume hood — it is toxic and corrosive.",
    result: {
      fillLevel: 0.88,
      bands: [{ color: C.emulsion, fraction: 1 }],
      tubeLabel: "Extraction",
      temp: "RT",
    },
  },
  {
    id: 11,
    short: "Centrifuge",
    title: "Separate the phases",
    instruction: "Centrifuge at 10,000 rpm for 5 minutes.",
    action: "Centrifuge 10,000 rpm",
    animation: "centrifuge",
    realTime: "5 min spin",
    note: "Centrifugation separates two phases: the lower organic phase (with proteins) and the upper aqueous phase containing the plasmid DNA, with denatured protein at the interphase.",
    result: {
      fillLevel: 0.88,
      bands: [
        { color: C.aqueous, fraction: 0.5, viscous: true },
        { color: "#f6e7c9", fraction: 0.08 },
        { color: C.organic, fraction: 0.42 },
      ],
      tubeLabel: "Two phases",
      temp: "RT",
    },
  },
  {
    id: 12,
    short: "Collect",
    title: "Collect the aqueous phase",
    instruction:
      "Collect the viscous supernatant (upper aqueous phase) using cut tips and transfer it to a fresh tube.",
    action: "Collect aqueous phase (cut tips)",
    animation: "transfer",
    realTime: "careful pipetting",
    note: "Cut pipette tips have a wider bore that avoids shearing the large, viscous plasmid DNA. Take only the upper aqueous phase and avoid the interphase.",
    result: {
      fillLevel: 0.5,
      bands: [{ color: C.aqueous, fraction: 1, viscous: true }],
      tubeLabel: "Aqueous DNA",
      temp: "RT",
    },
  },
  {
    id: 13,
    short: "Isopropanol",
    title: "Precipitate with isopropanol",
    instruction:
      "Add 0.8 ml of isopropanol and mix gently by inversion. Incubate for 30 minutes at room temperature.",
    reagent: { name: "Isopropanol", volume: "0.8 ml", color: C.isoprop },
    action: "Add isopropanol & incubate",
    animation: "incubate",
    realTime: "30 min",
    note: "Isopropanol makes the DNA insoluble so it precipitates out of solution. It is efficient at room temperature and uses a smaller volume than ethanol.",
    result: {
      fillLevel: 0.9,
      bands: [{ color: C.dnaCloud, fraction: 1, precipitate: true }],
      tubeLabel: "DNA precipitating",
      temp: "RT",
    },
  },
  {
    id: 14,
    short: "Centrifuge",
    title: "Pellet the plasmid DNA",
    instruction: "Centrifuge the contents at 10,000 rpm for 10 minutes.",
    action: "Centrifuge 10,000 rpm",
    animation: "centrifuge",
    realTime: "10 min spin",
    note: "The precipitated plasmid DNA is spun into a small, often translucent pellet at the bottom of the tube.",
    result: {
      fillLevel: 0.9,
      bands: [{ color: C.isoprop, fraction: 1 }],
      pellet: { color: C.dnaPellet, kind: "dna" },
      tubeLabel: "DNA pellet",
      temp: "RT",
    },
  },
  {
    id: 15,
    short: "Discard",
    title: "Discard the supernatant",
    instruction:
      "Discard the supernatant after centrifugation, keeping the DNA pellet. (Contaminating salt can be removed with a 70% ethanol wash.)",
    action: "Discard supernatant",
    animation: "discard",
    realTime: "decant",
    note: "The isopropanol supernatant is removed, leaving the DNA pellet. A 70% ethanol wash removes co-precipitated salts without dissolving the DNA.",
    result: {
      fillLevel: 0.05,
      bands: [{ color: C.dnaPellet, fraction: 1 }],
      pellet: { color: C.dnaPellet, kind: "dna" },
      tubeLabel: "Washed pellet",
      temp: "RT",
    },
  },
  {
    id: 16,
    short: "Resuspend",
    title: "Air-dry and resuspend in TE buffer",
    instruction:
      "After air-drying for 5 minutes, add 100 μl of TE buffer (or autoclaved distilled water) to the pellet to resuspend the plasmid DNA.",
    reagent: { name: "TE buffer", volume: "100 μl", color: C.te },
    action: "Air-dry & add TE buffer",
    animation: "airdry",
    realTime: "5 min dry",
    note: "Air-drying removes residual ethanol. TE buffer dissolves and stabilises the plasmid DNA (Tris keeps pH stable; EDTA inhibits DNases). Your purified plasmid is ready!",
    result: {
      fillLevel: 0.15,
      bands: [{ color: C.te, fraction: 1 }],
      tubeLabel: "Plasmid DNA",
      temp: "RT",
    },
  },
]
