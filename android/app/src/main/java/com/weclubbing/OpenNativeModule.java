package com.weclubbing;

import android.app.ActivityManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.support.annotation.Nullable;
import android.text.TextUtils;
import android.app.Activity;
import android.util.Log;
import android.util.Pair;
import android.widget.Toast;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.JSApplicationIllegalArgumentException;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeArray;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.huawei.android.hms.agent.HMSAgent;
import com.huawei.android.hms.agent.common.handler.ConnectHandler;
import com.huawei.android.hms.agent.push.handler.GetTokenHandler;
import com.hyphenate.EMCallBack;
import com.hyphenate.EMChatRoomChangeListener;
import com.hyphenate.EMConnectionListener;
import com.hyphenate.EMError;
import com.hyphenate.EMGroupChangeListener;
import com.hyphenate.EMMessageListener;
import com.hyphenate.EMValueCallBack;
import com.hyphenate.chat.EMChatRoom;
import com.hyphenate.chat.EMClient;
import com.hyphenate.chat.EMConversation;
import com.hyphenate.chat.EMGroup;
import com.hyphenate.chat.EMMessage;
import com.hyphenate.chat.EMMessageBody;
import com.hyphenate.chat.EMMucSharedFile;
import com.hyphenate.chat.EMTextMessageBody;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;

import static android.content.Context.NOTIFICATION_SERVICE;
import static com.alibaba.sdk.android.ams.common.global.AmsGlobalHolder.getPackageName;
import static com.facebook.react.bridge.UiThreadUtil.runOnUiThread;

public class OpenNativeModule extends ReactContextBaseJavaModule {
    private ReactContext mReactContext = null;
    private EMMessageListener mMsgListener = null;
    protected int mAllMsgCount = 0;
    private String startMsgId = null;
    private NotificationManager notificationManager;
    private Notification notification;
    Map<String,EMConversation> mConversationMap = new HashMap<String,EMConversation>();
    private EMConversation mCurrConversation = null;
    private EMChatRoom mEMChatRoom = null;
    private MyConnectionListener mMyConnectionListener = null;
    private ArrayList<MsgObj>  mRecMsgList= new ArrayList<MsgObj>();
    private ArrayList<MsgObj>  mRecMsgListcp= new ArrayList<MsgObj>();
    private ArrayList<EMMessage>  mEMMessagelist= new ArrayList<EMMessage>();
    private Thread mRecThread = null;
    private Thread mSendMsgThread = null;
    private int testindex = 0;
    public class MsgObj{
        String content;
        String toChatUsername;
        int chatType;
        Callback successBack;
        Callback errorBack;
        public MsgObj(){

        }
    }


    public OpenNativeModule(ReactApplicationContext context) {
        super(context);
        MainActivity.myContext = context;
        mReactContext = context;
        //notificationManager = (NotificationManager) context.getSystemService(NOTIFICATION_SERVICE);
        //Log.d("OpenNativeModule", "OpenNativeModule cs");
    }

    @Override
    public String getName() {
        //getName方法中的命名名称，JS中调用android需要
        return "OpenNativeModule";
    }

    @ReactMethod
    public void NativeMethod(String name, String params){
    }

    @ReactMethod
    public void dataToJS(Callback successBack, Callback errorBack){
        try{
            Activity currentActivity = getCurrentActivity();
            String result = currentActivity.getIntent().getStringExtra("data");
            //Toast toast=Toast.makeText(currentActivity,"要显示的内容",Toast.LENGTH_SHORT);
            if (TextUtils.isEmpty(result)){
                result = "没有数据";
            }
            successBack.invoke(result);
        }catch (Exception e){
            errorBack.invoke(e.getMessage());
        }
    }


    @ReactMethod
    public void isLoggedInBefore(Callback successBack, Callback errorBack){
        boolean b = EMClient.getInstance().isLoggedInBefore();
        if(b){
            successBack.invoke("1");
        }else{
            successBack.invoke("0");
        }
        Log.d("hyz", "isLoggedInBefore b="+b);
    }

    @ReactMethod
    public void isConnected(Callback successBack, Callback errorBack){
        boolean b = EMClient.getInstance().isLoggedInBefore();
        if(b){
            b = EMClient.getInstance().isConnected();
            if(b){
                successBack.invoke("1");
            }else{
                successBack.invoke("0");
            }
            Log.d("hyz", "isConnected b="+b);
        }else{
            successBack.invoke("0");
            Log.d("hyz", "isLoggedInBefore b="+b);
        }

    }

    @ReactMethod
    public void imLogin(String userName,String password, Callback successBack, Callback errorBack){
        //Log.d("hyz", "imLogin userName ="+userName);
        //Log.d("hyz", "imLogin password ="+password);
        //EMClient.getInstance().logout(true);

       // boolean b = EMClient.getInstance().isLoggedInBefore();
       // if(b){

       // }else{

        //}
       // Log.d("hyz", "imLogin b ="+b);
        //b = EMClient.getInstance().isConnected();
        //Log.d("hyz", "imLogin isConnected b ="+b);

        EMClient.getInstance().login(userName,password,new EMCallBack() {//回调
            @Override
            public void onSuccess() {
                EMClient.getInstance().groupManager().loadAllGroups();
                EMClient.getInstance().chatManager().loadAllConversations();

                if(mSendMsgThread == null){
                    SendMsgRun rn = new SendMsgRun();
                    mSendMsgThread = new Thread(rn);
                    mSendMsgThread.start();
                }

                //Log.d("onSuccess", "登录聊天服务器成功！");
                successBack.invoke("ok");
                if(mMyConnectionListener == null){
                    registerReceiveMsg();
                    mMyConnectionListener = new MyConnectionListener();
                    EMClient.getInstance().addConnectionListener(mMyConnectionListener);
                    myAddGroupChangeListener();
                    addChatRoomChangeListener();
                    getToken();

                }
                Log.d("hyz", "imLogin onSuccess");
            }

            @Override
            public void onProgress(int progress, String status) {

            }

            @Override
            public void onError(int code, String message) {
                //Log.d("hyz", "imLogin onError code="+code);
                if(code == 200){
                    successBack.invoke("ok");
                }else{
                    Log.d("onError", "登录聊天服务器失败！message="+message);
                    Log.d("onError", "登录聊天服务器失败code="+code);
                    errorBack.invoke(""+code);
                }

            }
        });

    }

