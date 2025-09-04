package com.vicpalm.core.util;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.util.HashMap;

/**
 * hashmap
 * @author YMCHINA WEB TOOL GENERATOR
 *
 */
public class HashMapUtils {

	/**
	 * 加载文件
	 * @param filepath
	 * @return
	 */
	public static HashMap<String, String> loadFile(String filepath){
		
		HashMap<String, String> map = null;
		File file = new File(filepath);
		
		BufferedReader reader = null;
		FileInputStream fis = null;
		InputStreamReader isr = null;
		String line = null;
		String strs[] = null;
		
		if(file.exists()){
			map = new HashMap<String, String>();
	        try {
	        	fis = new FileInputStream(file);
	        	isr = new InputStreamReader(fis, "UTF-8");
	        	reader = new BufferedReader(isr); 
	        	while(true){
	        		line = reader.readLine();
	        		if(line != null){
	        			line = line.trim();
		        		strs = line.split("==");
		        		
		        		if(strs != null && strs.length == 2){
		        			map.put(strs[0].trim(), strs[1].trim());
		        		} else {
		        			break;
		        		}
	        		} else {
	        			break;
	        		}
	        	}
	            reader.close();
	        } catch(OutOfMemoryError oe){
			} catch(IllegalStateException ie){
			} catch(RuntimeException re){
			} catch (Exception e) {
			}
		}
		try{
			if(reader != null){
				reader.close();
			}
		} catch(OutOfMemoryError oe){
		} catch(IllegalStateException ie){
		} catch(RuntimeException re){
		} catch (Exception e) {
		}
		reader = null;
		
		try{
			if(isr != null){
				isr.close();
			}
		} catch(OutOfMemoryError oe){
		} catch(IllegalStateException ie){
		} catch(RuntimeException re){
		} catch (Exception e) {
		}
		isr = null;
		
		try{
			if(fis != null){
				fis.close();
			}
		} catch(OutOfMemoryError oe){
		} catch(IllegalStateException ie){
		} catch(RuntimeException re){
		} catch (Exception e) {
		}
		fis = null;
		
		line = null;
		file = null;
        return map;
	}
	
	/**
	 * 获取值
	 * @param map
	 * @param key
	 * @param defaultValue
	 * @return
	 */
	public static String getValue(HashMap<String, String> map, String key, String defaultValue){
		String value = null;
		try{
			value = map.get(key);
		} catch(Exception e){
		}
		if(value == null && defaultValue != null){
			value = defaultValue;
		}
		if(value == null){
			value = "";
		}
		return value;
	}
}