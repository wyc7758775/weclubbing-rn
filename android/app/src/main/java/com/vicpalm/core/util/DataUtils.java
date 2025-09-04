package com.vicpalm.core.util;

/**
 * data
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class DataUtils {
	
	/**
	 * 
	 * @param b
	 * @return
	 */
	public static int byte2int(byte[] b) {
	    return  b[3] & 0xFF |
	            (b[2] & 0xFF) << 8 |
	            (b[1] & 0xFF) << 16 |
	            (b[0] & 0xFF) << 24;
	}
	
	/**
	 * 
	 * @param a
	 * @return
	 */
	public static byte[] int2byte(int a) {
	    return new byte[] {
	        (byte) ((a >> 24) & 0xFF),
	        (byte) ((a >> 16) & 0xFF),   
	        (byte) ((a >> 8) & 0xFF),   
	        (byte) (a & 0xFF)
	    };
	}
	
}