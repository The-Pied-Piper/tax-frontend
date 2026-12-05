import { caAbAdapter } from './ca-ab';
import { caBcAdapter } from './ca-bc';
import { caMbAdapter } from './ca-mb';
import { caOnAdapter } from './ca-on';
import { caQcAdapter } from './ca-qc';
import { caNtAdapter } from './ca-nt';
import { caNuAdapter } from './ca-nu';
import { caSkAdapter } from './ca-sk';
import { caYtAdapter } from './ca-yt';
import { AdapterRegistry } from './registry';

export * from './types';
export { advancedGroups, fallbackResult } from './fallback';
export { COMING_SOON } from './coming-soon';
export { AdapterRegistry } from './registry';

/** The registry the page uses. Adding a jurisdiction means registering one adapter here. */
export const adapters = new AdapterRegistry();
adapters.register(caAbAdapter);
adapters.register(caBcAdapter);
adapters.register(caMbAdapter);
adapters.register(caOnAdapter);
adapters.register(caQcAdapter);
adapters.register(caNtAdapter);
adapters.register(caNuAdapter);
adapters.register(caSkAdapter);
adapters.register(caYtAdapter);
