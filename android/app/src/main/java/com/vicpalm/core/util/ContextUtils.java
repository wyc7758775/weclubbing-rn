package com.vicpalm.core.util;

import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.SocketException;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.List;

import android.annotation.SuppressLint;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager.NameNotFoundException;
import android.content.pm.ResolveInfo;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;

/**
 * context
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class ContextUtils{
	
	/** 获取共享 */
	public static SharedPreferences getSharedPreferences(Context context, String SHARE_NAME) {
		return context.getSharedPreferences(SHARE_NAME,Context.MODE_PRIVATE);
	}
	
	public static void doStartApplicationWithPackageName(Context context, String packagename) {
		try{
			PackageInfo packageinfo = null;
			try {
				packageinfo = context.getPackageManager().getPackageInfo(packagename, 0);
			} catch (NameNotFoundException e) {
				e.printStackTrace();
			}
			if (packageinfo == null) {
				return;
			}
	
			// 创建一个类别为CATEGORY_LAUNCHER的该包名的Intent
			Intent resolveIntent = new Intent(Intent.ACTION_MAIN, null);
			resolveIntent.addCategory(Intent.CATEGORY_LAUNCHER);
			resolveIntent.setPackage(packageinfo.packageName);
	
			// 通过getPackageManager()的queryIntentActivities方法遍历
			List<ResolveInfo> resolveinfoList =  context.getPackageManager()
					.queryIntentActivities(resolveIntent, 0);
	
			ResolveInfo resolveinfo = resolveinfoList.iterator().next();
			if (resolveinfo != null) {
				// packagename = 参数packname
				String packageName = resolveinfo.activityInfo.packageName;
				// 这个就是我们要找的该APP的LAUNCHER的Activity[组织形式：packagename.mainActivityname]
				String className = resolveinfo.activityInfo.name;
				// LAUNCHER Intent
				Intent intent = new Intent(Intent.ACTION_MAIN);
				intent.addCategory(Intent.CATEGORY_LAUNCHER);
	
				// 设置ComponentName参数1:packagename参数2:MainActivity路径
				ComponentName cn = new ComponentName(packageName, className);
	
				intent.setComponent(cn);
				 context.startActivity(intent);
			}
		}catch(OutOfMemoryError dooe){
    	}catch(IllegalStateException doie){
    	}catch(RuntimeException dore){
    	}catch(Exception doe){
		}
	}
	
	public static String getLocalIPAddress() {
		try {
			for (Enumeration<NetworkInterface> en = NetworkInterface.getNetworkInterfaces(); en.hasMoreElements();) {
				NetworkInterface intf = en.nextElement();
				for (Enumeration<InetAddress> enumIpAddr = intf.getInetAddresses(); enumIpAddr.hasMoreElements();) {
					InetAddress inetAddress = enumIpAddr.nextElement();
					if (!inetAddress.isLoopbackAddress()) {
						return inetAddress.getHostAddress().toString();
					}
				}
			}
		} catch (SocketException ex) {
		}
		return null;
	}
	
	@SuppressLint("DefaultLocale")
	public static String getMac(Context context){
		HashMap<String, String> map = new HashMap<String, String>();
		map.put("mobile", "00:00:00:00:00:00");
		map.put("wifi", "00:00:00:00:00:00");
		try{
			WifiManager wifi = (WifiManager) context.getSystemService(Context.WIFI_SERVICE);
			WifiInfo info = wifi.getConnectionInfo();
			map.put("wifi", info.getMacAddress().toUpperCase());
			wifi = null;
			info = null;
		}catch(OutOfMemoryError oe){
    	}catch(IllegalStateException ie){
    	}catch(RuntimeException re){
    	}catch(Exception e){
		}
		String mac = "mobile=" + map.get("mobile") + ",wifi=" + map.get("wifi");
		map = null;
		return mac;
	}
	
	public static boolean isNetworkAvailable(Context context) {
		ConnectivityManager cm = null;
		NetworkInfo networkInfo = null;
		boolean avaiable = false;
		try{
		    cm = (ConnectivityManager)context.getSystemService(Context.CONNECTIVITY_SERVICE);
		    networkInfo = cm.getActiveNetworkInfo();
		    if (networkInfo != null && networkInfo.isConnected()) {
		    	avaiable = true;
		    }
		}catch(OutOfMemoryError oe){
    	}catch(IllegalStateException ie){
    	}catch(RuntimeException re){
    	}catch(Exception e){
		}
		cm = null;
		networkInfo = null;
	    return avaiable;
	}
	
	public static void broadcast(Context context, String action, String key, String value){
		Intent intent = null;
		try{
			intent = new Intent();
			intent.setAction(action);
			if(key != null){
				intent.putExtra(key, value);
			}
			context.sendBroadcast(intent);	
		}catch(OutOfMemoryError oe){
    	}catch(IllegalStateException ie){
    	}catch(RuntimeException re){
    	}catch(Exception e){
		}
		intent = null;
	}
	
	public static void speak(Context context, String msg){
		speak(context, msg, "com.vicpalm.tts.speak");
	}
	
	public static void speak(Context context, String msg, String action){
		Intent intent = null;
		try{
			intent = new Intent();
			intent.setAction(action);
			intent.putExtra("msg", msg);
			context.sendBroadcast(intent);	
		}catch(OutOfMemoryError oe){
    	}catch(IllegalStateException ie){
    	}catch(RuntimeException re){
    	}catch(Exception e){
		}
		intent = null;
	}
}