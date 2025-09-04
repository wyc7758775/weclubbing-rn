package com.vicpalm.core.util;

import java.util.Random;


/***
 * StringUtils
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public final class StringUtils {

	private static final String STRING = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
	
	private static final int LEN = STRING.length();
    
	/**
	 * 32位随机字符串
	 * @return
	 */
	public static String random() {
    	return random(32);
    }

	/**
	 * 随机字符串
	 * @param len
	 * @return
	 */
    public static String random(int len) {
    	StringBuffer sb = new StringBuffer();
    	for(int i=0; i < len; i++){
    		sb.append(STRING.charAt(new Random().nextInt(LEN)));
    	}
    	return sb.toString();
    }
    
}