/* The first module of the game: takes over the save from the old address before src/save.ts and others load theirs. */
import { takeFromAddress } from './address.ts';

takeFromAddress((question) => confirm(question));
