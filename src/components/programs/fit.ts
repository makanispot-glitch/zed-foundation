/** Names of programmes are painted big. A longer one gets a smaller brush: a class for each step, styled by the sign itself. */
export const fit = (title: string) => (title.length > 55 ? 'longer' : title.length > 22 ? 'long' : '');
