package com.vicpalm.core.handler;

/**
 * 进度处理
 *
 */
public interface ProgressHandler {

	/**
	 * 更新进度
	 *
	 * @param view
	 */
	public void progress(int progress, int max);
	
}