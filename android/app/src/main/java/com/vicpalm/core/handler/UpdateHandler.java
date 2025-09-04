package com.vicpalm.core.handler;


/**
 * 更新处理
 */
public interface UpdateHandler {

	/**
	 * 更新进度
	 * @param view
	 */

	public void progress(int progress, int max);

	/**
	 * 更新提示
	 */
	public void update(String tips, String progress);
	
}