    private void getToken() {
        Boolean isHuaWei =false;
        isHuaWei =Build.MANUFACTURER.toLowerCase().contains("HUAWEI") || Build.MANUFACTURER.toLowerCase().contains("huawei") || Build.BRAND.equals("Huawei") || Build.BRAND.equals("HONOR")|| Build.BRAND.equals("honor");
        if(isHuaWei){
            HMSAgent.connect(MainActivity.myActivity, new ConnectHandler() {
                @Override
                public void onConnect(int rst) {
                    Log.d("HWHMSPush","onConnect end");
                    HMSAgent.Push.getToken(new GetTokenHandler() {
                        @Override
                        public void onResult(int rst) {
                            Log.d("HWHMSPush","onResult rst="+rst);
                        }
                    });
                }
            });
        }else{
            Log.d("HWHMSPush","isHuaWei="+isHuaWei);
        }
    }
    private class SendMsgRun implements Runnable {
        private int msgType = 0;
        private String msgStr = null;
        public SendMsgRun(){

        }
        @Override
        public void run() {
            while(true){
                synchronized (mRecMsgList) {
                    try{
                        //Log.d("hyz","wait start");
                        mRecMsgList.wait();
                        //Log.d("hyz","wait end messageList.size="+messageList.size());
                    }catch (Exception e){
                        Log.e("hyz","mRecMsgList.wait() break");
                        break;
                    }

                    Iterator<MsgObj> list = mRecMsgList.iterator();
                    while(list.hasNext()){
                        MsgObj msg = list.next() ;
                        synchronized (mRecMsgListcp){
                            mRecMsgListcp.add(msg);
                        }
                        list.remove();
                    }
                }
                synchronized (mRecMsgListcp) {
                    Iterator<MsgObj> listcp = mRecMsgListcp.iterator();
                    while(listcp.hasNext()){
                        MsgObj msg = listcp.next() ;
                        DoSendMessage(msg.content,msg.toChatUsername,msg.chatType, msg.successBack, msg.errorBack);
                        listcp.remove();
                    }
                }
            }

        }
    }
    private void DoSendMessage(String content,String toChatUsername,int chatType, Callback successBack, Callback errorBack){
        //创建一条文本消息，content为消息文字内容，toChatUsername为对方用户或者群聊的id，后文皆是如此
        //Log.d("hyz","DoSendMessage content="+content);
        //Log.d("hyz","chatType = "+chatType);
        EMMessage message = EMMessage.createTxtSendMessage(content, toChatUsername);
        EMConversation conversation;
        if (chatType == 0){
            conversation = EMClient.getInstance().chatManager().getConversation(toChatUsername,
                    EMConversation.EMConversationType.Chat, true);
        }else if(chatType == 2){
            conversation = EMClient.getInstance().chatManager().getConversation(toChatUsername,
                    EMConversation.EMConversationType.ChatRoom, true);
        }else {
            conversation = EMClient.getInstance().chatManager().getConversation(toChatUsername,
                    EMConversation.EMConversationType.GroupChat, true);
        }

        message.setMessageStatusCallback(new EMCallBack() {//回调
            @Override
            public void onSuccess() {
                Log.d("hyz", "setMessageStatusCallback successful");
                //WritableArray list = new WritableNativeArray();
                WritableMap map = Arguments.createMap();
                //EMMessage ms = sortItem.second.getLastMessage();
                //EMMessage ms = sortItem.second.getLatestMessageFromOthers();
                EMTextMessageBody msbd = (EMTextMessageBody) message.getBody();
                String str = msbd.getMessage();
                //map.putInt("count", sortItem.second.getUnreadMsgCount());
                map.putString("text", str);
                map.putString("messageId", message.getMsgId());
                map.putString("messageStatus", "2");
                //list.pushMap(map);

                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        // 在这里更新UI
                        successBack.invoke(map);
                    }
                });
                //mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("messageItemListening", map);
            }

            @Override
            public void onProgress(int progress, String status) {

            }

