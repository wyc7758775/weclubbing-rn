package com.vicpalm.core.util;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.ContextWrapper;
import android.content.Intent;
import android.os.Bundle;
import android.util.Log;

import android.net.Uri;
import android.support.v4.content.FileProvider;
import java.io.File;

import android.os.Build;
import android.os.Handler;
import android.os.Message;
import android.support.annotation.RequiresApi;
import android.support.v4.app.NotificationCompat;
import java.util.Timer;
import java.util.TimerTask;
import android.app.Activity;
/**
 * Created by abeils on 2018/6/15.
 */

public class NotificationUtils{
	public static final String channelId = "channel_download";
	public static final String channelName = "channel_name_download";

	private Context context;

	private NotificationManager notificationManager;
	private NotificationCompat.Builder builder;
	private Notification.Builder builder26;
	private int notifyId=1;
	private int progress = 0;
	PendingIntent pendingIntent = null;
	public NotificationUtils(Context context){
		//super(context);
		this.context = context;

	}

	@RequiresApi(api = Build.VERSION_CODES.O)
	public void createNotificationChannel(){
		notificationManager.deleteNotificationChannel(channelId);
		NotificationChannel channel = new NotificationChannel(channelId, channelName, NotificationManager.IMPORTANCE_LOW);
		// 设置通知出现时不震动
		channel.enableLights(false);
		channel.enableVibration(false);
		channel.setSound(null, null);
		channel.setVibrationPattern(new long[]{0});
		notificationManager.createNotificationChannel(channel);
	}
	private NotificationManager getManager(){
		if (notificationManager == null){
			notificationManager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
			if(Build.VERSION.SDK_INT >=26){
				createNotificationChannel();
			}
		}
		return notificationManager;
	}
	@RequiresApi(api = Build.VERSION_CODES.O)
	public Notification.Builder getChannelNotification(String title, String content){
		//createNotificationChannel();
		builder26= new Notification.Builder(context.getApplicationContext(), channelId)
				.setContentTitle(title)
				.setContentText(content)
				.setSmallIcon(android.R.drawable.stat_notify_more)
				.setAutoCancel(true)
				.setOnlyAlertOnce(true)
				.setContentIntent(pendingIntent)
		;
		return builder26;
	}
	public NotificationCompat.Builder getNotification_25(String title, String content){
		builder= new NotificationCompat.Builder(context.getApplicationContext())
				.setContentTitle(title)
				.setContentText(content)
				.setSmallIcon(android.R.drawable.stat_notify_more)
				.setAutoCancel(true)
				.setOnlyAlertOnce(true)
				.setContentIntent(pendingIntent)
		;
		return builder;
	}
	int time=0;
	public void sendNotification(final String title, String content, String path ,int pc){
		final Notification notification;
		if(pendingIntent == null){
		    Intent intent = new Intent(this.context, Activity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            pendingIntent = PendingIntent.getActivity(this.context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT);
		}

		if(progress != pc){
		    if(pc >= 90){
                Intent intent = new Intent();
                intent.setAction(Intent.ACTION_VIEW);
                if(path != null){
                    if (Build.VERSION.SDK_INT >= 24) {
                        //参数1 上下文；参数2 Provider主机地址 authorities 和配置文件中保持一致 ；参数3  共享的文件
                        Uri apkUri = FileProvider.getUriForFile(this.context, "com.weclubbing.provider", new File(path));
                        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                    } else {
                        intent.setDataAndType(Uri.fromFile(new File(path)), "application/vnd.android.package-archive");
                    }
                }
                pendingIntent = PendingIntent.getActivity(this.context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT);
            }
		    progress = pc;
		    if (Build.VERSION.SDK_INT>=26){
            			//createNotificationChannel();
                notification = getChannelNotification(title, content).build();
            }else{
                notification = getNotification_25(title, content).build();
            }
            getManager().notify(notifyId,notification);
		}


	}
	public void updateProgress(int progress){
		if(progress < 100) {
			if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
				builder26.setProgress(100, progress, false);
				builder26.setContentInfo(progress+"%");
				getManager().notify(notifyId,builder26.build());
			} else {
				builder.setProgress(100, progress, false);
				builder.setContentInfo(progress+"%");
				getManager().notify(notifyId,builder.build());
			}
		}
		else {
			if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
				builder26.setProgress(100, 100, false);
				builder26.setContentInfo(100+"%");
				getManager().notify(notifyId,builder26.build());
			} else {
				builder.setProgress(100, 100, false);
				builder.setContentInfo(100+"%");
				getManager().notify(notifyId,builder.build());
			}
		}
	}
}