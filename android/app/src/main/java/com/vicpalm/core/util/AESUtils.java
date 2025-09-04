package com.vicpalm.core.util;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

import android.util.Base64;


/**
 * AES
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class AESUtils {

	/**
	 * 解密
	 * @param key
	 * @param data
	 * @return
	 * @throws Exception
	 */
	public static byte[] decrypt(String key, byte[] data) throws Exception {
		// TODO Auto-generated method stub
		if (key == null) {    
			throw new Exception("key is null !");    
        }    
        if (key.length() != 16) {    
        	throw new Exception("key length must be = 16 !");  
        }  
		byte[] raw = key.getBytes();
        SecretKeySpec skeySpec = new SecretKeySpec(raw, "AES");    
        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");    
        IvParameterSpec iv = new IvParameterSpec(raw);    
        cipher.init(Cipher.DECRYPT_MODE, skeySpec, iv);    
        return cipher.doFinal(data);
	}

	/**
	 * 解密
	 * @param key
	 * @param data
	 * @return
	 * @throws Exception
	 */
	public static String decrypt(String key, String data) throws Exception {
		// TODO Auto-generated method stub
		byte[] bytes = decrypt(key, Base64.decode(data, Base64.DEFAULT));
		return bytes != null ? new String(bytes) : null;
	}

	/**
	 * 加密
	 * @param key
	 * @param data
	 * @return
	 * @throws Exception
	 */
	public static byte[] encrypt(String key, byte[] data) throws Exception {
		// TODO Auto-generated method stub
		if (key == null) {    
			throw new Exception("key is null !");    
        }    
        if (key.length() != 16) {    
        	throw new Exception("key length must be = 16 !");  
        }  
		byte[] raw = key.getBytes();
		SecretKeySpec skeySpec = new SecretKeySpec(raw, "AES");
		Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
		IvParameterSpec iv = new IvParameterSpec(raw);
		cipher.init(Cipher.ENCRYPT_MODE, skeySpec, iv);
		byte[] encrypted = cipher.doFinal(data);
		return encrypted;
	}

	/**
	 * 加密
	 * @param key
	 * @param data
	 * @return
	 * @throws Exception
	 */
	public static String encrypt(String key, String data) throws Exception {
		// TODO Auto-generated method stub
		byte[] bytes = encrypt(key, data.getBytes());
		return bytes != null ? Base64.encodeToString(bytes, Base64.DEFAULT) : null;
	}
	
}