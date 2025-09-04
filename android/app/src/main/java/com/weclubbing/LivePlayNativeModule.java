package com.weclubbing;

import android.app.Activity;
import android.content.Context;
import android.hardware.SensorManager;
import android.support.annotation.Nullable;
import android.util.Log;
import android.view.OrientationEventListener;
import android.view.WindowManager;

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
import com.tencent.rtmp.TXLivePlayer;

import static com.facebook.react.bridge.UiThreadUtil.runOnUiThread;

/**
 * Created by mac on 2020/1/2.
 */

public class LivePlayNativeModule extends ReactContextBaseJavaModule {
    //private Context mContext = null;
    private ReactContext mReactContext = null;
    private TXLivePlayer mTXLivePlayer = null;
    public LivePlayNativeModule(ReactApplicationContext context) {
        super(context);
        mReactContext = context;
        LivePlayManage.getInstance(mReactContext).setLivePlayNativeModule(this);

        Log.d("LivePlayNativeModule","LivePlayNativeModule11");
    }
    @Override
    public String getName() {
        //getName方法中的命名名称，JS中调用android需要
        return "LivePlayNativeModule";
    }


    private void doJsToJava(String cmd, ReadableMap mapParm, Callback callback){
        if(cmd == null){
            Log.e("jsToJava","cmd is null");
            return;
        }
        int ret = 0;
        if(cmd.equals("startPreview")){
            //String url = mapParm.getString("url");
            ret = LivePlayManage.getInstance(mReactContext).startCameraPreview(null);
            setIdleTimerDisabled(true);
        }else if(cmd.equals("stopPreview")){
            Boolean b = mapParm.getBoolean("bool");
            ret = LivePlayManage.getInstance(mReactContext).stopCameraPreview(b);
            setIdleTimerDisabled(false);
        }else if(cmd.equals("startPush")){
            String url = mapParm.getString("url");
            ret = LivePlayManage.getInstance(mReactContext).startPush(url);
            LivePlayManage.getInstance(mReactContext).setMute(false);
            setIdleTimerDisabled(true);
        }else if(cmd.equals("stopPush")){
            ret = LivePlayManage.getInstance(mReactContext).stopPush();
        }else if(cmd.equals("setVideoQuality")){
            int quality = mapParm.getInt("quality");
            //boolean adjustBitrate = mapParm.getBoolean("adjustBitrate");
            boolean adjustBitrate = true;
            ret = LivePlayManage.getInstance(mReactContext).setVideoQuality(quality,adjustBitrate);
        }else if(cmd.equals("startPlay")){
            String url = mapParm.getString("url");
            int type = mapParm.getInt("type");
            Log.d("jsToJava","startPlay url ="+url);
            setIdleTimerDisabled(true);
            ret = LivePlayManage.getInstance(mReactContext).startPlay(url, type);
        }else if(cmd.equals("stopPlay")){
            boolean bool = mapParm.getBoolean("bool");
            ret = LivePlayManage.getInstance(mReactContext).stopPlay(bool);
            setIdleTimerDisabled(false);
        }else if(cmd.equals("pausePlay")){
            ret = LivePlayManage.getInstance(mReactContext).pausePlay();
        }else if(cmd.equals("resumePlay")){
            ret = LivePlayManage.getInstance(mReactContext).resumePlay();
        }else if(cmd.equals("switchCamera")){
            ret = LivePlayManage.getInstance(mReactContext).switchCamera();
        }else if(cmd.equals("keepScreenOn")){
            ret = LivePlayManage.getInstance(mReactContext).switchCamera();
        }else if(cmd.equals("pausePusher")){
            ret = LivePlayManage.getInstance(mReactContext).pausePusher();
            LivePlayManage.getInstance(mReactContext).setMute(true);
        }else if(cmd.equals("resumePusher")){
            ret = LivePlayManage.getInstance(mReactContext).resumePusher();
            LivePlayManage.getInstance(mReactContext).setMute(false);
        }else if(cmd.equals("pushOrientationChange")){
            boolean bool = mapParm.getBoolean("bool");
            ret = LivePlayManage.getInstance(mReactContext).pushOrientationChange(bool);
        }else if(cmd.equals("setBeautyFilter")){
            int style = mapParm.getInt("style");
            int beautyLevel  = mapParm.getInt("beautyLevel");
            int whiteningLevel  = mapParm.getInt("whiteningLevel");
            int ruddyLevel  = mapParm.getInt("ruddyLevel");
            ret = LivePlayManage.getInstance(mReactContext).setBeautyFilter(style,beautyLevel,whiteningLevel,ruddyLevel);
        }else if(cmd.equals("switchStream")){
            String url = mapParm.getString("url");
            Log.d("jsToJava","switchStream url ="+url);
            ret = LivePlayManage.getInstance(mReactContext).switchStream(url);
        }else if(cmd.equals("setMute")){
            boolean bool = mapParm.getBoolean("bool");
            //Log.d("jsToJava","switchStream url ="+url);
            ret = LivePlayManage.getInstance(mReactContext).setMute(bool);
        }

        if(callback != null){
            WritableMap map = Arguments.createMap();
            map.putInt("ret",ret);
            callback.invoke(map);
        }
        if(cmd.equals("startPlay")){
            Log.d("jsToJava","startPlay 22222cmd ="+cmd);
        }
    }

    @ReactMethod
    public void jsToJava(String cmd, ReadableMap mapParm, Callback callback){
        Log.d("hyz","jsToJava cmd ="+cmd);
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                // 在这里更新UI
                doJsToJava(cmd,mapParm,callback);
            }
        });
    }
    public void javaToJs(final String eventName, final WritableMap map){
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

    private void setIdleTimerDisabled(final boolean disabled) {
        final Activity activity = this.getCurrentActivity();
        if (activity != null) {
            if (disabled) {
                activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        }else{
            Log.e("hyz","setIdleTimerDisabled erro");
        }
    }

}
