package com.weclubbing;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.weclubbing.aliyunplayer.AliyunPlayManager;
import com.weclubbing.aliyunplayer.AliyunPlayListManager;
import com.weclubbing.aliyunplayer.AliyunPlayListSecondManager;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
/**
 * Created by ly on 2018/8/6.
 */

public class CustomPackage implements ReactPackage {
    @Override
    public List<NativeModule> createNativeModules(
            ReactApplicationContext reactContext) {
        List<NativeModule> modules = new ArrayList<>();
        modules.add(new StatusBarTextModule(reactContext));
        modules.add(new OpenSettingsModule(reactContext));
        //modules.add(new AnalyticsModule(reactContext));
        modules.add(new UtilMapModule(reactContext));
        modules.add(new RequestPermissionModule(reactContext));
        modules.add(new UnionPayModule(reactContext));
        return modules;
    }

    @Override
    public List<com.facebook.react.uimanager.ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        List<com.facebook.react.uimanager.ViewManager> modules = new ArrayList<>();
        modules.add(new AliyunPlayManager());
        modules.add(new AliyunPlayListManager());
        modules.add(new AliyunPlayListSecondManager());
        return modules;
    }
}
