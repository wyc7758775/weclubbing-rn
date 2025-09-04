package com.weclubbing;

import java.lang.reflect.Method;

import android.content.Context;
import android.content.res.Configuration;
import android.os.Build;
import android.util.Log;
import android.view.Display;
import android.util.DisplayMetrics;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.WritableMap;
/**
 * Created by liyi
 */
public class DisplayUtil {
    private static final String TAG = DisplayUtil.class.getSimpleName();

    /**
     * 系统设置"显示大小"时原有UI样式保持不变：
     *
     * 1、当调节手机系统"显示大小"【调大】的时候，相应的dpi会变大【dp = (dpi/160) * px】,此时dp就会变大，所以相应的UI布局就会变大。
     * 2、当调节手机系统"分辨率"【调小】的时候，相应的dpi会变小【比如由480-->320】。如果此时使用技术手段使dpi保持不变，那么相同的dp就会占用更多的px，所以UI布局就会变大。
     *
     * @param context
     */

    public static void getDefaultDisplayDensity(Context context, Callback successCb) {
     double showScale = 1;
        try {
            //Class clazz = Class.forName("android.view.WindowManagerGlobal");
           // Method method = clazz.getMethod("getWindowManagerService");
            //method.setAccessible(true);
            //Object iwm = method.invoke(clazz);
            //Method getInitialDisplayDensity = iwm.getClass().getMethod("getInitialDisplayDensity", int.class);
            //getInitialDisplayDensity.setAccessible(true);
            //Object densityDpi = getInitialDisplayDensity.invoke(iwm, Display.DEFAULT_DISPLAY);
            //showScale = (double)densityDpi;
            if (Build.VERSION.SDK_INT > Build.VERSION_CODES.M) {
                Configuration origConfig = context.getResources().getConfiguration();
                //获取手机出厂时默认的densityDpi【注释1】
                //showScale = origConfig.densityDpi / (int)densityDpi;
                showScale = origConfig.densityDpi;
                 Log.d(TAG, "origConfig.densityDpi: " + origConfig.densityDpi);
                 //Log.d(TAG, "default.densityDpi: " + densityDpi);
            }


            DisplayMetrics dm = context.getResources().getDisplayMetrics();
            float density = dm.density;
            int width = dm.widthPixels;
            //int height = dm.heightPixels;

            WritableMap response = Arguments.createMap();
            response.putDouble("widthPixels", showScale);
            response.putDouble("widthScreen", (double)width);

            Log.d(TAG, "widthPixelsssssss: " + width);
            // Invoke success
            successCb.invoke(response);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}