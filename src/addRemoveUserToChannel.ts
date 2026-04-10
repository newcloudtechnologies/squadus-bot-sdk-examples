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
    NEW_PRIVATE_CHANNEL_NAME,
    NEW_PUBLIC_CHANNEL_NAME,
} from './utils/constants';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER, PARTNER_NAME = '' } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});
const IS_PRIVATE_CHANNEL = true;

(async (): Promise<void> => {
    try {
        await squadusClient.connect(handleError);
        const responseData = await squadusClient.room.createChannel({
            encrypted: false,
            isPrivate: IS_PRIVATE_CHANNEL,
            members: [],
            name: IS_PRIVATE_CHANNEL
                ? NEW_PRIVATE_CHANNEL_NAME
                : NEW_PUBLIC_CHANNEL_NAME,
            readOnly: false,
        });
        const roomId =
            (responseData as CreatePrivateChannelResponseData)?.group?._id ??
            (responseData as CreatePublicChannelResponseData)?.channel?._id;
        if (!roomId) {
            consoleError('No room was created. Try again!');
            process.exit();
        }
        consoleLog(`Room with id ${roomId} was created successfully`);
        const addResult = await squadusClient.room.addUsersToRoom({
            rid: roomId,
            users: [PARTNER_NAME],
        });
        if (!addResult) {
            consoleError(
                `User ${PARTNER_NAME} was not added to room with id ${roomId}`,
            );
            process.exit();
        }
        consoleLog(
            `User ${PARTNER_NAME} was added to room successfully ${addResult}`,
        );

        // remove user from channel
        const deleteResponse = await squadusClient.room.removeUserFromChannel({
            rid: roomId,
            username: PARTNER_NAME,
        });

        consoleLog(
            `User ${PARTNER_NAME} was removed from room successfully`,
            deleteResponse?.data,
        );
        process.exit();
    } catch (error) {
        // look up the implementation of handleError()
        // to learn more about MySquadusClient error handling
        handleError(error);
        process.exit();
    }
})();
