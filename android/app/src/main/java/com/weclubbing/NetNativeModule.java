package com.weclubbing;
import android.support.annotation.Nullable;
import android.util.Log;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.facebook.react.uimanager.annotations.ReactProp;

import static com.facebook.react.bridge.UiThreadUtil.runOnUiThread;

/**
 * Created by mac on 2020/1/2.
 */

public class NetNativeModule extends ReactContextBaseJavaModule implements INetCallback{
    private ReactContext mReactContext = null;
    private NetConnect mNextConnect = null;
    private String netStatusEvent = "NetStatusEvent";
    private String messageEvent = "MessageEvent";
    private String ip = null;
    private int port = 9090;

    public NetNativeModule(ReactApplicationContext context) {
        super(context);
        mReactContext = context;
        Log.d("NetNativeModule","NetNativeModule ");
    }
    @Override
    public String getName() {
        //getName方法中的命名名称，JS中调用android需要
        return "NetNativeModule";
    }

    @ReactMethod
    public void init(String uid,String device){
        Log.d("hyz","uid ="+uid);
        if(mNextConnect == null){
            mNextConnect = NetConnect.getInstance(null);
            mNextConnect.init(uid,device);
            mNextConnect.addNetListener(this);
        }
    }

    @ReactMethod
    public void destInit(){
        Log.d("hyz","destInit");
        if(mNextConnect != null){
            mNextConnect.destInit();
            mNextConnect = null;
        }
    }

    @ReactMethod
    public void connect(final String ipAddress, final int port){
        Log.d("hyz","connect");
        if(mNextConnect != null){
            if(mNextConnect.getConnectStatus() == -1){
                mNextConnect.connect(ipAddress,port);
            }else{
                Log.e("hyz","Had been connected");
            }
        }
    }

    @ReactMethod
    public void broadcastMsg(String groupid,String text, Callback callback){
        Log.d("hyz","broadcastMsg groupid="+groupid);
        if(mNextConnect != null){
            mNextConnect.broadcastMsg(groupid, text, new INetCallback() {
                @Override
                public void onNetStatus(int status) {

                }
                @Override
                public void onMessage(NetConnect.ParamObject paramObj) {
                    if(callback != null){
                        WritableMap map = Arguments.createMap();
                        map.putString("cid",paramObj.mCid);
                        map.putDouble("ct",paramObj.mCt);
                        map.putInt("type",paramObj.mType);
                        map.putString("data",paramObj.mData);
                        map.putDouble("giveUpTime",paramObj.giveUpTime);
                        map.putInt("sendStatus",paramObj.mSendStatus);//用于判断该消息是否发送成功的标记，成功为0，失败为-1
                        callback.invoke(map);
                    }
                }
            });
        }
    }

    @ReactMethod
    public void joinGroup(String groupid, Callback callback){
        Log.d("hyz","joinGroup groupid="+groupid);
        if(mNextConnect != null){
            mNextConnect.joinGroup(groupid, new INetCallback() {
                @Override
                public void onNetStatus(int status) {

                }
                @Override
                public void onMessage(NetConnect.ParamObject paramObj) {
                    if(callback != null){
                        WritableMap map = Arguments.createMap();
                        map.putString("cid",paramObj.mCid);
                        map.putDouble("ct",paramObj.mCt);
                        map.putInt("type",paramObj.mType);
                        map.putString("data",paramObj.mData);
                        map.putDouble("giveUpTime",paramObj.giveUpTime);
                        map.putInt("sendStatus",paramObj.mSendStatus);//用于判断该消息是否发送成功的标记，成功为0，失败为-1
                        callback.invoke(map);
                    }
                }
            });
        }
    }

    @ReactMethod
    public void getConnetStatus(Callback callback){
        int status = -5;
        if(mNextConnect != null){
            status = mNextConnect.getConnetStatus();
            WritableMap map = Arguments.createMap();
            map.putInt("status",status);
            callback.invoke(map);
        }
        Log.d("hyz"," getConnetStatus status="+status);
    }



    @ReactMethod
    public void sendMsg(String uid, String msgStr, Callback callback){
        Log.d("hyz","sendMsg msgStr="+msgStr);
        if(mNextConnect != null){
            mNextConnect.sendMsg(uid,msgStr, new INetCallback() {
                @Override
                public void onNetStatus(int status) {

                }
                @Override
                public void onMessage(NetConnect.ParamObject paramObj) {
                    if(callback != null){
                        WritableMap map = Arguments.createMap();
                        map.putString("cid",paramObj.mCid);
                        map.putDouble("ct",paramObj.mCt);
                        map.putInt("type",paramObj.mType);
                        map.putString("data",paramObj.mData);
                        map.putDouble("giveUpTime",paramObj.giveUpTime);
                        map.putInt("sendStatus",paramObj.mSendStatus);//用于判断该消息是否发送成功的标记，成功为0，失败为-1
                        callback.invoke(map);
                    }
                }
            });
        }
    }

    private void javaToJs(final String eventName, final WritableMap map){
        if(eventName != null){
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    // 在这里更新UI
                    mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit(eventName, map);
                }
            });
        }
    }

    public void onNetStatus(int status){//监听网络状态
        Log.d("hyz","onNetStatus");
        WritableMap map = Arguments.createMap();
        map.putInt("status",status);
        javaToJs(netStatusEvent,map);
    }

    public void onMessage(NetConnect.ParamObject paramObj){//接收别人发送来的消息
        Log.d("hyz","onMessage");
        WritableMap map = Arguments.createMap();
        if(paramObj.mCid != null && paramObj.mCid != ""){
            map.putString("cid",paramObj.mCid);
        }

        if(paramObj.mData != null && paramObj.mData != ""){
            map.putString("data",paramObj.mData);
        }

        map.putDouble("ct",paramObj.mCt);
        map.putInt("type",paramObj.mType);
        map.putInt("sendStatus",paramObj.mSendStatus);
        map.putDouble("giveUpTime",paramObj.giveUpTime);
        javaToJs(messageEvent,map);
    }

}
