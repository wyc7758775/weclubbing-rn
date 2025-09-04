package com.vicpalm.core;

import java.util.HashMap;

import android.os.Handler;
import android.os.Message;
import com.vicpalm.core.handler.ProcessHandler;

/**
 * UI界面处理，主要是从非ui线程转为ui线程
 *
 */
public class UI extends Handler {

	/**
	 * 消息处理
	 */
	private HashMap<Object, ProcessHandler> processHandlerMap = new HashMap<Object, ProcessHandler>();

	/**
	 * 处理消息
	 * @param processHandler
	 */
	public void handler(ProcessHandler processHandler) {
		new NonUiThread(processHandler).start();
	}

	/**
	 * 处理消息
	 * @param processHandler
	 * @param uiProcessHandler
	 */
	public void handler(ProcessHandler processHandler, ProcessHandler uiProcessHandler) {
		processHandlerMap.put(processHandler, uiProcessHandler);
		new NonUiThread(processHandler).start();
	}

	/**
	 * 处理消息
	 * @param message
	 * @param uiProcessHandler
	 */
	public void handler(String message, ProcessHandler uiProcessHandler) {
		processHandlerMap.put(message, uiProcessHandler);
		Message msg = new Message();
		msg.obj = message;
		sendMessage(msg);
	}

	@Override
	public void handleMessage(Message msg) {
		super.handleMessage(msg);
		try {
			ProcessHandler processHandler = processHandlerMap.remove(msg.obj);
			if (processHandler != null) {
				processHandler.process();
			}
			msg.obj = null;
		}catch(OutOfMemoryError oe){
			System.gc();
		}catch(RuntimeException re){
			System.gc();
		}catch(Exception e){
			System.gc();
		}
	}

	/**
	 * 用户线程
	 */
	private class NonUiThread extends Thread {

		private ProcessHandler processHandler;

		public NonUiThread(ProcessHandler processHandler) {
			super("NonUiThread");
			this.processHandler = processHandler;
		}

		public void run() {
			Message msg = new Message();
			msg.obj = processHandler;
			try {
				processHandler.process();
			}catch(OutOfMemoryError oe){
				System.gc();
			}catch(RuntimeException re){
				System.gc();
			}catch(Exception e){
				System.gc();
			}
			sendMessage(msg);
		}
	}
}