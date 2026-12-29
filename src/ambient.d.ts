/* Type declarations for what the browser and the language bring along, none of this ends up in the build. */
/// <reference types="vite/client" />

/* Whatever is read from storage or the network has to be checked before it is used */
interface JSON {
  parse(text: string | null): unknown;
}

/* The records of this project (weapons, floors, texts and so on) never have more keys than their type says.
   So their keys keep their names instead of becoming plain strings. */
interface ObjectConstructor {
  hasOwn<T extends object>(o: T, k: unknown): k is keyof T;
  keys<K extends string>(o: Partial<Record<K, unknown>>): K[];
}
