package com.vicpalm.core.handler;

import org.json.JSONObject;

/**
 * JSONObjectHandler
 *
 */
public abstract class JSONObjectHandler extends JSONResultHandler {
	
	/**
	 * 处理
	 */
	abstract public void handler(boolean result, String resultCode, String msg, JSONObject data) throws Exception;

	/**
	 * 处理
	 */
	public void handler(boolean result, String resultCode, String msg, Object data) throws Exception {
		JSONObject d = data == null ? null : (JSONObject)data;
		handler(result, resultCode, msg, d);
	}

}