package com.vicpalm.core.handler;

/**
 * 取消处理
 *
 */
public interface StatusHandler {

	/**
	 * 更新进度
	 *
	 * @param view
	 */
	public void status(boolean status);

	/**
	 * 是否取消
	 *
	 * @param view
	 */
	public boolean isCancel();
	
}