package com.vicpalm.core.handler;

/**
 * ErrorHandler
 *
 */
public interface ErrorHandler {

	/**
	 * 处理
	 */
	public void error(String resultCode, String msg);
	
}