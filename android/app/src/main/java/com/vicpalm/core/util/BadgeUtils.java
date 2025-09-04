package com.vicpalm.core.util;

import java.lang.reflect.Field;
import java.lang.reflect.Method;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.support.v4.app.NotificationCompat;

@SuppressLint("DefaultLocale")
public class BadgeUtils {

	/**
	 * 设置Badge 目前支持Launcher
	 */
	public static void setBadgeCount(Context context, String content, int count, int iconResId) {
		try{
			if (count <= 0) {
				count = 0;
			} else {
				count = Math.max(0, Math.min(count, 99));
			}			
			if (Build.MANUFACTURER.equalsIgnoreCase("xiaomi") || Build.MANUFACTURER.equalsIgnoreCase("redmi")) {
				setBadgeOfMIUI(context, content, count, iconResId);
			} else if (Build.MANUFACTURER.equalsIgnoreCase("sony")) {
				setBadgeOfSony(context, content, count, iconResId);
			} else if (Build.MANUFACTURER.toLowerCase().contains("htc")) {
				setBadgeHtc(context, content, count, iconResId);
			} else if (Build.MANUFACTURER.toLowerCase().contains("nova")) {
				setBadgeNova(context, content, count, iconResId);
			} else if (Build.MANUFACTURER.toLowerCase().contains("OPPO") || Build.MANUFACTURER.toLowerCase().contains("oppo")) {
				setBadgeOppo(context, content, count, iconResId);
			} else if (Build.MANUFACTURER.toLowerCase().contains("vivo")) {
				setBadgeVivo(context, content, count, iconResId);
			} else if (Build.MANUFACTURER.toLowerCase().contains("HUAWEI") || Build.MANUFACTURER.toLowerCase().contains("huawei") || Build.BRAND.equals("Huawei") || Build.BRAND.equals("HONOR")|| Build.BRAND.equals("honor")) {
				setBadgeHuawei(context, content, count, iconResId);
			} else {
				setBadge(context, content, count, context.getPackageName(), getLauncherClassName(context));
			}
		} catch (Exception e) {
		}
	}

	/**
	 * 重置Badge
	 */
	public static void resetBadgeCount(Context context, String content, int count, int iconResId) {
		setBadgeCount(context, content, 0, iconResId);
	}

	private static void setBadge(Context context, String content, int count, String packageName, String className) throws Exception {
		if(packageName == null || className == null) return;
		Intent intent = new Intent("android.intent.action.BADGE_COUNT_UPDATE");
		intent.putExtra("badge_count", count);
		intent.putExtra("badge_count_package_name", packageName);
		intent.putExtra("badge_count_class_name", className);
		context.sendBroadcast(intent);
	}
	
