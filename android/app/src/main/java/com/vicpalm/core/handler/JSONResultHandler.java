package com.vicpalm.core.handler;

import android.annotation.SuppressLint;
import com.vicpalm.core.entity.JSONResult;
import com.vicpalm.core.util.JSONResultUtils;

/**
 * ResultHandler
 *
 */
@SuppressLint("DefaultLocale")
public abstract class JSONResultHandler implements StringHandler, ErrorHandler {

	/**
	 * 处理
	 */
	abstract public void handler(boolean result, String resultCode, String msg, Object data) throws Exception;

	/**
	 * 处理
	 */
	public void handler(String type, String str) throws Exception{
		JSONResult json = JSONResultUtils.handler(type, str);
		if(json.result) {
			handler(json.result, json.resultCode, json.msg, json.data);
		} else {
			error(json.resultCode, json.msg);
		}
		json = null;
	}

}