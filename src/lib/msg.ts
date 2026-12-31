/** Marks text that is translated later through t(), so that tests can check it has a translation. */
export const msg = <T extends string>(text: T): T => text
