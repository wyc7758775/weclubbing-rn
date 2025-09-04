package com.weclubbing;
import android.os.Build;
import android.view.View;

import com.facebook.infer.annotation.Assertions;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import android.app.Activity;
import java.util.HashMap;
import java.util.Map;
/**
 * Created by ly on 2018/8/6.
 */

public class StatusBarTextModule extends ReactContextBaseJavaModule {

    private static final String SDK_UP_VERSION_M = "VERSION";
    private static final String STATUSBAR_HEIFHT = "BAR_HEIGHT";

    public ReactContext mReactApplicationContext;

    public StatusBarTextModule(ReactApplicationContext reactContext){
        super(reactContext);
        mReactApplicationContext = reactContext;
    }

    @Override
    public String getName() {
        return "StatusBarTextColor";
    }

    @Override
    public Map<String, Object> getConstants() {
        final Map<String, Object> constants = new HashMap<>();
        if (Build.VERSION.SDK_INT > Build.VERSION_CODES.M){
            constants.put(SDK_UP_VERSION_M, true);
        }else{
            constants.put(SDK_UP_VERSION_M, false);
        }
        constants.put(STATUSBAR_HEIFHT, getHeight());

        return constants;
    }

    public int getHeight(){
        int result = 30;
        Activity currentActivity = getCurrentActivity();
        //确认是否获取到activity,如果是空，就抛出异常
        //Assertions.assertNotNull(currentActivity);
        if(mReactApplicationContext.hasCurrentActivity() && currentActivity !=null){
            int resourceId = currentActivity.getResources().getIdentifier("status_bar_height", "dimen", "android");
            if (resourceId > 0) {
                result = currentActivity.getResources().getDimensionPixelSize(resourceId);
            }
        }

        return result;
    }

    @ReactMethod
    public void changeStatusBarTextColor(boolean isBlack) {

        if (Build.VERSION.SDK_INT > Build.VERSION_CODES.M) {
            Activity currentActivity = mReactApplicationContext.getCurrentActivity();
            //确认是否获取到activity,如果是空，就抛出异常
            //Assertions.assertNotNull(currentActivity);
            if(mReactApplicationContext.hasCurrentActivity() && currentActivity !=null){
                if (isBlack) {
                    currentActivity.runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            Activity currentActivity1 = mReactApplicationContext.getCurrentActivity();
                            //Assertions.assertNotNull(currentActivity1);
                            if(mReactApplicationContext.hasCurrentActivity() && currentActivity1 != null){
                                currentActivity1.getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
                            }
                        }
                    });
                }else {
                    currentActivity.runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            Activity currentActivity2 = mReactApplicationContext.getCurrentActivity();
                            //Assertions.assertNotNull(currentActivity2);
                            if (mReactApplicationContext.hasCurrentActivity() && currentActivity2 != null) {
                                currentActivity2.getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);//恢复状态栏白色字体
                            }
                        }
                    });
                }
            }

        }

    }
}
