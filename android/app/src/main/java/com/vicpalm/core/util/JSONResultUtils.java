package com.vicpalm.core.util;

import org.json.JSONObject;

import android.annotation.SuppressLint;
import com.vicpalm.core.entity.JSONResult;

/**
 * JSONResultUtils
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
@SuppressLint("DefaultLocale")
public class JSONResultUtils {
	
	/**
	 * 处理
	 */
	public static JSONResult handler(String type, String str) throws Exception {
		JSONResult data = new JSONResult();
		JSONObject obj = new JSONObject(str);
		if(obj.has("result")){
			data.result = obj.getBoolean("result");
		}
		if(obj.has("resultCode")){
			data.resultCode = obj.getString("resultCode");
		}
		if(obj.has("message")){
			data.msg = obj.getString("message");
		}
		if(obj.has("data")){
			data.data = obj.get("data");
			if(data.data != null && data.data.equals(JSONObject.NULL)){
				data.data = null;
			}
		}
		if(data.result) {
			if(data.resultCode == null){
				data.resultCode = "core." + type.toLowerCase() +".success";
			}
		} else {
			if(data.resultCode == null){
				data.resultCode = "core." + type.toLowerCase() +".error";
			}
		}
		return data;
	}
    
}