import settings from './web-config.js';
import { verifiedShape } from './config.js';
import { createAdapter } from './adapter.js';
import { mount } from './view.js';

const config = verifiedShape(settings);
mount(config && createAdapter(config));
