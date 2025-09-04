package com.vicpalm.core;

import java.math.BigInteger;
import java.net.URLEncoder;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.RSAPublicKeySpec;

import javax.crypto.Cipher;

import org.json.JSONObject;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.SharedPreferences.Editor;
import android.util.Base64;
import com.vicpalm.core.util.FileUtils;
import com.vicpalm.core.util.HttpUtils;

/**
 * 数据服务
 *
 */
public abstract class AbstractDataService {

	/**
	 * 数据存储路径
	 */
	protected String dataPath = "/";
    
    /**
     * 获取存储路径
     * @param path
     * @return
     */
    public String getPath(String path) {
		return dataPath + path;
	}
    
	/**
	 * 用户
	 */
    protected JSONObject user;
	
    /**
     * 
     */
    protected Context context;
    
	/**
	 * 
	 */
    public AbstractDataService(Context context, String dataFolder) throws Exception {
    	this.context = context;
        dataPath = FileUtils.createStorageDirectory(dataFolder);
        FileUtils.mkdir(dataPath + "/cache/");
        SharedPreferences sp = getSharedPreferences(context);
        user = load(sp, "user");
        if(user !=null){
        	HttpUtils.principal = user.getString("username");
    		HttpUtils.digestKey = user.getString("salt");
        }
    }
    
    abstract public SharedPreferences getSharedPreferences(Context context);
	
	public String load(SharedPreferences sp, String key, String defaultValue) {
		return sp.getString(key, defaultValue);
	}
	
	public JSONObject load(SharedPreferences sp, String key) {
		JSONObject v = null;
		String value = sp.getString(key, null);
		if(value != null && value.length() > 0){
			try{
				v = new JSONObject(value);
			} catch (Exception e){
				v = null;
			}
		}
		return v;
	}
	
	public void save(SharedPreferences sp, String key, String value) throws Exception {
		Editor editor = sp.edit();
		editor.putString(key, value);
		editor.commit();
		String v = sp.getString(key, null);
		boolean ok = false;
		if((v == null && value == null) || (v != null && value != null && v.equals(value))) {
			ok = true;
		}
		if(!ok){
			throw new Exception("save " + key + " error!");
		}
	}
	
	public void save(SharedPreferences sp, String key, JSONObject value) throws Exception {
		Editor editor = sp.edit();
		String vs = value == null ? null : value.toString();
		editor.putString(key, vs);
		editor.commit();
		String v = sp.getString(key, null);
		boolean ok = false;
		if((v == null && vs == null) || (v != null && vs != null && v.equals(vs))) {
			ok = true;
		}
		if(!ok){
			throw new Exception("save " + key + " error!");
		}
	}
	
    /**
	 * 公钥
     */
	protected RSAPublicKey publicKey;
	
	/**
	 * 加密
	 * @param data
	 * @return
	 * @throws Exception
	 */
	private byte[] encrypt(byte[] data) throws Exception {
		Cipher localCipher = Cipher.getInstance("RSA/None/PKCS1Padding");
		localCipher.init(Cipher.ENCRYPT_MODE, publicKey);
		return localCipher.doFinal(data);
	}

	/**
	 * 加密
	 * @param text
	 * @return
	 * @throws Exception
	 */
	protected String encrypt(String text) throws Exception {
		byte[] bytes = encrypt(text.getBytes());
		return bytes != null ? Base64.encodeToString(bytes, Base64.DEFAULT) : null;
	}
	
	/**
	 * 获取公钥
	 * @param modulus
	 * @param publicExponent
	 * @return
	 * @throws Exception
	 */
	protected PublicKey getPublicKey(String modulus, String publicExponent) throws Exception {
        BigInteger bigIntModulus = new BigInteger(Base64.decode(modulus, Base64.DEFAULT));
        BigInteger bigIntPrivateExponent = new BigInteger(Base64.decode(publicExponent, Base64.DEFAULT));
        RSAPublicKeySpec keySpec = new RSAPublicKeySpec(bigIntModulus, bigIntPrivateExponent);
        KeyFactory keyFactory = KeyFactory.getInstance("RSA");
        PublicKey publicKey = keyFactory.generatePublic(keySpec);
        return publicKey;
    }
	
	/**
	 * 获取用户名
	 * @param context
	 * @return
	 */
	abstract public String getUsername(final Context context);

	/**
	 * 获取密码
	 * @param context
	 * @return
	 */
	abstract public String getPassword(Context context);

	/**
	 * 数据同步
	 */
	abstract public void sync(final Context context);
	
	/**
	 * 
	 * @param str
	 * @return
	 */
	public String encodeUri(String str){
		String value = "";
		if(str == null){
			str = "";
		}
		try{
			value = URLEncoder.encode(str,"UTF-8");
		} catch (Exception e) {
		}
		str = null;
		return value;
	}
	
	public String getString(JSONObject obj, String key) throws Exception {
		if(obj == null || key == null)return null;
		String value = obj.getString(key);
		if(value != null && !value.equals(JSONObject.NULL) && !value.equals("null")){
			return value;
		}
		return null;
	}
	
}