            @Override
            public void onError(int code, String mess) {
                Log.e("sendMessage", "onError code="+code);
                //Log.e("sendMessage", "onError mess="+mess);
                //if(conversation != null && message != null ){
                //    conversation.removeMessage(message.getMsgId());
                //}

                //WritableArray list = new WritableNativeArray();
                EMTextMessageBody msbd = (EMTextMessageBody) message.getBody();
                String str = msbd.getMessage();
                WritableMap map = Arguments.createMap();
                map.putString("text", str);
                map.putString("messageStatus", "3");
                map.putString("messageId", message.getMsgId());
                //list.pushMap(map);
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        // 在这里更新UI
                        errorBack.invoke(""+code);
                    }
                });

               //mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("messageItemListening", map);
            }
        });

        JSONObject extObject = new JSONObject();
        try {
            String sContent = "";
            String mType = "";
            String groupName = "";
            String userName = "";
            if(content != null && content.length() > 0){
                try {
                    JSONObject textJson = new JSONObject(content);
                    if(textJson != null){
                        sContent = textJson.getString("text");
                        groupName = textJson.getString("groupName");
                        userName = textJson.getString("userName");
                        mType = textJson.getString("type");
                        if(mType != null && mType.length() >= 1){
                            if(mType.equals("image")){
                                sContent = "[图片]";
                            }else if(mType.equals("audio")){
                                sContent = "[语音]";
                            }else if(mType.equals("goods")){
                                 sContent = "[商品]";
                            }else if(mType.equals("Card")){
                                 sContent = "[名片]";
                            }else if(mType.equals("shareGoods")){
                                 sContent = "[商品消息]";
                            }else if(mType.equals("shareCard")){
                                 sContent = "[名片消息]";
                            }else if(mType.equals("shareMerchant")){
                                sContent = "[企业消息]";
                            }else if(mType.equals("shareLive")){
                                sContent = "[直播消息]";
                            }else if(mType.equals("shareDynamic")){
                                sContent = "[动态消息]";
                            }else if(mType.equals("dynamic")){
                                sContent = "[动态消息]";
                            }else if(mType.equals("shareLearn")){
                                sContent = "[学习园地消息]";
                            }
                        }
                    }
                }catch (Exception e){

                }

            }

            //把名字加上去
            if(groupName != null && groupName.length() >= 1){
                extObject.put("em_push_name", groupName);
                if(userName != null && userName.length() >= 1){
                    if(sContent != null && sContent.length() >= 1){
                        extObject.put("em_push_content", "["+userName+"]"+sContent);
                    }
                }
            }else if(userName != null && userName.length() >= 1){
                extObject.put("em_push_name", userName);
                if(sContent != null && sContent.length() >= 1){
                    extObject.put("em_push_content", sContent);
                }
            }else{
                 extObject.put("em_push_name", "您有一条聊天消息");
                 if(sContent != null && sContent.length() >= 1){
                     extObject.put("em_push_content", sContent);
                 }
            }

            //if(sContent != null && sContent.length() >= 1){
             //   extObject.put("em_push_content", sContent);
            //}
        } catch (Exception e) {
            e.printStackTrace();
        }
        // 将推送扩展设置到消息中
        message.setAttribute("em_apns_ext", extObject);

        //如果是群聊，设置chattype，默认是单聊
        //0是单聊，1是群聊
        if (chatType == 1)
            message.setChatType(EMMessage.ChatType.GroupChat);
        else if(chatType == 2){
            message.setChatType(EMMessage.ChatType.ChatRoom);
        }else{
            message.setChatType(EMMessage.ChatType.Chat);
        }
        //发送消息
        //Log.d("hyz","sendMessage="+content);

        message.setAttribute("em_force_notification", true);
        EMClient.getInstance().chatManager().sendMessage(message);
    }//end DoSendMessage


    @ReactMethod
    public void sendMessage(String content,String toChatUsername,int chatType, Callback successBack, Callback errorBack){

        synchronized (mRecMsgList) {
            MsgObj msg = new MsgObj();
            msg.content = content;
            msg.toChatUsername = toChatUsername;
            msg.chatType = chatType;
            msg.successBack = successBack;
            msg.errorBack = errorBack;
            mRecMsgList.add(msg);
            mRecMsgList.notify();
        }
    }
    @ReactMethod
    public void sendImg(String imagePath, boolean sendOriginalImage, String toChatUsername,int chatType, Callback successBack, Callback errorBack){
        //imagePath为图片本地路径，false为不发送原图（默认超过100k的图片会压缩后发给对方），需要发送原图传true
        //JSONObject jsonObject = new JSONObject(imagePath);
        //Log.d("sendImg",imagePath);
        //Log.d("sendImg","user="+toChatUsername);
        EMMessage message = EMMessage.createImageSendMessage(imagePath, sendOriginalImage, toChatUsername);
        //如果是群聊，设置chattype，默认是单聊
        //0是单聊，1是群聊
        if (chatType == 1)
            message.setChatType(EMMessage.ChatType.GroupChat);
        else if(chatType == 2){
            message.setChatType(EMMessage.ChatType.ChatRoom);
        }else{
            message.setChatType(EMMessage.ChatType.Chat);
        }
        message.setMessageStatusCallback(new EMCallBack() {//回调
            @Override
            public void onSuccess() {
                Log.d("sendImg","onSuccess");
                successBack.invoke("successful");
            }

            @Override
            public void onProgress(int progress, String status) {
                Log.d("sendImg","progress="+progress+" status="+status);
            }

            @Override
            public void onError(int code, String message) {
                Log.e("sendImg", "onError message="+message);
                errorBack.invoke("fail");
            }
        });


        EMClient.getInstance().chatManager().sendMessage(message);
    }
    //mReactContext,"receiveMessage",
    private void sendEvent(ReactContext reactContext, String eventName,  String msgString) {
        //WritableMap map = Arguments.createMap();
        //map.putString("text", "12346");
        reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit(eventName, msgString);
    }

    private void unRegisterReceiveMsg(){
        if(mMsgListener != null){
            EMClient.getInstance().chatManager().removeMessageListener(mMsgListener);
            mMsgListener = null;
        }

        if(mSendMsgThread != null){
            mSendMsgThread.interrupt();
            mSendMsgThread = null;
        }
        if(mRecThread != null){
            mRecThread.interrupt();
            mRecThread = null;
        }
    }

    private class RecMsgRunnable implements Runnable {
        private int msgType = 0;
        private String msgStr = null;
        public RecMsgRunnable(){

        }
        @Override
        public void run() {
            ArrayList<EMMessage>  cplist= new ArrayList<EMMessage>();
            while(true){
                synchronized (mEMMessagelist) {
                    try{
                        //Log.d("hyz","wait start");
                        mEMMessagelist.wait();
                        Iterator<EMMessage> list = mEMMessagelist.iterator();
                        while(list.hasNext()){
                            EMMessage msg = list.next() ;
                            cplist.add(msg);
                            list.remove();
                        }
                    }catch (Exception e){
                        break;
                    }
                }

                Iterator<EMMessage> list2 = cplist.iterator();
                while(list2.hasNext()){
                    EMMessage msg = list2.next() ;
                    callbackMsg(msg);
                    try {
                        Thread.sleep(400);
                    } catch (InterruptedException e) {
                        e.printStackTrace();
                    }
                }
                cplist.clear();
            }//end synchronized

        }
    }

    private void callbackMsg(EMMessage ms){
                    String msgString;
                    EMTextMessageBody msbd = (EMTextMessageBody)ms.getBody();
                    //Map ext_map = ms.ext();
                    WritableMap map = Arguments.createMap();
                    //if(ext_map != null){

                    //}else{
                        //writableArray.pushString(""+msbd.getMessage());
                        msgString = msbd.getMessage();
                        try{
                            JSONObject textJson = new JSONObject(msgString);
                            Iterator<String> keyIter= textJson.keys();
                            while (keyIter.hasNext()) {
                                String key = keyIter.next();
                                Object obj = textJson.get(key);

                                if(obj instanceof Integer){
                                    map.putInt(key, textJson.getInt(key));
                                }else if(obj instanceof String){
                                    map.putString(key, textJson.getString(key));
                                }else if(obj instanceof Boolean){
                                    map.putBoolean(key, textJson.getBoolean(key));
                                }else if(obj instanceof Double) {
                                    map.putDouble(key, textJson.getDouble(key));
                                }else if(obj instanceof Number){
                                    map.putDouble(key, textJson.getDouble(key));
                                    //Log.d("hyz","Number");
                                }else{
                                    //强制转为字符串
                                    map.putString(key,  String.valueOf(obj));

                                    Log.e("hyz","出错拉，快来看obj="+obj);
                                    //String sssss = typeof obj;
                                    //Log.e("hyz","出错拉，key="+key);
                                   // Log.e("hyz","出错拉，sssss="+sssss);
                                }
                            }
                        }catch(JSONException e){
                            Log.e("hyz","callbackMsg ");
                            return;
                        }
                    //}
                    map.putString("messageId", ms.getMsgId());
                    //sendEvent(mReactContext,"receiveMessage",msgString);
                    Log.e("hyz","msgString="+msgString);
                    mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("receiveMessage", map);
                    sendEvent(mReactContext,"backgroundReceiveMessage",null);
                    //if(testindex >= 100){
                    //    testindex = 0;
                    //    Log.d("hyz","msg="+msgString);
                    //}
                    //testindex++;

    }
    private void registerReceiveMsg(){
        if(mMsgListener != null){
            return;
        }

        if(mRecThread == null){
            RecMsgRunnable rn = new RecMsgRunnable();
            mRecThread = new Thread(rn);
            mRecThread.start();
        }
        mMsgListener = new EMMessageListener() {
            @Override
            public void onMessageReceived(List<EMMessage> messages) {
                //收到消息
                Log.d("hyz","onMessageReceived="+messages.toString());
                //WritableArray writableArray = new WritableNativeArray();
                synchronized (mEMMessagelist){
                    for (int i = 0; i < messages.size(); i++) {
                        mEMMessagelist.add(messages.get(i));
                        int buffsize = 0;
                        buffsize = mEMMessagelist.size();
                        if(buffsize > 350){
                            for (int j = 0; j < 50; i++){
                                mEMMessagelist.remove(j);
                            }
                        }
                        mEMMessagelist.notify();
                    }
                }
            }

            @Override
            public void onCmdMessageReceived(List<EMMessage> messages) {
                //收到透传消息
                Log.w("onCmdMessageReceived",messages.toString());
            }

            @Override
            public void onMessageRead(List<EMMessage> messages) {
                //收到已读回执
                Log.w("onMessageRead",messages.toString());
            }

            @Override
            public void onMessageDelivered(List<EMMessage> message) {
                //收到已送达回执
                Log.d("onMessageDelivered",message.toString());
            }

            @Override
            public void onMessageRecalled(List<EMMessage> messages) {
                //消息被撤回
                Log.d("onMessageRecalled",messages.toString());
                if(messages != null){
                    for(int i = 0 ;i<messages.size();i++){
                        EMMessage ms = messages.get(i);
                        recallbackMsg(ms);
                    }
                }

            }

            @Override
            public void onMessageChanged(EMMessage message, Object change) {
                //消息状态变动
                Log.w("onMessageChanged",change.toString());
            }
        };
        EMClient.getInstance().chatManager().addMessageListener(mMsgListener);
    }


    private void recallbackMsg(EMMessage ms){
        //EMTextMessageBody msbd = (EMTextMessageBody)ms.getBody();
        Log.d("getMsgId",ms.getMsgId());
        WritableMap map = Arguments.createMap();
        map.putString("messageId", ms.getMsgId());
        mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("recallNoticeListening", map);
        sendEvent(mReactContext,"backgroundReceiveMessage",null);
    }

    @ReactMethod
    public void recallMessage(String username,String messageId,Callback successBack, Callback errorBack){
        EMConversation conversation = EMClient.getInstance().chatManager().getConversation(username);
        if(conversation != null){
            EMMessage  contextMenuMessage = conversation.getMessage (messageId, false);
            if(contextMenuMessage != null){
                try {
                    EMMessage msgNotification = EMMessage.createTxtSendMessage(" ",contextMenuMessage.getTo());
                    EMTextMessageBody txtBody = new EMTextMessageBody("您撤回了一条消息");
                    msgNotification.addBody(txtBody);
                    msgNotification.setMsgTime(contextMenuMessage.getMsgTime());
                    msgNotification.setLocalTime(contextMenuMessage.getMsgTime());
                    msgNotification.setAttribute("message_recall", true);
                    msgNotification.setStatus(EMMessage.Status.SUCCESS);
                    EMClient.getInstance().chatManager().recallMessage(contextMenuMessage);
                    EMClient.getInstance().chatManager().saveMessage(msgNotification);
                    successBack.invoke("successful");
                } catch (Exception e) {
                    Log.e("recallMessage",e.toString());
                    errorBack.invoke("504");
                    e.printStackTrace();
                }
            }else{
                Log.e("getChatHistory","recallMessage erro,contextMenuMessage == null");
                errorBack.invoke("error");
            }

        }else{
            Log.e("getChatHistory","recallMessage erro,conversation == null");
            errorBack.invoke("error");
        }
    }


    @ReactMethod
    public void getChatHistory(String username,String messageId, int pageIndex,Callback successBack, Callback errorBack){
        Log.d("hyz","msg_id="+messageId+" username="+username);
        EMConversation conversation = EMClient.getInstance().chatManager().getConversation(username);
        int pagesize = 10;
        if(pageIndex != 0){
            pagesize = pageIndex;
        }
        if(conversation != null){
            mAllMsgCount = conversation.getAllMsgCount();
            String str = "";
            if(messageId != null && messageId != ""){
                str = messageId;
            }else{
                str = conversation.getAllMessages().size() == 0 ? "" : conversation.getAllMessages().get(0).getMsgId();
            }

            Log.d("hyz",str);
            List<EMMessage> messages = conversation.loadMoreMsgFromDB(str, pagesize);
            Collections.reverse(messages);
            WritableArray list = new WritableNativeArray();
            for (int i = 0; i < messages.size(); i++) {
                EMMessage ms = messages.get(i);

                EMTextMessageBody msbd = (EMTextMessageBody)ms.getBody();
                //writableArray.pushString(""+msbd.getMessage());
                //Log.d("hyz",msbd.getMessage());
                String msgId = ms.getMsgId();
                //if(conversation != null){
                //     conversation.markMessageAsRead(msgId);
                //}

                WritableMap map = Arguments.createMap();
                //EMMessage ms = sortItem.second.getLastMessage();
                //EMMessage ms = sortItem.second.getLatestMessageFromOthers();
                //EMTextMessageBody msbd = (EMTextMessageBody) ms.getBody();
                String strmsg = msbd.getMessage();
                //map.putInt("count", sortItem.second.getUnreadMsgCount());
                map.putString("text", strmsg);
               // Log.d("hyz","isUnread = "+ms.isUnread());
                //map.putString("userId", sortItem.second.conversationId());
                //map.putDouble("status", ms.getMsgTime());
                map.putString("messageId", ms.getMsgId());
                int status = 0;
                //消息的发送/接收状态：成功，失败，发送/接收过程中，创建成功待发送
                if(ms.status() == EMMessage.Status.SUCCESS){
                    status = 2;
                }else if(ms.status() == EMMessage.Status.FAIL){
                    status = 3;
                }else if(ms.status() == EMMessage.Status.INPROGRESS){
                    status = 1;
                }else if(ms.status() == EMMessage.Status.CREATE){
                    status = 0;
                }
                map.putString("status", ""+status);
                list.pushMap(map);
                //System.out.println(s.getId()+"  "+s.getTitle()+"  "+s.getAuthor());getMsgId
            }
            if(conversation != null){
                //conversation.markAllMessagesAsRead();
            }
            successBack.invoke(list);
        }else {//end if(mConversation != null)
            Log.e("getChatHistory","Had no create Conversatiion,mCurrConversation == null");
            errorBack.invoke("error");
        }
    }

    @ReactMethod
    public void createConversation(String username,int chatType,Callback successBack, Callback errorBack){
        Log.d("hyz","username="+username+" chatType="+chatType);
        EMConversation.EMConversationType type;
        EMConversation conversation = null;
        //conversation = mConversationMap.get(username);
        if(chatType == 0){
            type = EMConversation.EMConversationType.Chat;
        }else if(chatType == 2){
            type = EMConversation.EMConversationType.ChatRoom;
        }else{
            type = EMConversation.EMConversationType.GroupChat;
        }

        if(conversation != null){
            Log.e("createConversation","createConversation erro conversation="+conversation.toString());
        }else{
            conversation = EMClient.getInstance().chatManager().getConversation(username,type,true);
            mConversationMap.put(username,conversation);
        }
        if(conversation == null){
            Log.e("createConversation","conversation is null");
            return;
        }
        mCurrConversation = conversation;
        WritableArray writableArray = new WritableNativeArray();
        /*List<EMMessage> messages = mCurrConversation.getAllMessages();
        Collections.reverse(messages);
        //Log.e("createConversation","messages="+messages.toString());

        int getSize = messages.size();
        for (int i = 0; i < getSize; i++) {
            EMMessage ms = messages.get(i);
            EMTextMessageBody msbd = (EMTextMessageBody) ms.getBody();
            //writableArray.pushString(""+msbd.getMessage());
            WritableMap map = Arguments.createMap();
            map.putString("text", msbd.getMessage());
            map.putString("messageId", ms.getMsgId());
            int status = 0;
            //消息的发送/接收状态：成功，失败，发送/接收过程中，创建成功待发送
            if(ms.status() == EMMessage.Status.SUCCESS){
                status = 2;
            }else if(ms.status() == EMMessage.Status.FAIL){
                status = 3;
            }else if(ms.status() == EMMessage.Status.INPROGRESS){
                status = 1;
            }else if(ms.status() == EMMessage.Status.CREATE){
                status = 0;
            }
            map.putString("status", ""+status);
            writableArray.pushMap(map);
            String msgId = ms.getMsgId();
            if(mCurrConversation != null)
                mCurrConversation.markMessageAsRead(msgId);
        }

        if(getSize < 50){
            String str = mCurrConversation.getAllMessages().size() == 0 ? "" : mCurrConversation.getAllMessages().get(0).getMsgId();
            //Log.d("getMsgRecord",str);
            if(str != null && str.length() > 0){
                List<EMMessage> messages2 = mCurrConversation.loadMoreMsgFromDB(str, 50 - getSize);
                Collections.reverse(messages2);
                for (int i = 0; i < messages2.size(); i++) {
                    EMMessage ms = messages2.get(i);
                    EMTextMessageBody msbd = (EMTextMessageBody) ms.getBody();
                    //writableArray.pushString(""+msbd.getMessage());

                    WritableMap map = Arguments.createMap();
                    map.putString("text", msbd.getMessage());
                    map.putString("messageId", ms.getMsgId());
                    int status = 0;
                    //消息的发送/接收状态：成功，失败，发送/接收过程中，创建成功待发送
                    if(ms.status() == EMMessage.Status.SUCCESS){
                        status = 2;
                    }else if(ms.status() == EMMessage.Status.FAIL){
                        status = 3;
                    }else if(ms.status() == EMMessage.Status.INPROGRESS){
                        status = 1;
                    }else if(ms.status() == EMMessage.Status.CREATE){
                        status = 0;
                    }
                    map.putString("status", ""+status);
                    writableArray.pushMap(map);
                    String msgId = ms.getMsgId();
                    if(mCurrConversation != null)
                        mCurrConversation.markMessageAsRead(msgId);
                }
            }
        }*/

        successBack.invoke(writableArray);
        //markAllMessagesAsRead(username,0,null,null);
    }

    @ReactMethod
    public void deleteConversation(String username,Callback successBack, Callback errorBack){
        Log.d("deleteConversation","deleteConversation11");
        EMClient.getInstance().chatManager().deleteConversation(username, true);
        //Log.d("deleteConversation","deleteConversation22");
        mConversationMap.remove(username);
        Log.d("deleteConversation","deleteConversation33");
        successBack.invoke("successful");
       // EMClient.getInstance().chatManager().deleteConversation(username, true);
        //unRegisterReceiveMsg();
    }

    @ReactMethod
    public void markAllMessagesAsRead(String username,int type,Callback successBack, Callback errorBack){
        Log.d("hyz","markAllMessagesAsRead username="+username);
        EMConversation conversation = EMClient.getInstance().chatManager().getConversation(username);
        if(conversation != null){
            conversation.markAllMessagesAsRead();
        }

        if(successBack != null){
            successBack.invoke("success");
        }

    }

    private void sortConversationByLastChatTime(List<Pair<Long, EMConversation>> conversationList) {
        Collections.sort(conversationList, new Comparator<Pair<Long, EMConversation>>() {
            @Override
            public int compare(final Pair<Long, EMConversation> con1, final Pair<Long, EMConversation> con2) {

                if (con1.first.equals(con2.first)) {
                    return 0;
                } else if (con2.first.longValue() > con1.first.longValue()) {
                    return 1;
                } else {
                    return -1;
                }
            }

        });
    }//end sortConversationByLastChatTime

    @ReactMethod
    public void getAllConversations(Callback successBack, Callback errorBack){
        //Log.d("loadConversationList","loadConversationList");
        Map<String, EMConversation> conversations = EMClient.getInstance().chatManager().getAllConversations();
        List<Pair<Long, EMConversation>> sortList = new ArrayList<Pair<Long, EMConversation>>();
        synchronized (conversations) {
            for (EMConversation conversation : conversations.values()) {
                if (conversation.getAllMessages().size() != 0) {
                    sortList.add(new Pair<Long, EMConversation>(conversation.getLastMessage().getMsgTime(), conversation));
                }
            }
        }
        try {
            sortConversationByLastChatTime(sortList);
        } catch (Exception e) {
            errorBack.invoke("fail");
            e.printStackTrace();
        }
        //List<WritableMap> list = new ArrayList<WritableMap>();
        WritableArray list = new WritableNativeArray();
        for (Pair<Long, EMConversation> sortItem : sortList) {
            WritableMap map = Arguments.createMap();
            EMMessage ms = sortItem.second.getLastMessage();
            //EMMessage ms = sortItem.second.getLatestMessageFromOthers();
            EMTextMessageBody msbd = (EMTextMessageBody) ms.getBody();
            String str = msbd.getMessage();
            map.putInt("count", sortItem.second.getUnreadMsgCount());
            map.putString("text", str);
            map.putString("userId", sortItem.second.conversationId());
            map.putDouble("timestamp", ms.getMsgTime());
            map.putString("messageId", ms.getMsgId());
            int status = 0;
            //消息的发送/接收状态：成功，失败，发送/接收过程中，创建成功待发送
            if(ms.status() == EMMessage.Status.SUCCESS){
                status = 2;
            }else if(ms.status() == EMMessage.Status.FAIL){
                status = 3;
            }else if(ms.status() == EMMessage.Status.INPROGRESS){
                status = 1;
            }else if(ms.status() == EMMessage.Status.CREATE){
                status = 0;
            }
            map.putInt("status", status);

            EMMessage.ChatType ct = ms.getChatType();
            int type = 0;
            if(ct == EMMessage.ChatType.GroupChat){
                type = 1;
            }else if(ct == EMMessage.ChatType.ChatRoom){
                type = 2;
            }
            //map.putInt("type", type);

            EMConversation.EMConversationType ct1 = sortItem.second.getType();
            int converType = -1;
            if(ct1 == EMConversation.EMConversationType.Chat){
                converType = 0;
            }else if(ct1 == EMConversation.EMConversationType.GroupChat){
                converType = 1;
            }else if(ct1 == EMConversation.EMConversationType.ChatRoom){
                converType = 2;
            }

            map.putInt("type", converType);
            list.pushMap(map);
            //String msgId = ms.getMsgId();
            //conversations.markMessageAsRead(msgId);
          // Log.d("loadConversationList","str="+str);
        }
        successBack.invoke(list);
    }

    // @ReactMethod
    // public void deleteTheSession(String username,Callback successBack, Callback errorBack){
    //     EMClient.getInstance().chatManager().deleteConversation(username, true);
    //     successBack.invoke("successful");
    // }

    @ReactMethod
    public void logOut(){
        Log.d("logOut","logOut");
        EMClient.getInstance().logout(true, new EMCallBack() {
            @Override
            public void onSuccess() {
                // TODO Auto-generated method stub
                Log.d("logOut","logOut onSuccess");
            }

            @Override
            public void onProgress(int progress, String status) {
                // TODO Auto-generated method stub

            }

            @Override
            public void onError(int code, String message) {
                // TODO Auto-generated method stub
                Log.d("logOut","logOut onError");
            }
        });
        if(mMyConnectionListener != null){
            EMClient.getInstance().removeConnectionListener(mMyConnectionListener);
        }

        mMyConnectionListener = null;
        unRegisterReceiveMsg();

    }//end logOut

    @ReactMethod
    public void getGroupSpecification(String groupId, Callback successBack, Callback errorBack){
        Log.d("logOut","logOut");
        try{
            EMGroup group = EMClient.getInstance().groupManager().getGroupFromServer(groupId);
            boolean isBlocked = group.isMsgBlocked();
            if(isBlocked){
                successBack.invoke("1");
            }else {
                successBack.invoke("0");
            }
        }catch (Exception e){
            Log.e("getGroupSpecification","e="+e.toString());
            errorBack.invoke("erro");
        };
    }//end getGroupSpecification

    @ReactMethod
    public void blockGroup(String groupId,String type, Callback successBack, Callback errorBack){
        Log.d("logOut","logOut");
        try{

            if(type != null && type.equals("open")){
                EMClient.getInstance().groupManager().blockGroupMessage(groupId);
            }else{
                EMClient.getInstance().groupManager().unblockGroupMessage(groupId);
            }
            successBack.invoke("successful");
        }catch (Exception e){
            Log.e("blockGroup","e="+e.toString());
            errorBack.invoke("erro");
        };
    }//end blockGroup
