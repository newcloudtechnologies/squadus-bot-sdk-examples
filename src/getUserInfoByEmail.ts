/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */
import 'dotenv/config';
import { MySquadusClient } from '@squadus/botsdk';

import { consoleError, consoleLog } from './utils/colorConsole';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER, PARTNER_EMAIL = '' } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});

(async (): Promise<void> => {
    try {
        await squadusClient.connect(handleError);
        const userInfoResponse =
            await squadusClient.getUserInfoByEmail(PARTNER_EMAIL);

        if (!userInfoResponse) {
            consoleError(`User with email ${PARTNER_EMAIL} was not found`);
            process.exit();
        }
        consoleLog(
            `Info about user with email ${PARTNER_EMAIL} was found:`,
            userInfoResponse,
        );
        process.exit();
    } catch (error) {
        handleError(error);
        process.exit();
    }
})();
