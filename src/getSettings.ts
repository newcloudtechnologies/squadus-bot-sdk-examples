/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */
import { SettingsName, MySquadusClient } from '@squadus/botsdk';
import 'dotenv/config';

import { consoleLog } from './utils/colorConsole';
import { handleError } from './utils/handleError';

const { TOKEN, SERVER } = process.env;
const squadusClient = new MySquadusClient({
    token: TOKEN || '',
    server: SERVER || '',
});

(async (): Promise<void> => {
    const settings = [
        SettingsName.Accounts_AllowRealNameChange,
        SettingsName.Accounts_AddGuestsToChats,
    ];
    try {
        const response = await squadusClient.getSettings({
            server: SERVER,
            settings,
        });
        consoleLog(
            `Settings were successfully fetched: ${response?.data.settings
                .map((s) => s._id)
                .join(', ')}\n`,
            response?.data,
        );
        process.exit();
    } catch (error) {
        /**
         * Look up the implementation of handleError()
         * to learn more about MySquadusClient error handling
         */
        handleError(error);
        process.exit();
    }
})();
