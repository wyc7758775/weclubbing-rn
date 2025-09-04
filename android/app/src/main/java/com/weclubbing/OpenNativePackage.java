package com.weclubbing;

import android.app.ActivityManager;
import android.content.Context;
import android.content.pm.PackageManager;
import android.util.Log;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;
import com.hyphenate.chat.EMClient;
import com.hyphenate.chat.EMOptions;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

import static android.content.Context.ACTIVITY_SERVICE;

/**
 * Created by arronzhu on 2018/5/3.
 */

public class OpenNativePackage implements ReactPackage {
    private Context mContext = null;
    @Override
    public List<NativeModule> createNativeModules(ReactApplicationContext reactContext) {
       this.mContext = reactContext;

        //int pid = android.os.Process.myPid();
        //String processAppName = getAppName(pid);
       // if (processAppName == null ||!processAppName.equalsIgnoreCase(mContext.getPackageName())) {
        //}else{
            //初始化
           // Log.d("Process", "EMClient :"+ "init huan xin ");
            //EMOptions options = new EMOptions();
            // 默认添加好友时，是不需要验证的，改成需要验证
           // options.setAcceptInvitationAlways(false);
           // EMClient.getInstance().init(reactContext, options);
            //在做打包混淆时，关闭debug模式，避免消耗不必要的资源
           // Log.d("Process", "EMClient :"+ "init huan xin end ");
            //EMClient.getInstance().setDebugMode(true);
        //}
        Log.d("OpenNativePackage", "createNativeModules ");
        List<NativeModule> modules = new ArrayList<>();
        modules.add(new OpenNativeModule(reactContext));
        return modules;
    }

    @Override
    public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        return Collections.emptyList();
    }

    private String getAppName(int pID) {
        String processName = null;
        ActivityManager am = (ActivityManager) mContext.getSystemService(ACTIVITY_SERVICE);
        List l = am.getRunningAppProcesses();
        Iterator i = l.iterator();
        PackageManager pm = mContext.getPackageManager();
        while (i.hasNext()) {
            ActivityManager.RunningAppProcessInfo info = (ActivityManager.RunningAppProcessInfo) (i.next());
            try {
                if (info.pid == pID) {
                    processName = info.processName;
                    return processName;
                }
            } catch (Exception e) {
                // Log.d("Process", "Error>> :"+ e.toString());
            }
        }
        return processName;
    }
}