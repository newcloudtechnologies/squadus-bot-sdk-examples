/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */
import {
    CreatePrivateChannelResponseData,
    CreatePublicChannelResponseData,
    MySquadusClient,
} from '@squadus/botsdk';
import 'dotenv/config';

import { consoleError, consoleLog } from './utils/colorConsole';
import {
    NEW_PUBLIC_CHANNEL_NAME,
    TARGET_CHANNEL_NAME,
} from './utils/constants';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});

(async (): Promise<void> => {
    try {
        await squadusClient.connect(handleError);
        const responseData = await squadusClient.room.createChannel({
            name: TARGET_CHANNEL_NAME,
        });
        const rid =
            (responseData as CreatePrivateChannelResponseData)?.group?._id ??
            (responseData as CreatePublicChannelResponseData)?.channel?._id;
        if (!rid) {
            consoleError('Room was not created', responseData);
            process.exit();
        }
        await squadusClient.room.saveRoomSettings({
            rid: rid,
            roomName: NEW_PUBLIC_CHANNEL_NAME,
        });
        consoleLog(
            `Name of the room with id ${rid} was successfully replaced with new name - ${NEW_PUBLIC_CHANNEL_NAME}`,
        );
        process.exit();
    } catch (error) {
        // look up the implementation of handleError()
        // to learn more about MySquadusClient error handling
        handleError(error);
        process.exit();
    }
})();
