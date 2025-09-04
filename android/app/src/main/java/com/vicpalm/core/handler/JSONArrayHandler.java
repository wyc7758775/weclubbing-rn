package com.vicpalm.core.handler;

import org.json.JSONArray;

/**
 * JSONArrayHandler
 *
 */
public abstract class JSONArrayHandler extends JSONResultHandler {

	/**
	 * 处理
	 */
	abstract public void handler(boolean result, String resultCode, String msg, JSONArray data) throws Exception;

	
	/**
	 * 处理
	 */
	public void handler(boolean result, String resultCode, String msg, Object data) throws Exception {
		JSONArray d = data == null ? null : (JSONArray)data;
		handler(result, resultCode, msg, d);
	}


}