import {NativeModules, Platform} from "react-native";

if(Platform.OS === 'android') {
	exports.imLogin = NativeModules.OpenNativeModule.imLogin;
    exports.imSendMessage = NativeModules.OpenNativeModule.sendMessage;
    exports.imSendImg = NativeModules.OpenNativeModule.sendImg;
    exports.imGetChatHistory = NativeModules.OpenNativeModule.getChatHistory;
    exports.imCreateConversation = NativeModules.OpenNativeModule.createConversation;
    exports.imDeleteConversation = NativeModules.OpenNativeModule.deleteConversation;
    exports.imMarkAllMessagesAsRead = NativeModules.OpenNativeModule.markAllMessagesAsRead;
    exports.imGetAllConversations = NativeModules.OpenNativeModule.getAllConversations;
    exports.recallRNMessageWithMessageId = NativeModules.OpenNativeModule.recallRNMessageWithMessageId;
    //exports.imDeleteTheSession = NativeModules.OpenNativeModule.deleteTheSession;
    exports.imLogOut = NativeModules.OpenNativeModule.logOut;
    exports.imBlockGroup = NativeModules.OpenNativeModule.blockGroup;
    exports.imGetGroupSpecification = NativeModules.OpenNativeModule.getGroupSpecification;
    exports.imApplyJoinToGroup = NativeModules.OpenNativeModule.applyJoinToGroup;
    exports.imAcceptJoinApplication = NativeModules.OpenNativeModule.acceptJoinApplication;
    exports.imJoinChatRoom = NativeModules.OpenNativeModule.joinChatRoom;
    exports.imLeaveChatRoom = NativeModules.OpenNativeModule.leaveChatRoom;
    exports.imLeaveGroup = NativeModules.OpenNativeModule.leaveGroup;
    exports.imIsConnected = NativeModules.OpenNativeModule.isConnected;
    exports.recallMessage = NativeModules.OpenNativeModule.recallMessage;
   // export default NativeModules.OpenNativeModule;

//this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);

}
