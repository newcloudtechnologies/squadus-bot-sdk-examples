/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */

import 'dotenv/config';
import { LastMessage, MySquadusClient } from '@squadus/botsdk';

import { consoleError, consoleLog } from './utils/colorConsole';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER, PARTNER_NAME = '' } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});

const TEST_TIMEOUT = 120000;

(async (): Promise<void> => {
    try {
        if (!PARTNER_NAME) {
            consoleError(
                'Environment variable PARTNER_NAME is required for this example',
            );
            process.exit();
        }

        await squadusClient.connect(handleError);

        const botUserId = squadusClient.wsClient.userId;
        if (!botUserId) {
            consoleError('Bot user id was not received after connect');
            process.exit();
        }

        const responseData =
            await squadusClient.room.createDirectRoom(PARTNER_NAME);
        const targetRoomId = responseData?.rid || '';

        if (!targetRoomId) {
            consoleError('Could not create direct dialog', responseData);
            process.exit();
        }

        consoleLog(`Direct dialog with ${PARTNER_NAME} created`);

        const parentMessage = await squadusClient.message.sendMessageByRid({
            rid: targetRoomId,
            msg: '[subscribeMessagesThread] Parent message for thread test',
        });
        const parentMessageId = parentMessage._id;

        consoleLog('Parent message sent, now subscribing to all messages');

        const messageSubscription = await squadusClient.subscription.onMessage(
            async (message: LastMessage) => {
                const { msg, rid, tmid, u } = message;

                if (
                    u._id === botUserId ||
                    rid !== targetRoomId ||
                    tmid !== parentMessageId
                ) {
                    return;
                }

                const authorName = u.username || u.name || u._id;
                consoleLog(`Got thread reply from ${authorName}: ${msg}`);

                if (!/hi/i.test(msg)) {
                    consoleLog('Waiting for "hi" in thread to finish test');
                    return;
                }

                await squadusClient.message.sendMessageToThread({
                    rid,
                    msg: 'Test passed :white_check_mark:',
                    parentMessageId,
                });
                consoleLog('Thread messages work in existing room');
                await messageSubscription.unsubscribe();
                clearTimeout(testTimeout);
                process.exit();
            },
            undefined,
            { includeThreadMessages: true },
        );

        await squadusClient.message.sendMessageToThread({
            rid: targetRoomId,
            parentMessageId,
            msg: `Reply with "hi" in this thread to check that bot can receive thread messages.`,
        });

        consoleLog(
            `Thread created in dialog with ${PARTNER_NAME}. Waiting for reply`,
        );

        const testTimeout = setTimeout(async () => {
            consoleError('Timeout: no reply in thread, test not completed');
            await messageSubscription.unsubscribe();
            process.exit();
        }, TEST_TIMEOUT);
    } catch (error) {
        handleError(error);
        process.exit();
    }
})();
