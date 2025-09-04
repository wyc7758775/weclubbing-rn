package com.weclubbing;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONObject;
import org.json.JSONException;
import java.util.Iterator;
import android.util.Log;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.ReadableMapKeySetIterator;
import com.facebook.react.bridge.ReadableNativeMap;
import com.facebook.react.bridge.ReadableType;
//import com.umeng.analytics.MobclickAgent;
//import com.baidu.mobstat.StatService;
/**
 * 示例： SDK 接口桥接封装类，并未封装SDK所有API(仅封装常用API接口)，设置配置参数类API应在Android原生代码
 * 调用，例如：SDK初始化函数，Log开关函数，子进程自定义事件埋点使能函数，异常捕获功能使能/关闭函数等等。
 * 如果还需要封装其它SDK API，请参考本例自行封装
 * Created by wangfei on 17/8/28.
 * -- 适配海棠版(common 2.0.0 + analytics 8.0.0) modify by yujie on 18/12/28
 */

public class AnalyticsModule extends ReactContextBaseJavaModule {
    private ReactApplicationContext context;
    private String mTempFunctionName = "";
    public AnalyticsModule(ReactApplicationContext reactContext) {
        super(reactContext);
        context = reactContext;
    }

    @Override
    public String getName() {
        return "UMAnalyticsModule";
    }

    /********************************U-App统计*********************************/
    @ReactMethod
    public void onPageStart(String pageName) {
        //android.util.Log.e("xxxxxx","onPageStart="+mPageName);
        Log.d("onPageStart","------"+pageName);
        if(mTempFunctionName != ""){
            //Log.d("onPageStart","mTempFunctionName="+mTempFunctionName);
            //MobclickAgent.onPageEnd(mTempFunctionName);
            //StatService.onEventEnd(context,mTempFunctionName,mTempFunctionName+"");
        }
        if(pageName == null){
            Log.d("onPageStart","pageName is null");
            return;
        }
         String sss1 = "";
        if(pageName.length() > 30){
            sss1 = pageName.substring(0,29);
            pageName = sss1;
            Log.d("onPageStart","sss1="+sss1);
        }
       // MobclickAgent.onPageStart(pageName);
       // StatService.onEventStart(context,pageName,pageName+"");
        mTempFunctionName = pageName;
    }

    @ReactMethod
    public void onPageEnd(String pageName) {
        //android.util.Log.e("xxxxxx","onPageEnd="+mPageName);

        //MobclickAgent.onPageEnd(pageName);

    }

    @ReactMethod
    public void eventCount(String eventName) {
        //android.util.Log.e("xxxxxx","onPageEnd="+mPageName);
        if(eventName == null){
            Log.d("eventCount","eventName is null");
            return;
        }
         String sss1 = "";
        if(eventName.length() > 27){
            sss1 = eventName.substring(0,26);
            eventName = sss1;
            //Log.d("onPageStart","sss1="+sss1);
        }
       // StatService.onEvent(context, eventName, "e_"+eventName);
    }


    @ReactMethod
    public void onEvent(String eventId) {
        //MobclickAgent.onEvent(context, eventId);
    }
    @ReactMethod
    public void onEventWithLable(String eventId, String eventLabel) {
        //MobclickAgent.onEvent(context, eventId, eventLabel);
    }
    @ReactMethod
    public void onEventWithMap(String eventId, ReadableMap map) {
        Map<String, String> rMap = new HashMap<String, String>();
        ReadableMapKeySetIterator iterator = map.keySetIterator();
        while (iterator.hasNextKey()) {
            String key = iterator.nextKey();
            if (ReadableType.Array == map.getType(key)) {
                rMap.put(key, map.getArray(key).toString());
            } else if (ReadableType.Boolean == map.getType(key)) {
                rMap.put(key, String.valueOf(map.getBoolean(key)));
            } else if (ReadableType.Number == map.getType(key)) {
                rMap.put(key, String.valueOf(map.getInt(key)));
            } else if (ReadableType.String == map.getType(key)) {
                rMap.put(key, map.getString(key));
            } else if (ReadableType.Map == map.getType(key)) {
                rMap.put(key, map.getMap(key).toString());
            }
        }
        //MobclickAgent.onEvent(context, eventId, rMap);
    }
    @ReactMethod
    public void onEventWithMapAndCount(String eventId,ReadableMap map,int value) {
        Map<String, String> rMap = new HashMap();
        ReadableMapKeySetIterator iterator = map.keySetIterator();
        while (iterator.hasNextKey()) {
            String key = iterator.nextKey();
            if (ReadableType.Array == map.getType(key)) {
                rMap.put(key, map.getArray(key).toString());
            } else if (ReadableType.Boolean == map.getType(key)) {
                rMap.put(key, String.valueOf(map.getBoolean(key)));
            } else if (ReadableType.Number == map.getType(key)) {
                rMap.put(key, String.valueOf(map.getInt(key)));
            } else if (ReadableType.String == map.getType(key)) {
                rMap.put(key, map.getString(key));
            } else if (ReadableType.Map == map.getType(key)) {
                rMap.put(key, map.getMap(key).toString());
            }
        }
        //MobclickAgent.onEventValue(context, eventId, rMap, value);
    }

    /********************************U-Dplus*********************************/
    @ReactMethod
    public void profileSignInWithPUID(String puid) {
        //MobclickAgent.onProfileSignIn(puid);
    }

    @ReactMethod
    @SuppressWarnings("unused")
    public void profileSignInWithPUIDWithProvider(String provider, String puid) {
        //MobclickAgent.onProfileSignIn(provider, puid);
    }

    @ReactMethod
    @SuppressWarnings("unused")
    public void profileSignOff() {
        //MobclickAgent.onProfileSignOff();
    }

}
