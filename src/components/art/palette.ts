/** Flat colours, each with the single darker step used on its shaded (left) side. */
export const ink = {
  teal: ['#0c4f55', '#083b40'],
  red: ['#c8371f', '#9c2813'],
  orange: ['#ff7a1a', '#d85c08'],
  yellow: ['#ffc533', '#e79d16'],
  mint: ['#d9f0e6', '#aed3c5'],
  white: ['#ffffff', '#d3e6df'],
  wood: ['#f3b155', '#c9792b'],
  deep: ['#08292c', '#041719'],
  green: ['#3f9b45', '#2d7633'],
} as const;
export type Ink = keyof typeof ink;
