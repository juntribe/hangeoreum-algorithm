import { loadBalancing } from './loadBalancing.js';
import { loginState } from './loginState.js';
import { normalization } from './normalization.js';
import { transaction } from './transaction.js';
import { urlJourney } from './urlJourney.js';
import { virtualMemory } from './virtualMemory.js';
import { webSecurity } from './webSecurity.js';

export const STORIES = [urlJourney, loginState, webSecurity, loadBalancing, virtualMemory, transaction, normalization];
