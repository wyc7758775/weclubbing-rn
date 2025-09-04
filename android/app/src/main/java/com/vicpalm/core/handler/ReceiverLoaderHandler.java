package com.vicpalm.core.handler;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;

/**
 * 广播接收器
 */
public class ReceiverLoaderHandler extends BroadcastReceiver implements LoaderHandler {

	/**后台服务*/
	private String filter;
	private Context context;
	private ReceiverHandler handler;
	
	public ReceiverLoaderHandler(Context context, String filter, ReceiverHandler handler){
		this.context = context;
		this.filter = filter;
		this.handler = handler;
	}
	
	@Override
	public void onReceive(Context context, Intent intent) {
		try{
			handler.receiver(intent);
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
	}

	/**重新启动后台服务*/
	public void load() {
		try {
			IntentFilter intent = new IntentFilter(filter);
			context.registerReceiver(this, intent);
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
	}

	/**卸载*/
	public void unload() {
		try{
			context.unregisterReceiver(this);
		} catch(RuntimeException re){
		} catch(OutOfMemoryError me){
		} catch(Exception e){
		}
	}

}