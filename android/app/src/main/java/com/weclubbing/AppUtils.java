package com.weclubbing;

import java.lang.ref.WeakReference;

import java.io.File;

import org.json.JSONObject;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.widget.RemoteViews;
import android.widget.Toast;

import com.vicpalm.core.util.FileUtils;
import com.vicpalm.core.util.VersionUtils;
import com.vicpalm.core.util.BadgeUtils;
import com.vicpalm.core.util.BitmapUtils;
import com.facebook.react.bridge.Callback;
import android.app.Activity;
/**
 * AppUtils
 * 版本更新
 */
public class AppUtils {

    /**
     * 打开启动屏
     */
    public static void checkVersion(final Activity activity, String url, String baseDownloadUrl, boolean tips) {
		String dataPath = FileUtils.createStorageDirectory("/weclubbing");
        FileUtils.mkdir(dataPath + "/");
		if(!BuildConfig.DEBUG) {
			VersionUtils.check(
					activity,
					url,
					baseDownloadUrl,
					R.string.base_version_title,
					R.string.base_version_yes,
					R.string.base_version_no,
					R.string.base_version_download,
					R.string.base_version_download_error,
					R.string.base_version_not_new,
					R.string.base_version_error,
					R.drawable.ic_launcher,
					R.layout.base_notification_view,
					R.id.base_notification_pb,
					R.id.base_notification_tv,
					R.string.app_name,
					dataPath +"/update.apk",
					tips,
					"BaiduMobAd_CHANNEL");
        }
    }
	
	
	public static void checkExperienceVersion(final Activity activity, String url, String baseDownloadUrl, boolean tips,String version) {
		String dataPath = FileUtils.createStorageDirectory("/weclubbing");
        FileUtils.mkdir(dataPath + "/");
		if(!BuildConfig.DEBUG) {
			VersionUtils.checkExperience(
					activity,
					url,
					baseDownloadUrl,
					R.string.base_version_title,
					R.string.base_version_yes,
					R.string.base_version_no,
					R.string.base_version_download,
					R.string.base_version_download_error,
					R.string.base_version_not_new,
					R.string.base_version_error,
					R.drawable.ic_launcher,
					R.layout.base_notification_view,
					R.id.base_notification_pb,
					R.id.base_notification_tv,
					R.string.app_name,
					dataPath +"/update.apk",
					tips,
					version,
					"EXPERIENCE_CHANNEL");
        }
    }
	
	
	public static void checkExperienceBack(final Activity activity, String url, String baseDownloadUrl, boolean tips) {
		String dataPath = FileUtils.createStorageDirectory("/weclubbing");
        FileUtils.mkdir(dataPath + "/");
		if(!BuildConfig.DEBUG) {
			VersionUtils.checkExperienceBack(
					activity,
					url,
					baseDownloadUrl,
					R.string.base_version_title,
					R.string.base_version_yes,
					R.string.base_version_no,
					R.string.base_version_download,
					R.string.base_version_download_error,
					R.string.base_version_not_new,
					R.string.base_version_error,
					R.drawable.ic_launcher,
					R.layout.base_notification_view,
					R.id.base_notification_pb,
					R.id.base_notification_tv,
					R.string.app_name,
					dataPath +"/update.apk",
					tips,
					"BaiduMobAd_CHANNEL");
        }
    }
	
	public static String checkChannel(final Activity activity, String channelKey) {
		return VersionUtils.checkChannel(activity, channelKey);
    }
	
    public static void setBadgeCount(final Activity activity, String content, int count) {
        BadgeUtils.setBadgeCount(activity, content, count, R.drawable.ic_launcher);
    }
	
    public static void backHome(final Activity activity) {
    	if(activity == null){
    		return;
    	}
        Intent context = new Intent(Intent.ACTION_MAIN);
		context.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
		context.addCategory(Intent.CATEGORY_HOME);
		activity.startActivity(context);
    }
	
	public static void doCompressBitmapToSize(final Activity activity,String path, int size,Callback success,Callback failed) {
		BitmapUtils.doCompressBitmapToSize(activity,path,size,success,failed);
    }

    public static void getDefaultDisplayDensity(final Activity activity, Callback success) {
		DisplayUtil.getDefaultDisplayDensity(activity, success);
    }
}
