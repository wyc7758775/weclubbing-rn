package com.vicpalm.core.util;

import java.io.File;
import java.io.FileInputStream;
import java.math.BigInteger;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.security.MessageDigest;

import android.annotation.SuppressLint;

/**
 * md5
 */
@SuppressLint("DefaultLocale")
public class Md5Utils {
	
	private static MessageDigest md5 = null;
	
	static{
		try { 
			md5 = MessageDigest.getInstance("MD5"); 
		} catch (Exception e) { 
			md5 = null;
		} 
	}
	
	/**
	 * 字符串md5
	 * @param str
	 * @return
	 */
	public static String md5(String str) { 
		if(md5 == null)return null;
		
		char[] charArray = str.toCharArray(); 
		byte[] byteArray = new byte[charArray.length]; 
		for (int i = 0; i < charArray.length; i++) { 
			byteArray[i] = (byte) charArray[i]; 
		} 
		charArray = null;
		byte[] md5Bytes = md5.digest(byteArray); 
		byteArray = null;
		StringBuffer hexValue = new StringBuffer(); 
		for (int i = 0; i < md5Bytes.length; i++) { 
			int val = ((int) md5Bytes[i]) & 0xff; 
			if (val < 16) { 
				hexValue.append("0"); 
			} 
			hexValue.append(Integer.toHexString(val)); 
		} 
		md5Bytes = null;
		return hexValue.toString(); 
	}
	
	/**
	 * 文件md5
	 * @param file
	 * @return
	 * @throws Exception
	 */
	public static String md5(File file) throws Exception { 
		if(md5 == null)return null;
		String value = null;  
		FileInputStream in = new FileInputStream(file); 
		long start = 0;
		long len = 10240;
		MappedByteBuffer byteBuffer = null;
		while(true){
			if(start + len > file.length()){
				len = file.length() - start;
			}
			if(len > 0){
				byteBuffer = in.getChannel().map(FileChannel.MapMode.READ_ONLY, start, len);  
				md5.update(byteBuffer); 
				byteBuffer = null;
			} else {
				break;
			}
			start += len;
		}
		BigInteger bi = new BigInteger(1, md5.digest());  
		value = bi.toString(16);  
		in.close();
		in = null;
		bi = null;
		byteBuffer = null;
		return value;
	}

}