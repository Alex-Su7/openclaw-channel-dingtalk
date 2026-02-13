export enum CapabilityKey {
    ROBOT_GROUP_MESSAGES_SEND = 'robot.groupMessages.send',
    ROBOT_OTO_MESSAGES_BATCH_SEND = 'robot.oToMessages.batchSend',
    ROBOT_MESSAGE_FILES_DOWNLOAD = 'robot.messageFiles.download',
    CARD_INSTANCES_CREATE_AND_DELIVER = 'card.instances.createAndDeliver',
    CARD_STREAMING = 'card.streaming',
}

export type CapabilityHttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface CapabilityDefinition {
    key: CapabilityKey;
    endpoint: string;
    method: CapabilityHttpMethod;
    humanReadableHint: string;
}

export const CAPABILITY_REGISTRY: Record<CapabilityKey, CapabilityDefinition> = {
    [CapabilityKey.ROBOT_GROUP_MESSAGES_SEND]: {
        key: CapabilityKey.ROBOT_GROUP_MESSAGES_SEND,
        endpoint: '/v1.0/robot/groupMessages/send',
        method: 'POST',
        humanReadableHint: 'Proactive group message sending capability.',
    },
    [CapabilityKey.ROBOT_OTO_MESSAGES_BATCH_SEND]: {
        key: CapabilityKey.ROBOT_OTO_MESSAGES_BATCH_SEND,
        endpoint: '/v1.0/robot/oToMessages/batchSend',
        method: 'POST',
        humanReadableHint: 'Proactive one-to-one message sending capability.',
    },
    [CapabilityKey.ROBOT_MESSAGE_FILES_DOWNLOAD]: {
        key: CapabilityKey.ROBOT_MESSAGE_FILES_DOWNLOAD,
        endpoint: '/v1.0/robot/messageFiles/download',
        method: 'POST',
        humanReadableHint: 'Inbound media download capability for robot message files.',
    },
    [CapabilityKey.CARD_INSTANCES_CREATE_AND_DELIVER]: {
        key: CapabilityKey.CARD_INSTANCES_CREATE_AND_DELIVER,
        endpoint: '/v1.0/card/instances/createAndDeliver',
        method: 'POST',
        humanReadableHint: 'AI Card create-and-deliver capability.',
    },
    [CapabilityKey.CARD_STREAMING]: {
        key: CapabilityKey.CARD_STREAMING,
        endpoint: '/v1.0/card/streaming',
        method: 'PUT',
        humanReadableHint: 'AI Card streaming update capability.',
    },
};
