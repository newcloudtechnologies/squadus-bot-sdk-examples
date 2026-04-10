/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */

import 'dotenv/config';
import {
    MySquadusClient,
    RoomEvent,
    RoomEventNames,
    RoomTypingEvent,
} from '@squadus/botsdk';

import { consoleError, consoleLog } from './utils/colorConsole';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER, PARTNER_NAME = '' } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});

(async (): Promise<void> => {
    try {
        const typingState = {} as { [name: string]: boolean };
        await squadusClient.connect(handleError);
        const response =
            await squadusClient.room.createDirectRoom(PARTNER_NAME);
        const roomId = response?.rid;

        if (!roomId) {
            consoleError(
                'Invalid argumet: roomId is undefined or empty. Room was not created. \n Response: ',
                response,
            );
            process.exit();
        }

        await squadusClient.message.sendMessageByRid({
            rid: roomId,
            msg: '[subscribeRoom]\n1. Start typing any message.\n2. Then move focus out from message box.',
        });

        await squadusClient.subscription.onRoomChange(
            roomId,
            async (data: RoomEvent) => {
                if (
                    data.fields.eventName ===
                    `${roomId}/${RoomEventNames.Typing}`
                ) {
                    const typingData = data as RoomTypingEvent;
                    const [user, isTyping] = typingData.fields.args;
                    if (typingState[user] !== isTyping) {
                        const message = isTyping
                            ? ' is typing'
                            : ' has stopped typing';
                        consoleLog(user + message);
                        if (typingState[user] && !isTyping) {
                            await squadusClient.message.sendMessageByRid({
                                rid: roomId,
                                msg: 'Test case is passed :white_check_mark:',
                            });
                            process.exit();
                        }
                        typingState[user] = isTyping;
                    }
                }
            },
        );
    } catch (error) {
        // look up the implementation of handleError()
        // to learn more about MySquadusClient error handling
        handleError(error);
        process.exit();
    }
})();
