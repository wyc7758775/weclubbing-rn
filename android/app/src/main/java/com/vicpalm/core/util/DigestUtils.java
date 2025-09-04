package com.vicpalm.core.util;

import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.apache.commons.codec.binary.Hex;
import org.apache.http.NameValuePair;
import org.apache.http.message.BasicNameValuePair;

import com.vicpalm.core.comparator.NameValuePairComparator;

/**
 * 摘要工具
 * 
 * 生成参数摘要
 * 
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class DigestUtils {

	/**
	 * 生成摘要
	 * @param key
	 * @param content
	 * @return
	 */
    private static String digest(String key, String content) {
    	try{
	        Mac mac = Mac.getInstance("HmacSHA256");
	        byte[] secretByte = key.getBytes("UTF-8");
	        byte[] dataBytes = content.getBytes("UTF-8");
	        SecretKey secret = new SecretKeySpec(secretByte, "HMACSHA256");
	        mac.init(secret);
	        byte[] doFinal = mac.doFinal(dataBytes);
	        byte[] hexB = new Hex().encode(doFinal);
	        return new String(hexB, "UTF-8");
    	}catch(Exception e){
    	}
    	return null;
    }

    /**
     * 生成摘要
     * @param key
     * @param map
     * @return
     */
	@SuppressWarnings("unchecked")
	public static String digest(String key, Map<String, ?> map, String remove) {
		try{
    		Map<String, Object> m = new HashMap<String, Object>(map);
    		m.remove(remove);
	        StringBuilder s = new StringBuilder();
	        List<NameValuePair> ka = new LinkedList<NameValuePair>();
	        for(String k : m.keySet()) {
	        	Object values = map.get(k);
	        	if(values != null){
		        	if(values instanceof String[]) {
		                for(String value : (String[])values) {
		                	if(value != null){
			                	ka.add(new BasicNameValuePair(k, value));
		                	}
		                }
		            } else if(values instanceof List) {
		                for(String value : (List<String>)values) {
		                	if(value != null){
			                	ka.add(new BasicNameValuePair(k, value));
		                	}
		                }
		            } else {
			        	ka.add(new BasicNameValuePair(k, values.toString()));
		            }
	        	}
	        }
	        Collections.sort(ka, new NameValuePairComparator());
	        for (int i = 0; i < ka.size(); i++) {
	        	NameValuePair nv = ka.get(i);
	        	String k = nv.getName();
	        	String v = nv.getValue();
	        	s.append(k).append(v);
	        }
	        return digest(key, s.toString());
    	}catch(Exception e){
    		e.printStackTrace();
    	}
    	return null;
    }

    /**
     * 生成摘要
     * @param key
     * @param map
     * @return
     */
	public static String digest(String key, Map<String, ?> map) {
		return digest(key, map, "digest");
    }

}