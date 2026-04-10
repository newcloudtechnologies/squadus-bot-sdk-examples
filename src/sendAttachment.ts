/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */
import * as path from 'path';

import { MySquadusClient } from '@squadus/botsdk';
import 'dotenv/config';

import { consoleError, consoleLog } from './utils/colorConsole';
import { handleError } from './utils/handleError';

const {
    TOKEN,
    SERVER,
    PARTNER_NAME = '',
    ALLOWED_ATTACHMENT_PATH,
} = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
    allowedAttachmentsPath: ALLOWED_ATTACHMENT_PATH || '',
});

(async (): Promise<void> => {
    try {
        await squadusClient.connect(handleError);
        const response =
            await squadusClient.room.createDirectRoom(PARTNER_NAME);
        const roomId = response?.rid;
        if (!roomId) {
            consoleError('Room was not created', response);
            process.exit();
        }
        consoleLog(`Room with id ${roomId} was created successfully`);

        const res = await squadusClient.message.sendAttachment({
            rid: roomId,
            msg: 'Image with logo',
            path: path.resolve(__dirname, 'example.png'),
        });
        if (!res) {
            consoleError('Message was not sent', res);
            process.exit();
        }
        consoleLog(
            `Message with attachment was successfully sent to room ${roomId}`,
        );
        process.exit();
    } catch (error) {
        // look up the implementation of handleError()
        // to learn more about MySquadusClient error handling
        handleError(error);
        process.exit();
    }
})();
