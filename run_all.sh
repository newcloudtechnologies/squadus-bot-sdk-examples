#!/bin/bash

yarn connect &&
yarn connect:proxy &&
yarn get-settings &&
yarn create-direct &&
yarn send-message &&
yarn send-message:thread &&
yarn send-attachment &&
yarn read-thread &&
yarn add-remove-channel-user &&
yarn create-channel:public &&
yarn create-channel:private &&
yarn change-role &&
yarn edit-channel &&
yarn get-user-info-by-email &&
yarn subscribe-messages &&
yarn subscribe-reaction &&
yarn subscribe-room
