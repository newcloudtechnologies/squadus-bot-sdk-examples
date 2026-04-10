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
    RoleName,
    MySquadusClient,
} from '@squadus/botsdk';
import 'dotenv/config';

import { consoleError, consoleLog } from './utils/colorConsole';
import { TARGET_CHANNEL_NAME } from './utils/constants';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER, PARTNER_NAME = '' } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});

(async (): Promise<void> => {
    try {
        await squadusClient.connect(handleError);
        const responseData = await squadusClient.room.createChannel({
            name: TARGET_CHANNEL_NAME,
            members: [PARTNER_NAME],
        });
        const roomId =
            (responseData as CreatePrivateChannelResponseData)?.group?._id ??
            (responseData as CreatePublicChannelResponseData)?.channel?._id;

        if (!roomId) {
            consoleError('Room was not created', responseData);
            process.exit();
        }
        consoleLog(`Room with id ${roomId} was created successfully`);
        const userInfoResponse =
            await squadusClient.getUserInfoByUsername(PARTNER_NAME);
        const userId = userInfoResponse?.data.user._id;
        if (!userId) {
            consoleError(`User with id ${userId} was not found`, responseData);
            process.exit();
        }
        consoleLog(`User with id ${userId} was found`);
        const roleName = RoleName.Moderator;
        const roleValue = true;
        await squadusClient.room.setUserRole({
            roomId,
            roleName,
            roleValue,
            userId,
        });
        const correctVerb = roleValue ? 'assigned' : 'unassigned';
        consoleLog(
            `Role ${roleName} was successfully ${correctVerb} to user ${PARTNER_NAME}`,
        );
        process.exit();
    } catch (error) {
        // look up the implementation of handleError()
        // to learn more about MySquadusClient error handling
        handleError(error);
        process.exit();
    }
})();
