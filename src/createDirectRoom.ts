/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */
import { MySquadusClient } from '@squadus/botsdk';
import 'dotenv/config';

import { consoleError, consoleLog } from './utils/colorConsole';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER, PARTNER_NAME = '' } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});

(async (): Promise<void> => {
    try {
        await squadusClient.connect(handleError);
        const response =
            await squadusClient.room.createDirectRoom(PARTNER_NAME);
        const roomId = response?.rid;

        if (!roomId) {
            consoleError(
                `Failed to receive direct chat information with ${PARTNER_NAME}`,
                response,
            );
            process.exit();
        }

        consoleLog(
            `Direct chat information with ${PARTNER_NAME} has been received successfully. Room ID: ${roomId}`,
        );

        process.exit();
    } catch (error) {
        // look up the implementation of handleError()
        // to learn more about MySquadusClient error handling
        handleError(error);
        process.exit();
    }
})();
