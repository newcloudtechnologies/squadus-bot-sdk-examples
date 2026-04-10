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
import { MESSAGE_TEXT, REPLY_TEXT } from './utils/constants';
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
            consoleLog('Room was not created');
            process.exit();
        }
        consoleLog(`Room with id ${roomId} was created successfully`);
        const res = await squadusClient.message.sendMessageByRid({
            rid: roomId,
            msg: MESSAGE_TEXT,
        });
        if (!res) {
            consoleError('Message was not sent', res);
            process.exit();
        }
        consoleLog(
            `Message with text "${MESSAGE_TEXT}" was successfully sent to ${PARTNER_NAME}`,
        );
        const replyRes = await squadusClient.message.sendMessageToThread({
            rid: roomId,
            msg: REPLY_TEXT,
            parentMessageId: res._id,
        });
        if (!replyRes) {
            consoleError('Message was not sent', replyRes);
            process.exit();
        }
        consoleLog(
            `Message with text "${REPLY_TEXT}" was successfully sent to THREAD`,
        );
        process.exit();
    } catch (error) {
        // look up the implementation of handleError()
        // to learn more about MySquadusClient error handling
        handleError(error);
        process.exit();
    }
})();
