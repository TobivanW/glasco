import type { Piece } from '#lib/site.js';
import pieces from '#lib/data/pieces.json';

// ponytail: static JSON; swap for `await fetch('/api/pieces')` (or a remote function) once the backend exists.
export const load = () => ({ pieces: pieces as Piece[] });
