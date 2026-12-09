import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library only auto-cleans when vitest globals are on; without it each test leaks its registrations.
afterEach(cleanup);
