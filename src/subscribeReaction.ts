/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */
import 'dotenv/config';
import { MySquadusClient, LastMessage, Message } from '@squadus/botsdk';

import { consoleLog } from './utils/colorConsole';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER, PARTNER_NAME } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});

const CLAP_MARK = ':clap:';
const GRIPPING_MARK = ':grinning:';

const activeSubscriptions = new Set<string>();

const msgHandler = async (message: LastMessage) => {
    consoleLog('New message received');
    const { msg, rid, u } = message;
    const { username = '' } = u;
    const regexp = new RegExp('start', 'ig');
    const botMessage = `React to the message via ${CLAP_MARK} to finish test. Ball will be sent if reaction is ${GRIPPING_MARK}.`;
    if (!regexp.test(msg)) {
        return;
    }
    try {
        const response = await squadusClient.message.sendMessageByRid({
            rid,
            msg: botMessage,
        });
        consoleLog(`Sent response on ${username} message`);
        const msgId = response._id;
        activeSubscriptions.add(msgId);

        const subscription = await squadusClient.subscription.onReaction(
            rid,
            msgId,
            async (message: Message) => {
                const { reactions } = message;
                if (!reactions) {
                    return;
                }
                consoleLog(`New reaction received`);
                consoleLog(`List of reactions: ${JSON.stringify(reactions)}`);
                let msg = '';
                if (reactions[CLAP_MARK]) {
                    msg = 'Test case is passed :white_check_mark:';
                } else if (reactions[GRIPPING_MARK]) {
                    msg = 'Catch a ball! \n:soccer:';
                }

                if (msg) {
                    await squadusClient.message.sendMessageByRid({ rid, msg });
                    consoleLog('Message on target reaction was sent');
                    await subscription.unsubscribe();
                    activeSubscriptions.delete(msgId);
                    consoleLog(
                        `Stopped listening to reactions for message ${msgId}`,
                    );

                    if (activeSubscriptions.size === 0) {
                        consoleLog('All reaction listeners completed');
                        process.exit();
                    }
                }
            },
        );
    } catch (error) {
        handleError(error);
    }
};

(async (): Promise<void> => {
    if (!PARTNER_NAME) {
        consoleLog(
            `Environment variable PARTNER_NAME is invalid: "${PARTNER_NAME}"`,
        );
    }
    try {
        await squadusClient.connect(handleError);
        const response = await squadusClient.room.createDirectRoom(
            PARTNER_NAME as string,
        );
        const rid = response?.rid as string;
        const msg =
            '[subscribeReaction]\nPlease, send message "start" to run test case';
        await squadusClient.message.sendMessageByRid({
            rid,
            msg,
        });
        await squadusClient.subscription.onMessage(msgHandler);
    } catch (error) {
        // look up the implementation of handleError()
        // to learn more about MySquadusClient error handling
        handleError(error);
        process.exit();
    }
})();