	/**
	 * 设置MIUI的Badge
	 */
	private static void setBadgeOfMIUI(Context context, String content, int count, int iconResId) throws Exception {
		NotificationManager notificationManager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
		NotificationCompat.Builder builder = new NotificationCompat.Builder(context);
		if(count > 0){
			Intent appIntent = new Intent(Intent.ACTION_MAIN);
			appIntent.addCategory(Intent.CATEGORY_LAUNCHER);
			appIntent.setComponent(new ComponentName(context.getPackageName(), getLauncherClassName(context)));
			appIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
			PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, appIntent, 0);
			builder.setContentTitle(getAppName(context)).setContentText(content).setSmallIcon(iconResId).setAutoCancel(true).setContentIntent(pendingIntent);
		}
		Notification notification = builder.build();
		notification.flags = Notification.FLAG_AUTO_CANCEL;
		Field field = notification.getClass().getDeclaredField("extraNotification");
		Object extraNotification = field.get(notification);
		Method method = extraNotification.getClass().getDeclaredMethod("setMessageCount", int.class);
		method.invoke(extraNotification, count);
		notificationManager.notify(0, notification);
	}

	/**
	 * 设置索尼的Badge 需添加权限：<uses-permission
	 * android:name="com.sonyericsson.home.permission.BROADCAST_BADGE" />
	 */
	private static void setBadgeOfSony(Context context, String content, int count, int iconResId) throws Exception {
		String launcherClassName = getLauncherClassName(context);
		Intent localIntent = new Intent();
		localIntent.setAction("com.sonyericsson.home.action.UPDATE_BADGE");
		localIntent.putExtra("com.sonyericsson.home.intent.extra.badge.SHOW_MESSAGE", count > 0);// 是否显示
		localIntent.putExtra("com.sonyericsson.home.intent.extra.badge.ACTIVITY_NAME", launcherClassName);// 启动页
		localIntent.putExtra("com.sonyericsson.home.intent.extra.badge.MESSAGE",String.valueOf(count));// 数字
		localIntent.putExtra("com.sonyericsson.home.intent.extra.badge.PACKAGE_NAME", context.getPackageName());// 包名
		context.sendBroadcast(localIntent);
	}


	/**
	 * 设置HTC的Badge
	 */
	private static void setBadgeHtc(Context context, String content, int count, int iconResId) throws Exception {
		Intent intentNotification = new Intent("com.htc.launcher.action.SET_NOTIFICATION");
		ComponentName localComponentName = new ComponentName(context.getPackageName(), getLauncherClassName(context));
		intentNotification.putExtra("com.htc.launcher.extra.COMPONENT", localComponentName.flattenToShortString());
		intentNotification.putExtra("com.htc.launcher.extra.COUNT", count);
		context.sendBroadcast(intentNotification);
		Intent intentShortcut = new Intent("com.htc.launcher.action.UPDATE_SHORTCUT");
		intentShortcut.putExtra("packagename", context.getPackageName());
		intentShortcut.putExtra("count", count);
		context.sendBroadcast(intentShortcut);
	}

	/**
	 * 设置Nova的Badge
	 */
	private static void setBadgeNova(Context context, String content, int count, int iconResId) throws Exception {
		ContentValues contentValues = new ContentValues();
		contentValues.put("tag", context.getPackageName() + "/" + getLauncherClassName(context));
		contentValues.put("count", count);
		context.getContentResolver().insert(Uri.parse("content://com.teslacoilsw.notifier/unread_count"), contentValues);
	}

	/**
	 * 设置vivo的Badge :vivoXplay5 vivo x7无效果
	 */
	private static void setBadgeVivo(Context context, String content, int count, int iconResId) throws Exception {
		Intent intent = new Intent("launcher.action.CHANGE_APPLICATION_NOTIFICATION_NUM");
		intent.putExtra("packageName", context.getPackageName());
		String launchClassName = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName()).getComponent().getClassName();
		intent.putExtra("className", launchClassName);
		intent.putExtra("notificationNum", count);
		context.sendBroadcast(intent);
	}

	/**
	 * 设置oppo的Badge :oppo角标提醒目前只针对内部软件还有微信、QQ开放，其他的暂时无法提供
	 */
	private static void setBadgeOppo(Context context, String content, int count, int iconResId) throws Exception {
		Bundle extras = new Bundle();
		extras.putInt("app_badge_count", count);
		context.getContentResolver().call(Uri.parse("content://com.android.badge/badge"), "setAppBadgeCount", String.valueOf(count), extras);
	}

	/**
	 * 设置华为的Badge :mate8 和华为 p7,honor畅玩系列可以,honor6plus 无效果
	 */
	private static void setBadgeHuawei(Context context, String content, int count, int iconResId) throws Exception {
	    try{
            Bundle bundle = new Bundle();
            bundle.putString("package", context.getPackageName());
            String launchClassName = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName()).getComponent().getClassName();
            bundle.putString("class", launchClassName);
            bundle.putInt("badgenumber", count);
            context.getContentResolver().call(Uri.parse("content://com.huawei.android.launcher.settings/badge/"), "change_badge", null, bundle);
		}catch(Exception e){
        }
	}

	private static String getLauncherClassName(Context context) throws Exception {
		PackageManager packageManager = context.getPackageManager();
		Intent intent = new Intent(Intent.ACTION_MAIN);
		intent.setPackage(context.getPackageName());
		intent.addCategory(Intent.CATEGORY_LAUNCHER);
		ResolveInfo info = packageManager.resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY);
		if (info == null) {
			info = packageManager.resolveActivity(intent, 0);
		}
		return info.activityInfo.name;
	}
	
	/** 
     * 获取应用程序名称 
     */  
	private static String getAppName(Context context) throws Exception {
		PackageManager packageManager = context.getPackageManager();  
        PackageInfo packageInfo = packageManager.getPackageInfo(context.getPackageName(), 0);  
        int labelRes = packageInfo.applicationInfo.labelRes;  
        return context.getResources().getString(labelRes);  
    }
	
}
