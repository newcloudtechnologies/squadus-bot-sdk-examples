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

        let targetRoomId = '';
        let parentMessageId = '';

        const messageSubscription = await squadusClient.subscription.onMessage(
            async (message: LastMessage) => {
                const { msg, rid, tmid, u } = message;
                const authorName = u.username || u.name || u._id;

                if (
                    u._id === botUserId ||
                    rid !== targetRoomId ||
                    tmid !== parentMessageId
                ) {
                    return;
                }

                consoleLog(
                    `Received thread message from ${authorName} in auto-created thread`,
                );

                if (!/hi/i.test(msg)) {
                    consoleLog(
                        'Waiting for "hi" message in thread to finish the test',
                    );
                    return;
                }

                await squadusClient.message.sendMessageToThread({
                    rid,
                    msg: 'Test case is passed :white_check_mark:',
                    parentMessageId,
                });
                consoleLog(
                    `Auto-resubscribe works: bot received a message in a new thread with "${PARTNER_NAME}"`,
                );
                await messageSubscription.unsubscribe();
                clearTimeout(testTimeout);
                process.exit();
            },
            undefined,
            { includeThreadMessages: true },
        );

        consoleLog(
            'Subscribed to all messages before creating a new direct dialog and thread',
        );

        const responseData =
            await squadusClient.room.createDirectRoom(PARTNER_NAME);
        targetRoomId = responseData?.rid || '';

        if (!targetRoomId) {
            consoleError('Direct dialog was not created', responseData);
            await messageSubscription.unsubscribe();
            process.exit();
        }

        consoleLog(`Direct dialog with ${PARTNER_NAME} was created`);

        const parentMessage = await squadusClient.message.sendMessageByRid({
            rid: targetRoomId,
            msg: '[subscribeMessagesAutoResubscribeThread] Parent message for thread test',
        });
        parentMessageId = parentMessage._id;

        await squadusClient.message.sendMessageToThread({
            rid: targetRoomId,
            parentMessageId,
            msg: `[subscribeMessagesAutoResubscribeThread]
This thread was created after subscription.onMessage() had already started listening.
Reply with "hi" in this thread to verify auto-resubscribe.`,
        });

        consoleLog(
            `Thread was created in direct dialog with ${PARTNER_NAME}. Waiting for reply in thread`,
        );

        const testTimeout = setTimeout(async () => {
            consoleError(
                'Timeout: no reply was received in the thread. Test was not completed',
            );
            await messageSubscription.unsubscribe();
            process.exit();
        }, TEST_TIMEOUT);
    } catch (error) {
        handleError(error);
        process.exit();
    }
})();
