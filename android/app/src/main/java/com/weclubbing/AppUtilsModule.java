package com.weclubbing;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Callback;
/**
 * AppUtils
 * 版本更新
 */
public class AppUtilsModule extends ReactContextBaseJavaModule{
    public AppUtilsModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    public String getName() {
        return "AppUtils";
    }

    /**
     * 检查
     */
    @ReactMethod
    public void checkVersion(String url, String baseDownloadUrl, boolean tips) {
        AppUtils.checkVersion(getCurrentActivity(), url, baseDownloadUrl, tips);
    }

	/**
     * 检查体验版
     */
    @ReactMethod
    public void checkExperienceVersion(String url, String baseDownloadUrl, boolean tips, String version) {
        AppUtils.checkExperienceVersion(getCurrentActivity(), url, baseDownloadUrl, tips, version);
    }
	
	/**
     * 体验版退回正式版
     */
    @ReactMethod
    public void checkExperienceBack(String url, String baseDownloadUrl, boolean tips) {
        AppUtils.checkExperienceBack(getCurrentActivity(), url, baseDownloadUrl, tips);
    }
	
	/**
     * 获取渠道
     */
    @ReactMethod
    public String checkChannel() {
        return AppUtils.checkChannel(getCurrentActivity(), "BaiduMobAd_CHANNEL");
    }
	
    /**
     * 检查
     */
    @ReactMethod
    public void setBadgeCount(String content, int count) {
        AppUtils.setBadgeCount(getCurrentActivity(), content, count);
    }

    /**
     * 检查
     */
    @ReactMethod
    public void backHome() {
        AppUtils.backHome(getCurrentActivity());
    }
	
	/**
     * 检查
     */
    @ReactMethod
    public void doCompressBitmapToSize(String path, int size,Callback success,Callback failed) {
        AppUtils.doCompressBitmapToSize(getCurrentActivity(),path,size,success,failed);
    }


    /**
     * 检查
     */
    @ReactMethod
    public void getDefaultDisplayDensity(Callback success) {
        AppUtils.getDefaultDisplayDensity(getCurrentActivity(),success);
    }
	
}