/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */

import 'dotenv/config';
import {
    CreatePrivateChannelResponseData,
    CreatePublicChannelResponseData,
    LastMessage,
    MySquadusClient,
} from '@squadus/botsdk';

import { consoleError, consoleLog } from './utils/colorConsole';
import { NEW_PRIVATE_CHANNEL_NAME } from './utils/constants';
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
        let targetRoomName = '';

        const messageSubscription = await squadusClient.subscription.onMessage(
            async (message: LastMessage) => {
                const { msg, rid, u } = message;
                const authorName = u.username || u.name || u._id;

                if (u._id === botUserId || rid !== targetRoomId) {
                    return;
                }

                consoleLog(
                    `Received message from ${authorName} in auto-created room`,
                );

                if (!/hi/gi.test(msg)) {
                    consoleLog('Waiting for "hi" message to finish the test');
                    return;
                }

                await squadusClient.message.sendMessageByRid({
                    rid,
                    msg: 'Test case is passed :white_check_mark:',
                });
                consoleLog(
                    `Auto-resubscribe works: bot received a message from the new room "${targetRoomName}"`,
                );
                await messageSubscription.unsubscribe();
                clearTimeout(testTimeout);
                process.exit();
            },
        );

        consoleLog(
            'Subscribed to all messages before creating a new private room',
        );

        const responseData = await squadusClient.room.createChannel({
            encrypted: false,
            isPrivate: true,
            members: [],
            name: NEW_PRIVATE_CHANNEL_NAME,
            readOnly: false,
        });
        targetRoomId =
            (responseData as CreatePrivateChannelResponseData)?.group?._id ??
            (responseData as CreatePublicChannelResponseData)?.channel?._id ??
            '';
        targetRoomName = NEW_PRIVATE_CHANNEL_NAME;

        if (!targetRoomId) {
            consoleError('Room was not created', responseData);
            await messageSubscription.unsubscribe();
            process.exit();
        }

        await squadusClient.room.addUsersToRoom({
            rid: targetRoomId,
            users: [PARTNER_NAME],
        });

        consoleLog(
            `Private room "${targetRoomName}" was created and ${PARTNER_NAME} was added`,
        );

        await squadusClient.message.sendMessageByRid({
            rid: targetRoomId,
            msg: `[subscribeMessagesAutoResubscribe]
This room was created after subscription.onMessage() had already started listening.
Reply with "hi" in this new room to verify auto-resubscribe.`,
        });

        consoleLog(
            `Instruction message sent to "${targetRoomName}". Waiting for ${PARTNER_NAME} reply`,
        );

        const testTimeout = setTimeout(async () => {
            consoleError(
                'Timeout: no reply was received in the new room. Test was not completed',
            );
            await messageSubscription.unsubscribe();
            process.exit();
        }, TEST_TIMEOUT);
    } catch (error) {
        handleError(error);
        process.exit();
    }
})();
