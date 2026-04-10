/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */

import 'dotenv/config';
import { MySquadusClient } from '@squadus/botsdk';

import { handleError } from './utils/handleError';

// Set PROXY_URL in .env http://user:password@proxy.example.com:8080
const { TOKEN, SERVER, PROXY_URL } = process.env;

const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
    proxyUrl: PROXY_URL,
});

(async (): Promise<void> => {
    try {
        await squadusClient.connect(handleError);

        console.log('Connected via proxy successfully');
        process.exit();
    } catch (error) {
        handleError(error);
        process.exit();
    }
})();