//注册一个监听连接状态的listener

    @ReactMethod
    public void applyJoinToGroup(String groupId,String content, Callback successBack, Callback errorBack){
        Log.d("hyz","applyJoinToGroup groupId="+groupId);
        try{
            if(content == null){
                content = "申请加入群";
            }
            EMClient.getInstance().groupManager().applyJoinToGroup(groupId,content);
            successBack.invoke("successful");
        }catch (Exception e){
            Log.e("hyz","applyJoinToGroup e="+e.toString());
            errorBack.invoke("erro");
        };
    }//end applyJoinToGroup


    @ReactMethod
    public void acceptJoinApplication(String groupId,String username, String type,Callback successBack, Callback errorBack){
        Log.d("acceptJoinApplication","acceptJoinApplication");
        if(type == null){
            return;
        }

        try{
            if(type.equals("0")){//拒绝加入
                EMClient.getInstance().groupManager().asyncDeclineApplication(username,groupId,"",new EMCallBack(){
                    @Override
                    public void onSuccess() {
                        // TODO Auto-generated method stub
                        Log.d("acceptJoinApplication","asyncDeclineApplication onSuccess");
                        successBack.invoke("successful");
                    }

                    @Override
                    public void onProgress(int progress, String status) {
                        // TODO Auto-generated method stub
                    }

                    @Override
                    public void onError(int code, String message) {
                        // TODO Auto-generated method stub
                        Log.d("acceptJoinApplication","asyncDeclineApplication onError");
                        errorBack.invoke("fail");
                    }
                });
            }else{
                EMClient.getInstance().groupManager().asyncAcceptApplication(username,groupId,new EMCallBack(){
                    @Override
                    public void onSuccess() {
                        // TODO Auto-generated method stub
                        Log.d("acceptJoinApplication","logOut onSuccess");
                        successBack.invoke("successful");
                    }

                    @Override
                    public void onProgress(int progress, String status) {
                        // TODO Auto-generated method stub
                    }

                    @Override
                    public void onError(int code, String message) {
                        // TODO Auto-generated method stub
                        errorBack.invoke("fail");
                    }
                });
            }//end if(type.equals
        }catch (Exception e){
            Log.e("blockGroup","e="+e.toString());
            errorBack.invoke("fail");
        };

    }//end acceptJoinApplication


    @ReactMethod
    public void createChatRoom(String roomName, String description, String welcomeMessage, Callback successBack, Callback errorBack){
        //Log.d("applyJoinToGroup","groupId="+groupId);
        List list = new ArrayList<String>();
        try{
            mEMChatRoom = EMClient.getInstance().chatroomManager().createChatRoom(roomName, description, welcomeMessage, 10000, list);
        }
        catch (Exception e){

        }

    }//end createChatRoom

    @ReactMethod
    public void destroyChatRoom(String roomName, Callback successBack, Callback errorBack){
        //Log.d("applyJoinToGroup","groupId="+groupId);
        List list = new ArrayList<String>();
        try{
            EMClient.getInstance().chatroomManager().destroyChatRoom(roomName);
        }
        catch (Exception e){

        }

    }//end createChatRoom

    @ReactMethod
    public void joinChatRoom(String roomId, Callback successBack, Callback errorBack){
        Log.d("hyz","joinChatRoom roomId="+roomId);
        EMClient.getInstance().chatroomManager().joinChatRoom(roomId, new EMValueCallBack<EMChatRoom>() {

            @Override
            public void onSuccess(EMChatRoom value) {
                //加入聊天室成功
                if(successBack != null){
                    successBack.invoke("successful");
                }
                Log.d("hyz","joinChatRoom successful");
            }

            @Override
            public void onError(final int error, String errorMsg) {
                //加入聊天室失败
                if(errorBack != null){
                    errorBack.invoke(""+error);
                }
                Log.e("hyz","joinChatRoom error="+error);
                Log.e("hyz","joinChatRoom errorMsg="+errorMsg);
            }
        });

    }//end createChatRoom

    @ReactMethod
    public void leaveGroup(final String groupId, Callback successBack, Callback errorBack){
        Log.d("hyz","leaveGroup groupId="+groupId);
        try{
            EMClient.getInstance().groupManager().leaveGroup(groupId);
            successBack.invoke("successful");
        }
        catch (Exception e){
            errorBack.invoke("erro");
        }

    }//end createChatRoom



    @ReactMethod
    public void leaveChatRoom(String roomId, Callback successBack, Callback errorBack){
        Log.d("hyz","leaveChatRoom roomId="+roomId);
        EMClient.getInstance().chatroomManager().leaveChatRoom(roomId);

    }//end createChatRoom

    //禁止成员发言
    //禁言的时间，单位是秒
    @ReactMethod
    public void muteChatRoomMembers(String roomId, ReadableArray mapParm, int duration, Callback successBack, Callback errorBack){
        //Log.d("applyJoinToGroup","groupId="+groupId);
        if(mapParm != null && mapParm.size() > 0){
            List<String> muteMembers = new ArrayList<String>();
            for(int i = 0; i < mapParm.size(); i++){
                String str = mapParm.getString(i);
                muteMembers.add(str);
            }
            try{
                long time = (long)duration*1000;
                EMClient.getInstance().chatroomManager().muteChatRoomMembers(roomId,muteMembers, time);
            }catch (Exception e){

            }

        }

    }//end muteChatRoomMembers


    //取消聊天室成员禁言
    @ReactMethod
    public void unMuteChatRoomMembers(String roomId, ReadableArray mapParm, Callback successBack, Callback errorBack){
        //Log.d("applyJoinToGroup","groupId="+groupId);
        if(mapParm != null && mapParm.size() > 0){
            List<String> muteMembers = new ArrayList<String>();
            for(int i = 0; i < mapParm.size(); i++){
                String str = mapParm.getString(i);
                muteMembers.add(str);
            }
            try{
                EMClient.getInstance().chatroomManager().unMuteChatRoomMembers(roomId,muteMembers);
            }catch (Exception e){

            }
        }

    }//end unMuteChatRoomMembers


    //添加成员到黑名单，禁止成员继续加入聊天室
    @ReactMethod
    public void blockChatroomMembers(String roomId, ReadableArray mapParm, Callback successBack, Callback errorBack){
        //Log.d("applyJoinToGroup","groupId="+groupId);
        if(mapParm != null && mapParm.size() > 0){
            List<String> muteMembers = new ArrayList<String>();
            for(int i = 0; i < mapParm.size(); i++){
                String str = mapParm.getString(i);
                muteMembers.add(str);
            }
            try{
                EMClient.getInstance().chatroomManager().unMuteChatRoomMembers(roomId,muteMembers);
            }catch (Exception e){

            }
        }

    }//end unMuteChatRoomMembers

    //将成员从黑名单种移除，需要拥有者或者管理员权限
    @ReactMethod
    public void unblockChatRoomMembers(String roomId, ReadableArray mapParm, Callback successBack, Callback errorBack){
        //Log.d("applyJoinToGroup","groupId="+groupId);
        if(mapParm != null && mapParm.size() > 0){
            List<String> muteMembers = new ArrayList<String>();
            for(int i = 0; i < mapParm.size(); i++){
                String str = mapParm.getString(i);
                muteMembers.add(str);
            }
            try{
                EMClient.getInstance().chatroomManager().unblockChatRoomMembers(roomId,muteMembers);
            }catch (Exception e){

            }
        }

    }//end unMuteChatRoomMembers

    //分页获取聊天室黑名单
    @ReactMethod
    public void fetchChatRoomBlackList(String roomId, int pageNum,int pageSize, Callback successBack, Callback errorBack){
        //Log.d("applyJoinToGroup","groupId="+groupId);
        try{
            List<String> blackList = EMClient.getInstance().chatroomManager().fetchChatRoomBlackList(roomId, pageNum,  pageSize);
            WritableArray list = new WritableNativeArray();
            for(int i = 0; i < blackList.size();i++){
                WritableMap map = Arguments.createMap();
                map.putString("id", blackList.get(i));
                list.pushMap(map);
            }
            successBack.invoke(list);
        }catch (Exception e){

        }

    }//end unMuteChatRoomMembers


    private void addChatRoomChangeListener(){
        Log.d("hyz", "addChatRoomChangeListener ");

        EMClient.getInstance().chatroomManager().removeChatRoomListener(new EMChatRoomChangeListener(){

            @Override
            public void onChatRoomDestroyed(String roomId, String roomName) {
                Log.d("hyz", "1onChatRoomDestroyed roomId="+roomId);
                Log.d("hyz", "1onChatRoomDestroyed roomName="+roomName);
                //WritableMap map = Arguments.createMap();
                //map.putString("chatroomId", roomId);
                //map.putString("aReason", roomName);
                //mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("beKickedReason", map);
            }

            @Override
            public void onMemberJoined(String roomId, String participant) {
                //Log.d("hyz", "1onMemberJoined roomId="+roomId);
            }

            @Override
            public void onMemberExited(String roomId, String roomName, String participant) {
                Log.d("hyz", "1onMemberExited participant="+participant);
            }

            @Override
            public void onRemovedFromChatRoom(final int reason, final String roomId, final String roomName, final String participant){
                Log.d("hyz", "1onRemovedFromChatRoom roomId="+roomId);
                Log.d("hyz", "1onRemovedFromChatRoom reason="+reason);
                WritableMap map = Arguments.createMap();
                map.putString("chatroomId", roomId);
                map.putString("aReason", ""+reason);
                mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("beKickedReason", map);
            }

            @Override
            public void onMuteListAdded(final String chatRoomId, final List<String> mutes, final long expireTime) {

            }

            @Override
            public void onMuteListRemoved(final String chatRoomId, final List<String> mutes) {

            }

            @Override
            public void onAdminAdded(final String chatRoomId, final String admin) {
                Log.d("hyz", "1onAdminAdded roomId="+chatRoomId);
            }

            @Override
            public void onAdminRemoved(final String chatRoomId, final String admin) {
                Log.d("hyz", "1onAdminRemoved roomId="+chatRoomId);
            }

            @Override
            public void onOwnerChanged(final String chatRoomId, final String newOwner, final String oldOwner) {

            }

            @Override
            public void onAnnouncementChanged(String chatRoomId, final String announcement) {
                Log.d("hyz", "1onAnnouncementChanged roomId="+chatRoomId);
            }
        });

        EMClient.getInstance().chatroomManager().addChatRoomChangeListener(new EMChatRoomChangeListener(){

            @Override
            public void onChatRoomDestroyed(String roomId, String roomName) {
                Log.d("hyz", "onChatRoomDestroyed roomId="+roomId);
                Log.d("hyz", "onChatRoomDestroyed roomName="+roomName);
                WritableMap map = Arguments.createMap();
                map.putString("chatroomId", roomId);
                map.putString("aReason", ""+1);
                mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("beKickedReason", map);
            }

            @Override
            public void onMemberJoined(String roomId, String participant) {
                //Log.d("hyz", "onMemberJoined roomId="+roomId);
                //Log.d("hyz", "onMemberJoined participant="+participant);
                WritableMap map = Arguments.createMap();
                map.putString("chatroomId", roomId);
                map.putString("userName", ""+participant);
                mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("userJoinChatroom", map);
            }

            @Override
            public void onMemberExited(String roomId, String roomName, String participant) {
                Log.d("hyz", "onMemberExited roomId="+roomId);
                Log.d("hyz", "onMemberExited participant="+participant);
            }

            @Override
            public void onRemovedFromChatRoom(final int reason, final String roomId, final String roomName, final String participant){
                Log.d("hyz", "onRemovedFromChatRoom roomId="+roomId);
                //Log.d("hyz", "onRemovedFromChatRoom reason="+reason);
                WritableMap map = Arguments.createMap();
                map.putString("chatroomId", roomId);
                map.putString("aReason", ""+reason);
                //mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("beKickedReason", map);
            }

            @Override
            public void onMuteListAdded(final String chatRoomId, final List<String> mutes, final long expireTime) {

            }

            @Override
            public void onMuteListRemoved(final String chatRoomId, final List<String> mutes) {

            }

            @Override
            public void onAdminAdded(final String chatRoomId, final String admin) {
                Log.d("hyz", "onAdminAdded roomId="+chatRoomId);
            }

            @Override
            public void onAdminRemoved(final String chatRoomId, final String admin) {
                Log.d("hyz", "onAdminRemoved roomId="+chatRoomId);
            }

            @Override
            public void onOwnerChanged(final String chatRoomId, final String newOwner, final String oldOwner) {

            }

            @Override
            public void onAnnouncementChanged(String chatRoomId, final String announcement) {
                Log.d("hyz", "onAnnouncementChanged roomId="+chatRoomId);
            }
        });

    }

    //实现ConnectionListener接口
    private class MyConnectionListener implements EMConnectionListener {
        @Override
        public void onConnected() {
            Log.d("onDisconnected","onConnected 当前网络可用");
            sendEvent(mReactContext,"NetworkMonitoring","0");
        }
        @Override
        public void onDisconnected(final int error) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if(error == EMError.USER_REMOVED){
                        // 显示帐号已经被移除
                        //Log.d("onDisconnected","EMError.USER_REMOVED");
                        sendEvent(mReactContext,"NetworkMonitoring",""+error);
                    }else if (error == EMError.USER_LOGIN_ANOTHER_DEVICE) {
                        // 显示帐号在其他设备登录
                        Log.d("onDisconnected","EMError.USER_LOGIN_ANOTHER_DEVICE");
                        sendEvent(mReactContext,"NetworkMonitoring",""+error);

                    } else {
                        //if (NetUtils.hasNetwork(MainActivity.this))
                        //连接不到聊天服务器
                        //else
                        //当前网络不可用，请检查网络设置
                        Log.d("onDisconnected","EMError 当前网络不可用，请检查网络设置");
                        sendEvent(mReactContext,"NetworkMonitoring",""+error);
                    }
                }
            });
        }
    }// class MyConnectionListener


    public void myAddGroupChangeListener(){
        Log.d("hyz","myAddGroupChangeListener1");
        EMClient.getInstance().groupManager().addGroupChangeListener(new EMGroupChangeListener() {
            @Override
            public void onInvitationReceived(String groupId, String groupName, String inviter, String reason) {
                //接收到群组加入邀请
            }

            @Override
            public void onRequestToJoinReceived(String groupId, String groupName, String applyer, String reason) {
                //用户申请加入群
                WritableMap map = Arguments.createMap();
                map.putString("groupId", groupId);
                map.putString("userId", applyer);
                map.putString("json", reason);
                Log.d("hyz","onRequestToJoinReceived map="+map.toString());
                mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("joinGroupRequestPost", map);
            }

            @Override
            public void onRequestToJoinAccepted(String groupId, String groupName, String accepter) {
                //加群申请被同意
            }

            @Override
            public void onRequestToJoinDeclined(String groupId, String groupName, String decliner, String reason) {
                //加群申请被拒绝
                //WritableMap map = Arguments.createMap();
                //map.putString("groupId", groupId);
               // map.putString("groupName", groupName);
               // map.putString("decliner", decliner);
                //map.putString("reason", reason);
                //map.putString("type", "0");
                Log.d("onRequestToJoinReceived","onRequestToJoinDeclined");
                //mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("joinGroupRequestPost", map);
            }

            @Override
            public void onInvitationAccepted(String groupId, String inviter, String reason) {
                //群组邀请被同意
            }

            @Override
            public void onInvitationDeclined(String groupId, String invitee, String reason) {
                //群组邀请被拒绝
            }

            @Override
            public void onAutoAcceptInvitationFromGroup(String groupId, String inviter, String inviteMessage) {
                //接收邀请时自动加入到群组的通知
            }

            @Override
            public void onMuteListAdded(String groupId, final List<String> mutes, final long muteExpire) {
                //成员禁言的通知
            }

            @Override
            public void onMuteListRemoved(String groupId, final List<String> mutes) {
                //成员从禁言列表里移除通知
                Log.d("hyz","onMuteListRemoved groupId="+groupId);
            }

            @Override
            public void onAdminAdded(String groupId, String administrator) {
                //增加管理员的通知
            }

            @Override
            public void onAdminRemoved(String groupId, String administrator) {
                //管理员移除的通知
            }

            @Override
            public void onOwnerChanged(String groupId, String newOwner, String oldOwner) {
                //群所有者变动通知
            }
            @Override
            public void onMemberJoined(final String groupId,  final String member){
                //群组加入新成员通知
                try{
                    WritableMap map = Arguments.createMap();
                    EMGroup group = EMClient.getInstance().groupManager().getGroupFromServer(groupId);
                    String owner = group.getOwner();
                    map.putString("groupId", groupId);
                    map.putString("owner", owner);
                    map.putString("userId", member);
                    Log.d("hyz","onMemberJoined map="+map.toString());
                    mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("userDidJoinGroupListen", map);

                }catch (Exception e){
                }
            }
            @Override
            public void onMemberExited(final String groupId, final String member) {
                //群成员退出通知
            }

            @Override
            public void onAnnouncementChanged(String groupId, String announcement) {
                //群公告变动通知
            }

            @Override
            public void onSharedFileAdded(String groupId, EMMucSharedFile sharedFile) {
                //增加共享文件的通知
            }

            @Override
            public void onSharedFileDeleted(String groupId, String fileId) {
                //群共享文件删除通知
            }

            @Override
            public void onUserRemoved(String groupId, String groupName) {

            }

            @Override
            public void onGroupDestroyed(String groupId, String groupName) {
                Log.d("hyz","onGroupDestroyed groupId="+groupId);

                WritableMap map = Arguments.createMap();
                map.putString("groupId", groupId);
                map.putString("groupName", groupName);
                //mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("joinGroupRequestPost", map);
            }
        });
    }//end applyJoinToGroup

}//end class
