package com.weclubbing;

import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.ReactActivity;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.lang.reflect.Field;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import android.util.Log;

import android.app.Activity;
import android.app.Application;
import android.content.Context;
import android.app.AppOpsManager;
import android.content.pm.ApplicationInfo;

import android.support.v4.app.NotificationManagerCompat;

public class NotificationsUtilsModule extends ReactContextBaseJavaModule {
    private ReactContext mReactContext = null;

    public NotificationsUtilsModule(ReactApplicationContext context) {
        super(context);
        MainActivity.myContext = context;
        mReactContext = context;
    }

   public boolean isNotificationEnabled() {
        Activity currentActivity = getCurrentActivity();
        NotificationManagerCompat manager = NotificationManagerCompat.from(currentActivity);
        boolean isOpened = manager.areNotificationsEnabled();
        return isOpened;
   }

   @Override
   public String getName() {
        //getName方法中的命名名称，JS中调用android需要
       return "NotificationsUtilsModule";
   }

   //方法不能返回值 因为被调用的原生代码是异步的 原生代码执行结束之后只能通过回调函数或者发送消息给RN
   @ReactMethod
    public void NativeMethod(String name, String params){
        if (name != null) {
            if (name.equals("getNotification")) {
                boolean isOpened = this.isNotificationEnabled();
                if (isOpened) {
                     this.dataToJS("true");
                }else {
                    this.dataToJS("false");
                }
            } else if (name.equals("openEsign")) {
                MainActivity.goSign(params);
            }
        }
    }

    @ReactMethod
    public void dataToJS(String statusStr){
        mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("SystemMsgStatusReturn", statusStr);
    }
}