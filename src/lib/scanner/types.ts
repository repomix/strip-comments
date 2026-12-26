export interface ScanMetadata {
  captureCandidates?: boolean;
  candidates?: number[];
  kept?: number[];
  tagComments?: Set<number>;
}

// Alternating slash positions and their regex flags.
export type Slashes = (number | boolean)[];
